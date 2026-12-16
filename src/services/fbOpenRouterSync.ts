import { Env, SiteConfig } from '../types';
import { downloadAndSaveExternalImage } from './mediaStorage';

interface SyncResult {
  source_url: string;
  posts_found: number;
  posts_created: number;
  status: 'success' | 'skipped' | 'error';
  message: string;
}

function extractMeta(html: string, property: string): string {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1].trim()) : '';
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function generateBanglaBlogWithOpenRouter(
  apiKey: string,
  model: string,
  baseUrl: string,
  rawText: string,
  sourceUrl: string
): Promise<{ title: string; excerpt: string; content: string } | null> {
  if (!apiKey) {
    // Fallback structured Bangla formatting when OpenRouter API key is not yet configured
    const clean = rawText.replace(/\s+/g, ' ').trim();
    const title = clean.slice(0, 75) + (clean.length > 75 ? '...' : '');
    const excerpt = clean.slice(0, 160) + (clean.length > 160 ? '...' : '');
    return {
      title: title || 'ফেসবুক কার্যক্রম আপডেট',
      excerpt: excerpt || 'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদের সাম্প্রতিক দ্বীনি ও সামাজিক কার্যক্রম।',
      content: `${clean}\n\nমূল সূত্র: ${sourceUrl}`
    };
  }

  try {
    const endpoint = baseUrl || 'https://openrouter.ai/api/v1/chat/completions';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://mawlana.mawlana-habibur-rashid.workers.dev',
        'X-Title': 'Mawlana Habibur Rashid Activity Blog Sync'
      },
      body: JSON.stringify({
        model: model || 'openrouter/free',
        messages: [
          {
            role: 'system',
            content:
              'You are an Islamic editorial assistant. Convert the given Facebook post into a clean, respectful, structured Bangla Activity Blog post for Alhaj Mawlana Mohammad Habibur Rashid. Respond ONLY with valid JSON: {"title":"...","excerpt":"...","content":"..."}.'
          },
          {
            role: 'user',
            content: `Source: ${sourceUrl}\nPost content:\n${rawText}`
          }
        ],
        temperature: 0.4
      })
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content?.trim() || '';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as { title?: string; excerpt?: string; content?: string };
    if (!parsed.title || !parsed.content) return null;
    return {
      title: parsed.title.trim(),
      excerpt: (parsed.excerpt || parsed.content.slice(0, 160)).trim(),
      content: parsed.content.trim()
    };
  } catch {
    return null;
  }
}

export async function runFacebookOpenRouterSync(env: Env): Promise<{
  total_created: number;
  results: SyncResult[];
}> {
  const config = await env.DB.prepare('SELECT * FROM site_config WHERE id = 1').first<SiteConfig>();
  const fbUrls = [
    config?.facebook_page_url || env.FACEBOOK_PAGE_URL || 'https://www.facebook.com/mawlanahabiburrashid.5',
    config?.facebook_id_url || env.FACEBOOK_ID_URL || 'https://www.facebook.com/mawlana.habibur.rashid/'
  ].filter(Boolean);

  const catRow = await env.DB.prepare(
    "SELECT id FROM categories WHERE slug = 'activity-blog' LIMIT 1"
  ).first<{ id: number }>();
  const fallbackCat = await env.DB.prepare('SELECT id FROM categories ORDER BY id ASC LIMIT 1').first<{ id: number }>();
  const categoryId = catRow?.id || fallbackCat?.id || 1;

  const apiKey = config?.openrouter_api_key || '';
  const model = config?.openrouter_model || env.OPENROUTER_MODEL || 'openrouter/free';
  const baseUrl = config?.ai_api_base_url || 'https://openrouter.ai/api/v1/chat/completions';

  const results: SyncResult[] = [];
  let totalCreated = 0;

  for (const url of fbUrls) {
    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml'
        }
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

      // Deduplicate by checking if an article with same source_url & excerpt already exists
      const existing = await env.DB.prepare(
        'SELECT id FROM articles WHERE source_url = ? AND (excerpt = ? OR title = ?) LIMIT 1'
      )
        .bind(url, combinedText.slice(0, 160), combinedText.slice(0, 75))
        .first<{ id: number }>();

      if (existing) {
        const msg = 'No new non-duplicate post found';
        results.push({ source_url: url, posts_found: 1, posts_created: 0, status: 'skipped', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(url, 'skipped', msg)
          .run();
        continue;
      }

      const blog = await generateBanglaBlogWithOpenRouter(apiKey, model, baseUrl, combinedText, url);
      if (!blog) {
        const msg = 'OpenRouter formatting failed';
        results.push({ source_url: url, posts_found: 1, posts_created: 0, status: 'error', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(url, 'error', msg)
          .run();
        continue;
      }

      const slug = `fb-sync-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const today = new Date().toISOString().slice(0, 10);
      const coverImage = ogImage
        ? await downloadAndSaveExternalImage(env, ogImage, 'fb')
        : config?.hero_image_url || '/assets/scholar-avatar.svg';

      await env.DB.prepare(
        'INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, source_url, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)'
      )
        .bind(categoryId, blog.title, slug, blog.excerpt, blog.content, coverImage, url, today)
        .run();

      totalCreated += 1;
      const msg = `Created Activity Blog post: ${blog.title}`;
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
