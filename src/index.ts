import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  Env,
  InvitationBooking,
  MahfilSchedule,
  RoleItem,
  ScholarReview,
  SiteConfig,
  VideoItem,
} from './types';
import { renderLayout } from './views/layout';
import { renderHomePage } from './views/home';
import { renderAdminDashboard, renderAdminLogin } from './views/admin';

const app = new Hono<{ Bindings: Env }>();

function isAuthenticated(c: any): boolean {
  const token = getCookie(c, 'mhr_admin_session');
  return Boolean(token && token === c.env.ADMIN_PASSWORD_HASH);
}

// Helper to purge Cloudflare Edge Cache on Admin updates
async function purgeHomeCache(requestUrl: string): Promise<void> {
  try {
    const cache = caches.default;
    const url = new URL(requestUrl);
    await cache.delete(new Request(`${url.origin}/`));
  } catch {
    // Ignore in local dev if Cache API unavailable
  }
}

// PUBLIC HOME ROUTE (Edge Cached to ensure 0 monthly cost & stay far below D1 daily limits)
app.get('/', async (c) => {
  const admin = isAuthenticated(c);
  const bypassCache = admin || c.req.query('customize') === '1';

  if (!bypassCache) {
    try {
      const cached = await caches.default.match(c.req.raw);
      if (cached) return cached;
    } catch {
      // Proceed to D1 fetch
    }
  }

  // Batch all 8 read queries into a single D1 round-trip
  const results = await c.env.DB.batch([
    c.env.DB.prepare('SELECT * FROM site_config WHERE id = 1'),
    c.env.DB.prepare('SELECT * FROM roles ORDER BY sort_order ASC'),
    c.env.DB.prepare('SELECT * FROM education ORDER BY sort_order ASC'),
    c.env.DB.prepare('SELECT * FROM categories ORDER BY id ASC'),
    c.env.DB.prepare(`
      SELECT a.*, c.name_bn AS category_name, c.slug AS category_slug
      FROM articles a
      JOIN categories c ON a.category_id = c.id
      WHERE a.is_published = 1
      ORDER BY a.id DESC
    `),
    c.env.DB.prepare('SELECT * FROM mahfil_schedules ORDER BY event_date ASC'),
    c.env.DB.prepare('SELECT * FROM videos ORDER BY featured DESC, id DESC'),
    c.env.DB.prepare("SELECT * FROM scholar_reviews WHERE status = 'approved' ORDER BY id DESC"),
  ]);

  const config = results[0].results[0] as unknown as SiteConfig;
  const roles = results[1].results as unknown as RoleItem[];
  const education = results[2].results as unknown as EducationItem[];
  const categories = results[3].results as unknown as CategoryItem[];
  const articles = results[4].results as unknown as ArticleItem[];
  const schedules = results[5].results as unknown as MahfilSchedule[];
  const videos = results[6].results as unknown as VideoItem[];
  const reviews = results[7].results as unknown as ScholarReview[];

  const html = renderLayout(
    config,
    renderHomePage({
      config,
      roles,
      education,
      categories,
      articles,
      schedules,
      videos,
      reviews,
      isAdmin: admin,
    }),
    admin
  );

  const response = new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': bypassCache ? 'no-store' : 'public, max-age=60, s-maxage=300',
    },
  });

  if (!bypassCache) {
    try {
      c.executionCtx.waitUntil(caches.default.put(c.req.raw, response.clone()));
    } catch {
      // Ignore in local dev
    }
  }

  return response;
});

// PUBLIC API: Submit Online Mahfil Invitation
app.post('/api/public/invitations', async (c) => {
  const body = await c.req.json();
  if (!body.organizer_name || !body.phone || !body.proposed_date || !body.venue) {
    return c.json({ error: 'সকল আবশ্যকীয় তথ্য পূরণ করুন।' }, 400);
  }

  await c.env.DB.prepare(
    'INSERT INTO invitations (organizer_name, phone, proposed_date, venue, event_type, notes) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(
      String(body.organizer_name).slice(0, 150),
      String(body.phone).slice(0, 40),
      String(body.proposed_date).slice(0, 30),
      String(body.venue).slice(0, 200),
      String(body.event_type || 'তাফসীর মাহফিল').slice(0, 100),
      String(body.notes || '').slice(0, 500)
    )
    .run();

  return c.json({ ok: true });
});

// PUBLIC API: Submit Other Scholar Review
app.post('/api/public/reviews', async (c) => {
  const body = await c.req.json();
  if (!body.reviewer_name || !body.reviewer_designation || !body.institution || !body.review_text) {
    return c.json({ error: 'সকল তথ্য পূরণ করুন।' }, 400);
  }

  await c.env.DB.prepare(
    "INSERT INTO scholar_reviews (reviewer_name, reviewer_designation, institution, review_text, status) VALUES (?, ?, ?, ?, 'pending')"
  )
    .bind(
      String(body.reviewer_name).slice(0, 150),
      String(body.reviewer_designation).slice(0, 150),
      String(body.institution).slice(0, 150),
      String(body.review_text).slice(0, 1000)
    )
    .run();

  return c.json({ ok: true });
});

