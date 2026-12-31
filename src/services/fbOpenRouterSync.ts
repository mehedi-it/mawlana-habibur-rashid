import { CategoryItem, Env, SiteConfig } from '../types';
import { downloadAndSaveExternalImage } from './mediaStorage';

interface SyncResult {
  source_url: string;
  posts_found: number;
  posts_created: number;
  status: 'success' | 'skipped_no_public_post' | 'error';
  message: string;
}

interface ExtractedPost {
  text: string;
  imageUrl: string;
  postDate: string;
  permalink: string;
}

const FREE_OPENROUTER_MODELS = [
  'openrouter/free',
  'google/gemini-2.0-flash-exp:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-chat-v3-0324:free',
  'qwen/qwen-2.5-72b-instruct:free',
];

const LOGIN_WALL_PATTERNS = [
  /log\s*in/i,
  /sign\s*up/i,
  /create\s+an\s+account/i,
  /see\s+posts,\s*photos\s+and\s+more\s+on\s+facebook/i,
  /javascript\s+is\s+not\s+available/i,
  /লগইন/,
  /সাইন\s*আপ/,
  /বিষয়বস্তু\s+উপলব্ধ\s+নেই/,
];

const POST_AI_BLOCKLIST = [
  'অপলাপ',
  'সংগ্রহ করা সম্ভব হয়নি',
  'উদ্ধার করা যায়নি',
  'পাওয়া যায়নি',
  'উপলব্ধ নেই',
  'অনুপস্থিত',
  'লগইন',
  'সাইন আপ',
  'কপি করে পাঠালে',
  'প্রেরিত লিঙ্ক থেকে',
  'No meaningful content',
  'Log in or sign up',
];

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\\u0025/g, '%')
    .replace(/\\\//g, '/');
}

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

  const unixMatch = html.match(/"creation_time"\s*:\s*(\d{10})/);
  if (unixMatch) {
    const dt = new Date(Number(unixMatch[1]) * 1000);
    if (!Number.isNaN(dt.getTime())) candidates.push(dt.toISOString().slice(0, 10));
  }

  for (const raw of candidates) {
    if (!raw) continue;
    const dMatch = raw.match(/(\d{4}-\d{2}-\d{2})/);
    if (dMatch) return dMatch[1];
  }
  return new Date().toISOString().slice(0, 10);
}

function isLoginWallOrGarbage(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length < 40) return true;
  return LOGIN_WALL_PATTERNS.some((re) => re.test(trimmed));
}

function hasBlockedAiRefusal(text: string): boolean {
  return POST_AI_BLOCKLIST.some((phrase) => text.toLowerCase().includes(phrase.toLowerCase()));
}

async function fetchWithStrategies(url: string): Promise<string | null> {
  const strategies: Record<string, string>[] = [
    {
      'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
    {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'bn-BD,bn;q=0.9,en-US;q=0.8,en;q=0.7',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
    },
  ];

  for (const headers of strategies) {
    try {
      const resp = await fetch(url, { headers });
      if (resp.ok) {
        const html = await resp.text();
        if (html && html.length > 500) return html;
      }
    } catch {
      continue;
    }
  }
  return null;
}

function extractPostFromHtml(html: string, sourceUrl: string): ExtractedPost | null {
  // Strategy B1: Deep Embedded Relay/ScheduledServerJS JSON Extraction
  const msgMatch = html.match(/"message"\s*:\s*\{\s*"text"\s*:\s*"((?:[^"\\]|\\.)+)"/);
  let embeddedText = '';
  if (msgMatch) {
    try {
      embeddedText = JSON.parse(`"${msgMatch[1]}"`) as string;
    } catch {
      embeddedText = decodeHtmlEntities(msgMatch[1]);
    }
  }

  const imgMatch =
    html.match(/"photo_image"\s*:\s*\{\s*"uri"\s*:\s*"([^"]+)"/) ||
    html.match(/"image"\s*:\s*\{\s*"uri"\s*:\s*"([^"]+)"/);
  const embeddedImg = imgMatch ? decodeHtmlEntities(imgMatch[1]) : '';
  const permalinkMatch = html.match(/"permalink_url"\s*:\s*"([^"]+)"/);
  const permalink = permalinkMatch ? decodeHtmlEntities(permalinkMatch[1]) : sourceUrl;

  // Strategy B2: OpenGraph Tags
  const ogTitle = extractMeta(html, 'og:title');
  const ogDesc = extractMeta(html, 'og:description') || extractMeta(html, 'description');
  const ogImage = extractMeta(html, 'og:image');

  const text = (embeddedText || [ogTitle, ogDesc].filter(Boolean).join(' — ')).trim();
  const imageUrl = embeddedImg || ogImage;
  const postDate = extractPublishedDate(html);

  if (isLoginWallOrGarbage(text)) return null;
  return { text, imageUrl, postDate, permalink };
}

