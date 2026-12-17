import { CategoryItem, Env, SiteConfig } from '../types';
import { downloadAndSaveExternalImage } from './mediaStorage';

interface SyncResult {
  source_url: string;
  posts_found: number;
  posts_created: number;
  status: 'success' | 'skipped' | 'error';
  message: string;
}

const FREE_OPENROUTER_MODELS = [
  'openrouter/free',
  'google/gemini-2.0-flash-exp:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-chat-v3-0324:free',
  'qwen/qwen-2.5-72b-instruct:free',
];

function extractMeta(html: string, property: string): string {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1].trim()) : '';
}

function extractPublishedDate(html: string): string {
  const candidates = [
    extractMeta(html, 'article:published_time'),
    extractMeta(html, 'og:updated_time'),
    extractMeta(html, 'article:modified_time'),
  ];
  const jsonDateMatch = html.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/);
  if (jsonDateMatch) candidates.push(jsonDateMatch[1]);

  for (const raw of candidates) {
    if (!raw) continue;
    const dMatch = raw.match(/(\d{4}-\d{2}-\d{2})/);
    if (dMatch) return dMatch[1];
  }
  return new Date().toISOString().slice(0, 10);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function generateBanglaBlogWithFallback(
  apiKey: string,
  primaryModel: string,
  baseUrl: string,
  rawText: string,
  sourceUrl: string,
  categories: CategoryItem[]
): Promise<{ title: string; excerpt: string; content: string; category_slug: string; model_used: string } | null> {
  if (!apiKey) {
    const clean = rawText.replace(/\s+/g, ' ').trim();
    const title = clean.slice(0, 75) + (clean.length > 75 ? '...' : '');
    const excerpt = clean.slice(0, 160) + (clean.length > 160 ? '...' : '');
    return {
      title: title || 'ফেসবুক কার্যক্রম আপডেট',
      excerpt: excerpt || 'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদের সাম্প্রতিক দ্বীনি ও সামাজিক কার্যক্রম।',
      content: `${clean}\n\nমূল সূত্র: ${sourceUrl}`,
      category_slug: 'activity-blog',
      model_used: 'fallback-formatter',
    };
  }

  const modelsToTry = Array.from(new Set([primaryModel, ...FREE_OPENROUTER_MODELS].filter(Boolean)));
  const endpoint = baseUrl || 'https://openrouter.ai/api/v1/chat/completions';
  const slugList = categories.map((c) => `${c.slug} (${c.name_bn})`).join(', ');

  for (const model of modelsToTry) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mawlana.habibur-rashid.workers.dev',
          'X-Title': 'Mawlana Habibur Rashid Activity Blog Sync',
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content: `You are an Islamic editorial assistant. Analyze the Facebook post and organize it into a clean, respectful, structured Bangla blog post for Alhaj Mawlana Mohammad Habibur Rashid. Pick the best matching category_slug from: [${slugList}]. Respond ONLY with valid JSON: {"title":"...","excerpt":"...","content":"...","category_slug":"..."}.`,
            },
            {
              role: 'user',
              content: `Source: ${sourceUrl}\nPost content:\n${rawText}`,
            },
          ],
          temperature: 0.4,
        }),
      });

      if (!res.ok) continue;
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = data.choices?.[0]?.message?.content?.trim() || '';
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;
      const parsed = JSON.parse(jsonMatch[0]) as {
        title?: string;
        excerpt?: string;
        content?: string;
        category_slug?: string;
      };
      if (!parsed.title || !parsed.content) continue;
      return {
        title: parsed.title.trim(),
        excerpt: (parsed.excerpt || parsed.content.slice(0, 160)).trim(),
        content: parsed.content.trim(),
        category_slug: (parsed.category_slug || 'activity-blog').trim(),
        model_used: model,
      };
    } catch {
      continue;
    }
  }

  return null;
}