// ADMIN AUTH ROUTES
app.get('/admin', async (c) => {
  const cfgRes = await c.env.DB.prepare('SELECT * FROM site_config WHERE id = 1').first<SiteConfig>();
  const config = cfgRes!;

  if (!isAuthenticated(c)) {
    return c.html(renderLayout(config, renderAdminLogin(), false));
  }

  const results = await c.env.DB.batch([
    c.env.DB.prepare('SELECT * FROM categories ORDER BY id ASC'),
    c.env.DB.prepare('SELECT * FROM articles ORDER BY id DESC'),
    c.env.DB.prepare('SELECT * FROM mahfil_schedules ORDER BY event_date ASC'),
    c.env.DB.prepare('SELECT * FROM scholar_reviews ORDER BY id DESC'),
    c.env.DB.prepare('SELECT * FROM invitations ORDER BY id DESC'),
  ]);

  return c.html(
    renderLayout(
      config,
      renderAdminDashboard({
        config,
        categories: results[0].results as unknown as CategoryItem[],
        articles: results[1].results as unknown as ArticleItem[],
        schedules: results[2].results as unknown as MahfilSchedule[],
        reviews: results[3].results as unknown as ScholarReview[],
        invitations: results[4].results as unknown as InvitationBooking[],
      }),
      true
    )
  );
});

app.post('/admin/login', async (c) => {
  const fd = await c.req.formData();
  const pwd = String(fd.get('password') || '');
  if (pwd === c.env.ADMIN_PASSWORD_HASH) {
    setCookie(c, 'mhr_admin_session', pwd, {
      httpOnly: true,
      path: '/',
      sameSite: 'Lax',
      maxAge: 60 * 60 * 24 * 7,
    });
    return c.redirect('/admin');
  }
  return c.text('ভুল পাসওয়ার্ড! পুনরায় চেষ্টা করুন।', 401);
});

app.get('/admin/logout', (c) => {
  deleteCookie(c, 'mhr_admin_session', { path: '/' });
  return c.redirect('/');
});

// ADMIN API: Save Live Customizer Config
app.post('/api/admin/config', async (c) => {
  if (!isAuthenticated(c)) return c.json({ error: 'Unauthorized' }, 401);
  const b = await c.req.json();

  await c.env.DB.prepare(`
    UPDATE site_config SET
      site_title = COALESCE(?, site_title),
      subtitle = COALESCE(?, subtitle),
      hero_badge = COALESCE(?, hero_badge),
      bio_short = COALESCE(?, bio_short),
      primary_color = COALESCE(?, primary_color),
      accent_color = COALESCE(?, accent_color),
      bg_color = COALESCE(?, bg_color),
      hero_image_url = COALESCE(?, hero_image_url),
      phone_primary = COALESCE(?, phone_primary),
      phone_secondary = COALESCE(?, phone_secondary),
      mosque_address = COALESCE(?, mosque_address),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `)
    .bind(
      b.site_title ?? null,
      b.subtitle ?? null,
      b.hero_badge ?? null,
      b.bio_short ?? null,
      b.primary_color ?? null,
      b.accent_color ?? null,
      b.bg_color ?? null,
      b.hero_image_url ?? null,
      b.phone_primary ?? null,
      b.phone_secondary ?? null,
      b.mosque_address ?? null
    )
    .run();

  await purgeHomeCache(c.req.url);
  return c.json({ ok: true });
});

// ADMIN CRUD: Articles, Schedules, Reviews, Invitations
app.post('/admin/articles/create', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  const fd = await c.req.formData();
  const title = String(fd.get('title') || '');
  const slug = `post-${Date.now()}`;
  const today = new Date().toISOString().slice(0, 10);

  await c.env.DB.prepare(
    'INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, 1)'
  )
    .bind(
      Number(fd.get('category_id') || 1),
      title,
      slug,
      String(fd.get('excerpt') || ''),
      String(fd.get('content') || ''),
      String(fd.get('cover_image') || ''),
      today
    )
    .run();

  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/articles/delete/:id', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/schedules/create', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  const fd = await c.req.formData();
  await c.env.DB.prepare(
    'INSERT INTO mahfil_schedules (event_date, event_time, title, location, district, organizer, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(
      String(fd.get('event_date') || ''),
      String(fd.get('event_time') || ''),
      String(fd.get('title') || ''),
      String(fd.get('location') || ''),
      String(fd.get('district') || 'চট্টগ্রাম'),
      String(fd.get('organizer') || ''),
      'নিশ্চিত'
    )
    .run();

  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/schedules/delete/:id', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM mahfil_schedules WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/reviews/approve/:id', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  await c.env.DB.prepare("UPDATE scholar_reviews SET status = 'approved' WHERE id = ?")
    .bind(Number(c.req.param('id')))
    .run();
  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/reviews/delete/:id', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM scholar_reviews WHERE id = ?').bind(Number(c.req.param('id'))).run();
  await purgeHomeCache(c.req.url);
  return c.redirect('/admin');
});

app.post('/admin/invitations/delete/:id', async (c) => {
  if (!isAuthenticated(c)) return c.redirect('/admin');
  await c.env.DB.prepare('DELETE FROM invitations WHERE id = ?').bind(Number(c.req.param('id'))).run();
  return c.redirect('/admin');
});

export default app;
