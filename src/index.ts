import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  Env,
  MahfilGalleryItem,
  PageItem,
  RoleItem,
  SiteConfig,
  SyncLogItem,
  VideoItem,
} from './types';
import { renderLayout } from './views/layout';
import { renderHomePage } from './views/home';
import { renderArticlePage } from './views/article';
import { renderAdminDashboard, renderAdminLogin } from './views/admin';
import { runFacebookOpenRouterSync } from './services/fbOpenRouterSync';
import { runYouTubeChannelSync } from './services/youtubeChannelSync';
import { saveMediaFile } from './services/mediaStorage';

const app = new Hono<{ Bindings: Env }>();

// Strict Security Headers & Technology Stealth Middleware
app.use('*', async (c, next) => {
  await next();
  c.res.headers.delete('X-Powered-By');
  c.res.headers.set('X-Content-Type-Options', 'nosniff');
  c.res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

// HMAC-SHA256 Signed Session Token Helpers
async function signSessionToken(secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const payload = `mhr_admin:${secret.slice(0, 4)}`;
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function isAuthenticated(c: any): Promise<boolean> {
  const token = getCookie(c, 'mhr_admin_session');
  if (!token) return false;
  const expected = await signSessionToken(c.env.ADMIN_PASSWORD_HASH);
  return token === expected;
}

// Centralized Edge Cache Purge Helper for `/` and `/article/*`
async function purgeAllPublicCache(requestUrl: string, db: D1Database): Promise<void> {
  try {
    const cache = caches.default;
    const origin = new URL(requestUrl).origin;
    await cache.delete(new Request(`${origin}/`));
    const slugs = await db.prepare('SELECT slug FROM articles').all<{ slug: string }>();
    await Promise.all(
      slugs.results.map((r) => cache.delete(new Request(`${origin}/article/${r.slug}`)))
    );
  } catch {
    // Ignore in local dev if Cache API unavailable
  }
}

const PUBLIC_CACHE_HEADER = 'public, max-age=60, must-revalidate';

// CLOUDFLARE MEDIA SERVING ROUTE (/media/:key)
app.get('/media/:key', async (c) => {
  const key = c.req.param('key');
  if (c.env.MEDIA) {
    const obj = await c.env.MEDIA.get(key);
    if (obj) {
      return new Response(obj.body, {
        headers: {
          'Content-Type': obj.httpMetadata?.contentType || 'image/jpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }
  }
  const row = await c.env.DB.prepare('SELECT content_type, data FROM media_files WHERE key = ? LIMIT 1')
    .bind(key)
    .first<{ content_type: string; data: ArrayBuffer | Uint8Array | number[] }>();
  if (row && row.data) {
    const body =
      row.data instanceof Uint8Array
        ? row.data
        : row.data instanceof ArrayBuffer
        ? new Uint8Array(row.data)
        : Array.isArray(row.data)
        ? new Uint8Array(row.data)
        : null;
    if (body && body.byteLength > 0) {
      return new Response(body, {
        headers: {
          'Content-Type': row.content_type || 'image/jpeg',
          'Content-Length': String(body.byteLength),
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }
  }
  return c.redirect('/assets/scholar-avatar.svg');
});

// PUBLIC HOME ROUTE (99% Edge Cached)
app.get('/', async (c) => {
  const isAdmin = await isAuthenticated(c);
  const showCustomizer = c.req.query('customize') === '1' && isAdmin;

  if (!isAdmin && !showCustomizer) {
    try {
      const cache = caches.default;
      const cacheKey = new Request(new URL('/', c.req.url).toString());
      const cached = await cache.match(cacheKey);
      if (cached && cached.status === 200) return cached;
    } catch {
      // Ignore in local dev
    }
  }

  const results = await c.env.DB.batch([
    c.env.DB.prepare('SELECT * FROM site_config WHERE id = 1'),
    c.env.DB.prepare('SELECT * FROM roles ORDER BY sort_order ASC, id ASC'),
    c.env.DB.prepare('SELECT * FROM education ORDER BY sort_order ASC, id ASC'),
    c.env.DB.prepare('SELECT * FROM categories ORDER BY id ASC'),
    c.env.DB.prepare(
      `SELECT a.*, c.name_bn as category_name, c.slug as category_slug
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       WHERE a.is_published = 1
       ORDER BY a.published_at DESC, a.id DESC`
    ),
    c.env.DB.prepare('SELECT * FROM mahfil_gallery ORDER BY sort_order ASC, id DESC'),
    c.env.DB.prepare('SELECT * FROM videos ORDER BY featured DESC, id DESC'),
    c.env.DB.prepare("SELECT * FROM pages WHERE slug = 'home' LIMIT 1"),
  ]);

  const config = results[0].results[0] as unknown as SiteConfig;
  const homePage = results[7].results[0] as unknown as PageItem | undefined;
  const html = renderLayout(
    config,
    renderHomePage({
      config,
      roles: results[1].results as unknown as RoleItem[],
      education: results[2].results as unknown as EducationItem[],
      categories: results[3].results as unknown as CategoryItem[],
      articles: results[4].results as unknown as ArticleItem[],
      gallery: results[5].results as unknown as MahfilGalleryItem[],
      videos: results[6].results as unknown as VideoItem[],
      homePage,
      isAdmin,
      showCustomizer,
    }),
    isAdmin
  );

  const response = c.html(html);
  if (!isAdmin && !showCustomizer) {
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    try {
      const cache = caches.default;
      const cacheKey = new Request(new URL('/', c.req.url).toString());
      c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()));
    } catch {
      // Ignore in local dev
    }
  }

  return response;
});

// SEO-FRIENDLY ARTICLE ROUTE (99% Edge Cached)
app.get('/article/:slug', async (c) => {
  const slug = c.req.param('slug');
  const isAdmin = await isAuthenticated(c);

  if (!isAdmin) {
    try {
      const cache = caches.default;
      const cacheKey = new Request(new URL(`/article/${slug}`, c.req.url).toString());
      const cached = await cache.match(cacheKey);
      if (cached && cached.status === 200) return cached;
    } catch {
      // Ignore in local dev
    }
  }

  const [cfgRes, artRes] = await c.env.DB.batch([
    c.env.DB.prepare('SELECT * FROM site_config WHERE id = 1'),
    c.env.DB.prepare(
      `SELECT a.*, c.name_bn as category_name, c.slug as category_slug
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       WHERE a.slug = ? AND a.is_published = 1 LIMIT 1`
    ).bind(slug),
  ]);

  const config = cfgRes.results[0] as unknown as SiteConfig;
  const article = artRes.results[0] as unknown as ArticleItem | undefined;
  if (!article) return c.notFound();

  const response = c.html(renderLayout(config, renderArticlePage(article), isAdmin));
  if (!isAdmin) {
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    try {
      const cache = caches.default;
      const cacheKey = new Request(new URL(`/article/${slug}`, c.req.url).toString());
      c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()));
    } catch {
      // Ignore in local dev
    }
  }
  return response;
});

// ADMIN AUTH ROUTES
app.get('/admin', async (c) => {
  const config = (await c.env.DB.prepare('SELECT * FROM site_config WHERE id = 1').first<SiteConfig>())!;
  if (!(await isAuthenticated(c))) {
    return c.html(renderLayout(config, renderAdminLogin(), false));
  }

  const results = await c.env.DB.batch([
    c.env.DB.prepare('SELECT * FROM roles ORDER BY sort_order ASC, id ASC'),
    c.env.DB.prepare('SELECT * FROM education ORDER BY sort_order ASC, id ASC'),
    c.env.DB.prepare('SELECT * FROM categories ORDER BY id ASC'),
    c.env.DB.prepare('SELECT * FROM articles ORDER BY id DESC'),
    c.env.DB.prepare('SELECT * FROM mahfil_gallery ORDER BY sort_order ASC, id DESC'),
    c.env.DB.prepare('SELECT * FROM videos ORDER BY id DESC'),
    c.env.DB.prepare('SELECT * FROM fb_sync_logs ORDER BY id DESC LIMIT 20'),
    c.env.DB.prepare("SELECT * FROM pages WHERE slug = 'home' LIMIT 1"),
  ]);

  return c.html(
    renderLayout(
      config,
      renderAdminDashboard({
        config,
        roles: results[0].results as unknown as RoleItem[],
        education: results[1].results as unknown as EducationItem[],
        categories: results[2].results as unknown as CategoryItem[],
        articles: results[3].results as unknown as ArticleItem[],
        gallery: results[4].results as unknown as MahfilGalleryItem[],
        videos: results[5].results as unknown as VideoItem[],
        syncLogs: results[6].results as unknown as SyncLogItem[],
        homePage: results[7].results[0] as unknown as PageItem | undefined,
      }),
      true
    )
  );
});

app.post('/admin/login', async (c) => {
  const fd = await c.req.formData();
  const password = String(fd.get('password') || '');
  if (password === c.env.ADMIN_PASSWORD_HASH) {
    const signed = await signSessionToken(c.env.ADMIN_PASSWORD_HASH);
    setCookie(c, 'mhr_admin_session', signed, {
      httpOnly: true,
      secure: new URL(c.req.url).protocol === 'https:',
      sameSite: 'Strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return c.redirect('/admin');
  }
  return c.text('ভুল পাসওয়ার্ড! অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।', 401);
});

app.get('/admin/logout', (c) => {
  deleteCookie(c, 'mhr_admin_session', { path: '/' });
  return c.redirect('/');
});

// LIVE CUSTOMIZER CONFIG API
app.post('/api/admin/config', async (c) => {
  if (!(await isAuthenticated(c))) return c.json({ error: 'Unauthorized' }, 401);
  const body = await c.req.json<Partial<SiteConfig>>();
  await c.env.DB.prepare(
    `UPDATE site_config SET
      site_title = COALESCE(?, site_title),
      subtitle = COALESCE(?, subtitle),
      hero_badge = COALESCE(?, hero_badge),
      bio_short = COALESCE(?, bio_short),
      bio_long = COALESCE(?, bio_long),
      mosque_address = COALESCE(?, mosque_address),
      permanent_address = COALESCE(?, permanent_address),
      primary_color = COALESCE(?, primary_color),
      accent_color = COALESCE(?, accent_color),
      bg_color = COALESCE(?, bg_color),
      hero_image_url = COALESCE(?, hero_image_url),
      site_icon_url = COALESCE(?, site_icon_url),
      phone_primary = COALESCE(?, phone_primary),
      phone_secondary = COALESCE(?, phone_secondary),
      whatsapp = COALESCE(?, whatsapp),
      youtube_url = COALESCE(?, youtube_url),
      facebook_page_url = COALESCE(?, facebook_page_url),
      facebook_id_url = COALESCE(?, facebook_id_url),
      updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`
  )
    .bind(
      body.site_title ?? null,
      body.subtitle ?? null,
      body.hero_badge ?? null,
      body.bio_short ?? null,
      body.bio_long ?? null,
      body.mosque_address ?? null,
      body.permanent_address ?? null,
      body.primary_color ?? null,
      body.accent_color ?? null,
      body.bg_color ?? null,
      body.hero_image_url ?? null,
      body.site_icon_url ?? null,
      body.phone_primary ?? null,
      body.phone_secondary ?? null,
      body.whatsapp ?? null,
      body.youtube_url ?? null,
      body.facebook_page_url ?? null,
      body.facebook_id_url ?? null
    )
    .run();

  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.json({ success: true });
});

// List Previously Uploaded Media for Customizer Picker
app.get('/api/admin/media/list', async (c) => {
  if (!(await isAuthenticated(c))) return c.json({ error: 'Unauthorized' }, 401);
  const urls: string[] = ['/assets/scholar-avatar.svg', '/assets/site-icon.svg'];
  if (c.env.MEDIA) {
    const listed = await c.env.MEDIA.list({ limit: 50 });
    listed.objects.forEach((o) => urls.push(`/media/${o.key}`));
  } else {
    const rows = await c.env.DB.prepare('SELECT key FROM media_files ORDER BY created_at DESC LIMIT 50').all<{ key: string }>();
    rows.results.forEach((r) => urls.push(`/media/${r.key}`));
  }
  return c.json({ urls });
});

// Direct Media Upload API for Visual Pen-Icon Inspector
app.post('/api/admin/media/upload', async (c) => {
  if (!(await isAuthenticated(c))) return c.json({ error: 'Unauthorized' }, 401);
  const fd = await c.req.formData();
  const file = fd.get('file');
  if (!file || typeof file !== 'object' || !('arrayBuffer' in file) || file.size === 0) {
    return c.json({ error: 'No file provided' }, 400);
  }
  const buf = await file.arrayBuffer();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const key = `media-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
  const url = await saveMediaFile(c.env, key, buf, file.type || 'image/jpeg');
  return c.json({ success: true, url });
});

// Full General Config Save
app.post('/admin/config/save', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    `UPDATE site_config SET
      site_title = ?, subtitle = ?, hero_badge = ?, bio_short = ?, bio_long = ?,
      phone_primary = ?, phone_secondary = ?, whatsapp = ?, youtube_url = ?, facebook_url = ?,
      facebook_page_url = ?, facebook_id_url = ?, fb_rss_feed_url = ?,
      fb_page_width = ?, fb_page_height = ?, fb_id_width = ?, fb_id_height = ?,
      mosque_address = ?, permanent_address = ?,
      hero_image_url = ?, site_icon_url = ?, primary_color = ?, accent_color = ?, bg_color = ?,
      openrouter_api_key = ?, openrouter_model = ?, ai_api_base_url = ?,
      youtube_channel_input = ?, youtube_api_key = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`
  )
    .bind(
      String(fd.get('site_title') || ''),
      String(fd.get('subtitle') || ''),
      String(fd.get('hero_badge') || ''),
      String(fd.get('bio_short') || ''),
      String(fd.get('bio_long') || ''),
      String(fd.get('phone_primary') || ''),
      String(fd.get('phone_secondary') || ''),
      String(fd.get('whatsapp') || ''),
      String(fd.get('youtube_url') || ''),
      String(fd.get('facebook_url') || ''),
      String(fd.get('facebook_page_url') || 'https://www.facebook.com/mawlanahabiburrashid.5'),
      String(fd.get('facebook_id_url') || 'https://www.facebook.com/mawlana.habibur.rashid/'),
      String(fd.get('fb_rss_feed_url') || ''),
      Number(fd.get('fb_page_width') || 0),
      Number(fd.get('fb_page_height') || 380),
      Number(fd.get('fb_id_width') || 0),
      Number(fd.get('fb_id_height') || 380),
      String(fd.get('mosque_address') || ''),
      String(fd.get('permanent_address') || ''),
      String(fd.get('hero_image_url') || '/assets/scholar-avatar.svg'),
      String(fd.get('site_icon_url') || '/assets/site-icon.svg'),
      String(fd.get('primary_color') || '#064e3b'),
      String(fd.get('accent_color') || '#d97706'),
      String(fd.get('bg_color') || '#fcfaf5'),
      String(fd.get('openrouter_api_key') || ''),
      String(fd.get('openrouter_model') || 'openrouter/free'),
      String(fd.get('ai_api_base_url') || 'https://openrouter.ai/api/v1/chat/completions'),
      String(fd.get('youtube_channel_input') || ''),
      String(fd.get('youtube_api_key') || '')
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Manual Facebook + OpenRouter Sync Now
app.post('/admin/sync-facebook', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await runFacebookOpenRouterSync(c.env);
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Manual YouTube Channel Sync Now
app.post('/admin/sync-youtube', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await runYouTubeChannelSync(c.env);
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Roles CRUD
app.post('/admin/roles/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('INSERT INTO roles (title, organization, period, icon, sort_order) VALUES (?, ?, ?, ?, ?)')
    .bind(
      String(fd.get('title')),
      String(fd.get('organization')),
      String(fd.get('period')),
      String(fd.get('icon') || 'fa-solid fa-mosque'),
      Number(fd.get('sort_order') || 1)
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/roles/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('UPDATE roles SET title = ?, organization = ?, period = ?, icon = ?, sort_order = ? WHERE id = ?')
    .bind(
      String(fd.get('title')),
      String(fd.get('organization')),
      String(fd.get('period')),
      String(fd.get('icon') || 'fa-solid fa-mosque'),
      Number(fd.get('sort_order') || 1),
      Number(c.req.param('id'))
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/roles/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM roles WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Education CRUD
app.post('/admin/education/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('INSERT INTO education (degree_or_title, institution, year_note, sort_order) VALUES (?, ?, ?, ?)')
    .bind(String(fd.get('degree_or_title')), String(fd.get('institution')), String(fd.get('year_note')), Number(fd.get('sort_order') || 1))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/education/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('UPDATE education SET degree_or_title = ?, institution = ?, year_note = ?, sort_order = ? WHERE id = ?')
    .bind(String(fd.get('degree_or_title')), String(fd.get('institution')), String(fd.get('year_note')), Number(fd.get('sort_order') || 1), Number(c.req.param('id')))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/education/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM education WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Categories CRUD
app.post('/admin/categories/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('INSERT INTO categories (name_bn, slug, description) VALUES (?, ?, ?)')
    .bind(String(fd.get('name_bn')), String(fd.get('slug')), String(fd.get('description') || ''))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/categories/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('UPDATE categories SET name_bn = ?, slug = ?, description = ? WHERE id = ?')
    .bind(String(fd.get('name_bn')), String(fd.get('slug')), String(fd.get('description') || ''), Number(c.req.param('id')))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/categories/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Articles CRUD
app.post('/admin/articles/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  const title = String(fd.get('title') || '');
  const slug = `post-${Date.now()}`;
  const today = new Date().toISOString().slice(0, 10);
  await c.env.DB.prepare(
    'INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, source_url, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)'
  )
    .bind(
      Number(fd.get('category_id')),
      title,
      slug,
      String(fd.get('excerpt') || ''),
      String(fd.get('content') || ''),
      String(fd.get('cover_image') || '/assets/scholar-avatar.svg'),
      String(fd.get('source_url') || ''),
      today
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/articles/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    'UPDATE articles SET category_id = ?, title = ?, excerpt = ?, content = ?, cover_image = ?, published_at = ?, is_published = ? WHERE id = ?'
  )
    .bind(
      Number(fd.get('category_id')),
      String(fd.get('title')),
      String(fd.get('excerpt')),
      String(fd.get('content')),
      String(fd.get('cover_image') || '/assets/scholar-avatar.svg'),
      String(fd.get('published_at')),
      fd.get('is_published') ? 1 : 0,
      Number(c.req.param('id'))
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/articles/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Home Page Save
app.post('/admin/pages/home/save', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    `UPDATE pages SET title = ?, meta_description = ?, show_roles = ?, show_about = ?, show_articles = ?, show_gallery = ?, show_videos = ?, show_invite = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = 'home'`
  )
    .bind(
      String(fd.get('title') || ''),
      String(fd.get('meta_description') || ''),
      fd.get('show_roles') ? 1 : 0,
      fd.get('show_about') ? 1 : 0,
      fd.get('show_articles') ? 1 : 0,
      fd.get('show_gallery') ? 1 : 0,
      fd.get('show_videos') ? 1 : 0,
      fd.get('show_invite') ? 1 : 0
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// YouTube Channel Save & Sync
app.post('/admin/youtube/save-and-sync', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    'UPDATE site_config SET youtube_channel_input = ?, youtube_api_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1'
  )
    .bind(String(fd.get('youtube_channel_input') || ''), String(fd.get('youtube_api_key') || ''))
    .run();
  await runYouTubeChannelSync(c.env);
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Mahfil Gallery CRUD (with direct file upload to Cloudflare media storage)
app.post('/admin/gallery/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  let imageUrl = String(fd.get('image_url') || '').trim();
  const file = fd.get('image_file');
  if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
    const buf = await file.arrayBuffer();
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const key = `gallery-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
    imageUrl = await saveMediaFile(c.env, key, buf, file.type || 'image/jpeg');
  }
  await c.env.DB.prepare(
    'INSERT INTO mahfil_gallery (title, location, event_date, image_url, sort_order) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(
      String(fd.get('title')),
      String(fd.get('location')),
      String(fd.get('event_date')),
      imageUrl || '/assets/scholar-avatar.svg',
      Number(fd.get('sort_order') || 1)
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/gallery/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    'UPDATE mahfil_gallery SET title = ?, location = ?, event_date = ?, image_url = ?, sort_order = ? WHERE id = ?'
  )
    .bind(
      String(fd.get('title')),
      String(fd.get('location')),
      String(fd.get('event_date')),
      String(fd.get('image_url')),
      Number(fd.get('sort_order') || 1),
      Number(c.req.param('id'))
    )
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/gallery/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM mahfil_gallery WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

// Videos CRUD
app.post('/admin/videos/create', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('INSERT INTO videos (title, youtube_id, category_label, featured) VALUES (?, ?, ?, 1)')
    .bind(String(fd.get('title')), String(fd.get('youtube_id')), String(fd.get('category_label')))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/videos/update/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare('UPDATE videos SET title = ?, youtube_id = ?, category_label = ? WHERE id = ?')
    .bind(String(fd.get('title')), String(fd.get('youtube_id')), String(fd.get('category_label')), Number(c.req.param('id')))
    .run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

app.post('/admin/videos/delete/:id', async (c) => {
  if (!(await isAuthenticated(c))) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeAllPublicCache(c.req.url, c.env.DB);
  return c.redirect('/admin');
});

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      Promise.all([runFacebookOpenRouterSync(env), runYouTubeChannelSync(env)]).then(() =>
        purgeAllPublicCache('https://mawlana.habibur-rashid.workers.dev/', env.DB)
      )
    );
  },
};