async function fetchFromRssBridge(rssUrl: string): Promise<ExtractedPost | null> {
  if (!rssUrl) return null;
  try {
    const res = await fetch(rssUrl);
    if (!res.ok) return null;
    const raw = await res.text();
    const itemMatch = raw.match(/<(?:item|entry)>[\s\S]*?<\/(?:item|entry)>/);
    if (!itemMatch) return null;
    const item = itemMatch[0];
    const title = (item.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
    const desc = (item.match(/<(?:description|summary|content)[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/)?.[1] || '')
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .trim();
    const img =
      item.match(/<media:content[^>]+url=["']([^"']+)["']/)?.[1] ||
      item.match(/<enclosure[^>]+url=["']([^"']+)["']/)?.[1] ||
      item.match(/<img[^>]+src=["']([^"']+)["']/)?.[1] ||
      '';
    const pub = item.match(/<(?:pubDate|published|updated)>([^<]+)<\/(?:pubDate|published|updated)>/)?.[1] || '';
    const postDate = pub ? new Date(pub).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const link = item.match(/<link[^>]*>([^<]+)<\/link>/)?.[1]?.trim() || rssUrl;
    const text = [title, desc].filter(Boolean).join(' — ').trim();
    if (isLoginWallOrGarbage(text)) return null;
    return { text, imageUrl: decodeHtmlEntities(img), postDate, permalink: link };
  } catch {
    return null;
  }
}

async function generateBanglaBlogWithFallback(
  apiKey: string,
  primaryModel: string,
  baseUrl: string,
  rawText: string,
  sourceUrl: string,
  categories: CategoryItem[]
): Promise<{ title: string; excerpt: string; content: string; category_slug: string; model_used: string } | null> {
  if (!apiKey) return null;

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
              content: `You are an Islamic editorial assistant. Analyze the input text. If the input is a login prompt, error notice, navigation menu, or lacks real Islamic/scholarly/event content from Mawlana Habibur Rashid, set "is_authentic_post": false. Otherwise, organize it into a clean, respectful, structured Bangla blog post and pick the best matching category_slug from: [${slugList}]. Respond ONLY with valid JSON: {"is_authentic_post":true,"title":"...","excerpt":"...","content":"...","category_slug":"..."}.`,
            },
            {
              role: 'user',
              content: `Source: ${sourceUrl}\nPost content:\n${rawText}`,
            },
          ],
          temperature: 0.3,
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
        is_authentic_post?: boolean;
        title?: string;
        excerpt?: string;
        content?: string;
        category_slug?: string;
      };
      if (parsed.is_authentic_post !== true || !parsed.title || !parsed.content) continue;
      const combinedOut = `${parsed.title} ${parsed.excerpt || ''} ${parsed.content}`;
      if (hasBlockedAiRefusal(combinedOut)) continue;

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
  const defaultCatId = categories.find((c) => c.slug === 'activity-blog')?.id || categories[0]?.id || 1;

  const apiKey = config?.openrouter_api_key || '';
  const primaryModel = config?.openrouter_model || env.OPENROUTER_MODEL || 'openrouter/free';
  const baseUrl = config?.ai_api_base_url || 'https://openrouter.ai/api/v1/chat/completions';

  const results: SyncResult[] = [];
  let totalCreated = 0;

  const candidates: Array<{ source: string; post: ExtractedPost | null }> = [];
  for (const url of fbUrls) {
    const html = await fetchWithStrategies(url);
    const post = html ? extractPostFromHtml(html, url) : null;
    candidates.push({ source: url, post });
  }

  if (config?.fb_rss_feed_url) {
    const rssPost = await fetchFromRssBridge(config.fb_rss_feed_url);
    if (rssPost) candidates.push({ source: config.fb_rss_feed_url, post: rssPost });
  }

  for (const { source, post } of candidates) {
    try {
      if (!post) {
        const msg = 'Skipped: login wall or no authentic public post found';
        results.push({ source_url: source, posts_found: 0, posts_created: 0, status: 'skipped_no_public_post', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 0, 0, ?, ?)'
        )
          .bind(source, 'skipped_no_public_post', msg)
          .run();
        continue;
      }

      const existing = await env.DB.prepare(
        'SELECT id FROM articles WHERE (source_url = ? OR source_url = ?) AND published_at = ? LIMIT 1'
      )
        .bind(source, post.permalink, post.postDate)
        .first<{ id: number }>();

      if (existing) {
        const msg = `Skipped: already synced for ${post.postDate}`;
        results.push({ source_url: source, posts_found: 1, posts_created: 0, status: 'skipped_no_public_post', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(source, 'skipped_no_public_post', msg)
          .run();
        continue;
      }

      const blog = await generateBanglaBlogWithFallback(apiKey, primaryModel, baseUrl, post.text, post.permalink, categories);
      if (!blog) {
        const msg = 'Skipped: AI rejected non-authentic post or refused';
        results.push({ source_url: source, posts_found: 1, posts_created: 0, status: 'skipped_no_public_post', message: msg });
        await env.DB.prepare(
          'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 0, ?, ?)'
        )
          .bind(source, 'skipped_no_public_post', msg)
          .run();
        continue;
      }

      const matchedCatId = categories.find((c) => c.slug === blog.category_slug)?.id || defaultCatId;
      const slug = `fb-sync-${post.postDate}-${Date.now()}`;
      const coverImage = post.imageUrl
        ? await downloadAndSaveExternalImage(env, post.imageUrl, 'fb')
        : config?.hero_image_url || '/assets/scholar-avatar.svg';

      await env.DB.prepare(
        'INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, source_url, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)'
      )
        .bind(matchedCatId, blog.title, slug, blog.excerpt, blog.content, coverImage, post.permalink, post.postDate)
        .run();

      totalCreated += 1;
      const msg = `Published (${post.postDate}) via ${blog.model_used}: ${blog.title}`;
      results.push({ source_url: source, posts_found: 1, posts_created: 1, status: 'success', message: msg });
      await env.DB.prepare(
        'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 1, 1, ?, ?)'
      )
        .bind(source, 'success', msg)
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown sync error';
      results.push({ source_url: source, posts_found: 0, posts_created: 0, status: 'error', message: msg });
      await env.DB.prepare(
        'INSERT INTO fb_sync_logs (source_url, posts_found, posts_created, status, message) VALUES (?, 0, 0, ?, ?)'
      )
        .bind(source, 'error', msg)
        .run();
    }
  }

  return { total_created: totalCreated, results };
}