export async function runFacebookOpenRouterSync(env: Env): Promise<{
  total_created: number;
  results: SyncResult[];
}> {
  const config = await env.DB.prepare('SELECT * FROM site_config WHERE id = 1').first<SiteConfig>();
  const fbUrls = [
    config?.facebook_page_url || env.FACEBOOK_PAGE_URL || 'https://www.facebook.com/mawlanahabiburrashid.5',
    config?.facebook_id_url || env.FACEBOOK_ID_URL || 'https://www.facebook.com/mawlana.habibur.rashid/',
  ].filter(Boolean);

  const catRes = await env.DB.prepare('SELECT * FROM categories ORDER BY id ASC').all<CategoryItem>();
  const categories = catRes.results || [];
  const defaultCatId =
    categories.find((c) => c.slug === 'activity-blog')?.id || categories[0]?.id || 1;

  const apiKey = config?.openrouter_api_key || '';
  const primaryModel = config?.openrouter_model || env.OPENROUTER_MODEL || 'openrouter/free';
  const baseUrl = config?.ai_api_base_url || 'https://openrouter.ai/api/v1/chat/completions';

  const results: SyncResult[] = [];
  let totalCreated = 0;

  for (const url of fbUrls) {
    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
      });

      if (!resp.ok) {
        const msg = `HTTP ${resp.status} while fetching ${url}`;
        results.push({ source_url: url, posts_found: 0, posts_created: 0, status: 'error', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 0, 0, ?, ?)'
        )
          .bind(url, 'error', msg)
          .run();
        continue;
      }

      const html = await resp.text();
      const ogTitle = extractMeta(html, 'og:title');
      const ogDesc = extractMeta(html, 'og:description') || extractMeta(html, 'description');
      const ogImage = extractMeta(html, 'og:image');
      const postDate = extractPublishedDate(html);

      const combinedText = [ogTitle, ogDesc].filter(Boolean).join(' — ').trim();
      if (!combinedText) {
        const msg = 'No public post metadata found (login wall or empty response)';
        results.push({ source_url: url, posts_found: 0, posts_created: 0, status: 'skipped', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 0, 0, ?, ?)'
        )
          .bind(url, 'skipped', msg)
          .run();
        continue;
      }

      const existing = await env.DB.prepare(
        'SELECT id FROM articles WHERE source_url = ? AND published_at = ? LIMIT 1'
      )
        .bind(url, postDate)
        .first<{ id: number }>();

      if (existing) {
        const msg = `No new post for ${postDate} (already synced)`;
        results.push({ source_url: url, posts_found: 1, posts_created: 0, status: 'skipped', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(url, 'skipped', msg)
          .run();
        continue;
      }

      const blog = await generateBanglaBlogWithFallback(
        apiKey,
        primaryModel,
        baseUrl,
        combinedText,
        url,
        categories
      );
      if (!blog) {
        const msg = 'All OpenRouter free models failed to format post';
        results.push({ source_url: url, posts_found: 1, posts_created: 0, status: 'error', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(url, 'error', msg)
          .run();
        continue;
      }

      const matchedCatId =
        categories.find((c) => c.slug === blog.category_slug)?.id || defaultCatId;
      const slug = `fb-sync-${postDate}-${Date.now()}`;
      const coverImage = ogImage
        ? await downloadAndSaveExternalImage(env, ogImage, 'fb')
        : config?.hero_image_url || '/assets/scholar-avatar.svg';

      await env.DB.prepare(
        'INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, source_url, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)'
      )
        .bind(matchedCatId, blog.title, slug, blog.excerpt, blog.content, coverImage, url, postDate)
        .run();

      totalCreated += 1;
      const msg = `Published (${postDate}) via ${blog.model_used}: ${blog.title}`;
      results.push({ source_url: url, posts_found: 1, posts_created: 1, status: 'success', message: msg });
      await env.DB.prepare(
        'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 1, ?, ?)'
      )
        .bind(url, 'success', msg)
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown sync error';
      results.push({ source_url: url, posts_found: 0, posts_created: 0, status: 'error', message: msg });
      await env.DB.prepare(
        'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 0, 0, ?, ?)'
      )
        .bind(url, 'error', msg)
        .run();
    }
  }

  return { total_created: totalCreated, results };
}
