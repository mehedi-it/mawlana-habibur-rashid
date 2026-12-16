import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  MahfilGalleryItem,
  RoleItem,
  SiteConfig,
  SyncLogItem,
  VideoItem,
} from '../types';
import { escapeHtml } from './layout';

export function renderAdminLogin(): string {
  return `
  <div class="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl shadow-lg border border-amber-900/15">
    <h1 class="text-2xl font-bold text-primary-theme mb-2">অ্যাডমিন প্যানেল লগইন</h1>
    <p class="text-sm text-stone-600 mb-6">সাইটের সকল তথ্য, ইসলামী প্রবন্ধ, মাহফিল সূচি এবং লাইভ কাস্টমাইজার নিয়ন্ত্রণের জন্য লগইন করুন।</p>
    <form method="POST" action="/admin/login" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold mb-1">অ্যাডমিন পাসওয়ার্ড</label>
        <input type="password" name="password" required placeholder="পাসওয়ার্ড দিন (ডিফল্ট: admin1234)" class="w-full border rounded-lg px-4 py-2.5" />
      </div>
      <button type="submit" class="w-full bg-primary-theme text-white font-bold py-3 rounded-xl">প্রবেশ করুন</button>
    </form>
  </div>`;
}

export interface AdminDashboardData {
  config: SiteConfig;
  roles: RoleItem[];
  education: EducationItem[];
  categories: CategoryItem[];
  articles: ArticleItem[];
  gallery: MahfilGalleryItem[];
  videos: VideoItem[];
  syncLogs: SyncLogItem[];
}

export function renderAdminDashboard(data: AdminDashboardData): string {
  const { config, roles, education, categories, articles, gallery, videos, syncLogs } = data;

  return `
  <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
    <!-- Header Bar -->
    <div class="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow border border-amber-900/15">
      <div>
        <h1 class="text-2xl font-bold text-primary-theme">সম্পূর্ণ অ্যাডমিন কন্ট্রোল প্যানেল (Edit Everything CMS)</h1>
        <p class="text-sm text-stone-600">প্রতিটি সেকশন, ফেসবুক অটো-সিঙ্ক, প্রবন্ধ, মাহফিল সূচি ও ডিজাইন এখান থেকে নিয়ন্ত্রণ করুন।</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <a href="/?customize=1" class="bg-amber-500 text-stone-950 font-bold px-4 py-2 rounded-lg text-sm">🎨 লাইভ কাস্টমাইজার</a>
        <a href="/" class="bg-emerald-700 text-white font-semibold px-4 py-2 rounded-lg text-sm">লাইভ সাইট দেখুন</a>
        <a href="/admin/logout" class="bg-stone-200 text-stone-800 font-semibold px-4 py-2 rounded-lg text-sm">লগআউট</a>
      </div>
    </div>

    <!-- 1. General Site, Contact, Branding, Social & OpenRouter Settings -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15">
      <h2 class="text-xl font-bold text-primary-theme mb-4">১. সাধারণ তথ্য, যোগাযোগ, ফেসবুক ও OpenRouter সেটিংস</h2>
      <form method="POST" action="/admin/config/save" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
        <div>
          <label class="block font-semibold mb-1">সাইট শিরোনাম (site_title)</label>
          <input type="text" name="site_title" value="${escapeHtml(config.site_title)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">সাবটাইটেল (subtitle)</label>
          <input type="text" name="subtitle" value="${escapeHtml(config.subtitle)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">হিরো ব্যাজ (hero_badge)</label>
          <input type="text" name="hero_badge" value="${escapeHtml(config.hero_badge)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">প্রাথমিক ফোন (phone_primary)</label>
          <input type="text" name="phone_primary" value="${escapeHtml(config.phone_primary)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">দ্বিতীয় ফোন (phone_secondary)</label>
          <input type="text" name="phone_secondary" value="${escapeHtml(config.phone_secondary)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">WhatsApp নম্বর</label>
          <input type="text" name="whatsapp" value="${escapeHtml(config.whatsapp)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">YouTube চ্যানেল URL</label>
          <input type="text" name="youtube_url" value="${escapeHtml(config.youtube_url)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">Facebook URL #1 (Page)</label>
          <input type="text" name="facebook_page_url" value="${escapeHtml(config.facebook_page_url || 'https://www.facebook.com/mawlanahabiburrashid.5')}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">Facebook URL #2 (Profile/ID)</label>
          <input type="text" name="facebook_id_url" value="${escapeHtml(config.facebook_id_url || 'https://www.facebook.com/mawlana.habibur.rashid/')}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">প্রধান Facebook URL</label>
          <input type="text" name="facebook_url" value="${escapeHtml(config.facebook_url)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">হিরো ছবির URL (hero_image_url)</label>
          <input type="text" name="hero_image_url" value="${escapeHtml(config.hero_image_url)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">সাইট আইকন URL (site_icon_url)</label>
          <input type="text" name="site_icon_url" value="${escapeHtml(config.site_icon_url || '/assets/site-icon.svg')}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div class="md:col-span-2 lg:col-span-3">
          <label class="block font-semibold mb-1">সংক্ষিপ্ত পরিচিতি (bio_short)</label>
          <textarea name="bio_short" rows="2" required class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_short)}</textarea>
        </div>
        <div class="md:col-span-2 lg:col-span-3">
          <label class="block font-semibold mb-1">বিস্তারিত জীবনী (bio_long)</label>
          <textarea name="bio_long" rows="4" required class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_long)}</textarea>
        </div>
        <div class="md:col-span-2">
          <label class="block font-semibold mb-1">মসজিদের ঠিকানা (mosque_address)</label>
          <input type="text" name="mosque_address" value="${escapeHtml(config.mosque_address)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">স্থায়ী ঠিকানা (permanent_address)</label>
          <input type="text" name="permanent_address" value="${escapeHtml(config.permanent_address)}" required class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">AI API Base URL (OpenRouter / Custom)</label>
          <input type="text" name="ai_api_base_url" value="${escapeHtml(config.ai_api_base_url || 'https://openrouter.ai/api/v1/chat/completions')}" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">AI API Key (OpenRouter / Custom)</label>
          <input type="password" name="openrouter_api_key" value="${escapeHtml(config.openrouter_api_key || '')}" placeholder="sk-or-v1-..." class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">AI Model (openrouter/free বা কাস্টম)</label>
          <input type="text" name="openrouter_model" value="${escapeHtml(config.openrouter_model || 'openrouter/free')}" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">YouTube Channel Link বা Channel ID</label>
          <input type="text" name="youtube_channel_input" value="${escapeHtml(config.youtube_channel_input || config.youtube_url)}" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold mb-1">YouTube Data API v3 Key (ঐচ্ছিক)</label>
          <input type="password" name="youtube_api_key" value="${escapeHtml(config.youtube_api_key || '')}" placeholder="AIza..." class="w-full border rounded px-3 py-2" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-xs mb-1">প্রাইমারি</label>
            <input type="color" name="primary_color" value="${escapeHtml(config.primary_color)}" class="w-full h-9 border rounded" />
          </div>
          <div>
            <label class="block font-semibold text-xs mb-1">অ্যাকসেন্ট</label>
            <input type="color" name="accent_color" value="${escapeHtml(config.accent_color)}" class="w-full h-9 border rounded" />
          </div>
          <div>
            <label class="block font-semibold text-xs mb-1">ব্যাকগ্রাউন্ড</label>
            <input type="color" name="bg_color" value="${escapeHtml(config.bg_color)}" class="w-full h-9 border rounded" />
          </div>
        </div>
        <div class="md:col-span-2 lg:col-span-3">
          <button type="submit" class="bg-primary-theme text-white font-bold px-6 py-2.5 rounded-lg">সকল সাধারণ সেটিংস সেভ করুন</button>
        </div>
      </form>
    </section>

    <!-- 2. Facebook + OpenRouter Hourly Sync -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h2 class="text-xl font-bold text-primary-theme">২. ফেসবুক থেকে অটোমেটিক কার্যক্রম ব্লগ সিঙ্ক (প্রতি ১ ঘণ্টায়)</h2>
          <p class="text-xs text-stone-600">উভয় ফেসবুক লিংক থেকে নতুন পোস্ট পেলে OpenRouter ফ্রি AI দিয়ে বাংলা ব্লগ তৈরি হয় এবং একই ছবি সংযুক্ত হয়।</p>
        </div>
        <form method="POST" action="/admin/sync-facebook">
          <button type="submit" class="bg-blue-700 hover:bg-blue-600 text-white font-bold px-5 py-2 rounded-lg text-sm">🤖 Search FB & Publish to Blog Now</button>
        </form>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs border-collapse">
          <thead>
            <tr class="bg-stone-100 text-left">
              <th class="p-2 border">সময়</th>
              <th class="p-2 border">উৎস (Facebook URL)</th>
              <th class="p-2 border">স্ট্যাটাস</th>
              <th class="p-2 border">তৈরি</th>
              <th class="p-2 border">বার্তা</th>
            </tr>
          </thead>
          <tbody>
            ${syncLogs.length === 0 ? '<tr><td colspan="5" class="p-3 text-center text-stone-500">এখনো কোনো সিঙ্ক লগ নেই।</td></tr>' : ''}
            ${syncLogs.map((l) => `
              <tr>
                <td class="p-2 border">${escapeHtml(l.synced_at)}</td>
                <td class="p-2 border max-w-xs truncate">${escapeHtml(l.source_url)}</td>
                <td class="p-2 border font-semibold">${escapeHtml(l.status)}</td>
                <td class="p-2 border">${l.posts_created}</td>
                <td class="p-2 border">${escapeHtml(l.message || '')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- 3. Roles & Responsibilities -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <h2 class="text-xl font-bold text-primary-theme">৩. দায়িত্বসমূহ ও পদবী (Roles)</h2>
      <form method="POST" action="/admin/roles/create" class="grid grid-cols-1 md:grid-cols-6 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
        <input type="text" name="title" placeholder="পদবী (যেমন: খতিব)" required class="border rounded px-3 py-2" />
        <input type="text" name="organization" placeholder="প্রতিষ্ঠান/মসজিদ" required class="border rounded px-3 py-2 md:col-span-2" />
        <input type="text" name="period" placeholder="সময়কাল" required class="border rounded px-3 py-2" />
        <input type="text" name="icon" value="fa-solid fa-mosque" placeholder="FA6 Icon (fa-solid fa-mosque)" class="border rounded px-3 py-2" />
        <div class="flex gap-2">
          <input type="number" name="sort_order" value="1" class="w-16 border rounded px-2 py-2" />
          <button type="submit" class="flex-1 bg-primary-theme text-white font-bold rounded px-3 py-2">+ যোগ</button>
        </div>
      </form>
      <div class="space-y-2">
        ${roles.map((r) => `
          <div class="flex flex-wrap items-center gap-2 border rounded-lg p-2 text-xs">
            <form method="POST" action="/admin/roles/update/${r.id}" class="flex-1 grid grid-cols-1 md:grid-cols-6 gap-2">
              <input type="text" name="title" value="${escapeHtml(r.title)}" class="border rounded px-2 py-1" />
              <input type="text" name="organization" value="${escapeHtml(r.organization)}" class="border rounded px-2 py-1 md:col-span-2" />
              <input type="text" name="period" value="${escapeHtml(r.period)}" class="border rounded px-2 py-1" />
              <input type="text" name="icon" value="${escapeHtml(r.icon || 'fa-solid fa-mosque')}" class="border rounded px-2 py-1" />
              <div class="flex gap-1">
                <input type="number" name="sort_order" value="${r.sort_order}" class="w-14 border rounded px-2 py-1" />
                <button type="submit" class="bg-emerald-700 text-white px-2.5 py-1 rounded">সেভ</button>
              </div>
            </form>
            <form method="POST" action="/admin/roles/delete/${r.id}">
              <button type="submit" class="text-red-600 font-semibold px-2 py-1">মুছুন</button>
            </form>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- 4. Education & Qualifications -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <h2 class="text-xl font-bold text-primary-theme">৪. শিক্ষাগত যোগ্যতা (Education)</h2>
      <form method="POST" action="/admin/education/create" class="grid grid-cols-1 md:grid-cols-5 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
        <input type="text" name="degree_or_title" placeholder="ডিগ্রি (যেমন: কামিল)" required class="border rounded px-3 py-2" />
        <input type="text" name="institution" placeholder="প্রতিষ্ঠান" required class="border rounded px-3 py-2 md:col-span-2" />
        <input type="text" name="year_note" placeholder="সাল/নোট" required class="border rounded px-3 py-2" />
        <div class="flex gap-2">
          <input type="number" name="sort_order" value="1" class="w-16 border rounded px-2 py-2" />
          <button type="submit" class="flex-1 bg-primary-theme text-white font-bold rounded px-3 py-2">+ যোগ</button>
        </div>
      </form>
      <div class="space-y-2">
        ${education.map((e) => `
          <div class="flex flex-wrap items-center gap-2 border rounded-lg p-2 text-xs">
            <form method="POST" action="/admin/education/update/${e.id}" class="flex-1 grid grid-cols-1 md:grid-cols-5 gap-2">
              <input type="text" name="degree_or_title" value="${escapeHtml(e.degree_or_title)}" class="border rounded px-2 py-1" />
              <input type="text" name="institution" value="${escapeHtml(e.institution)}" class="border rounded px-2 py-1 md:col-span-2" />
              <input type="text" name="year_note" value="${escapeHtml(e.year_note)}" class="border rounded px-2 py-1" />
              <div class="flex gap-1">
                <input type="number" name="sort_order" value="${e.sort_order}" class="w-14 border rounded px-2 py-1" />
                <button type="submit" class="bg-emerald-700 text-white px-2.5 py-1 rounded">সেভ</button>
              </div>
            </form>
            <form method="POST" action="/admin/education/delete/${e.id}">
              <button type="submit" class="text-red-600 font-semibold px-2 py-1">মুছুন</button>
            </form>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- 5. Categories -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <h2 class="text-xl font-bold text-primary-theme">৫. প্রবন্ধ ও ব্লগ ক্যাটাগরি (Categories)</h2>
      <form method="POST" action="/admin/categories/create" class="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
        <input type="text" name="name_bn" placeholder="বাংলা নাম" required class="border rounded px-3 py-2" />
        <input type="text" name="slug" placeholder="slug (english-slug)" required class="border rounded px-3 py-2" />
        <input type="text" name="description" placeholder="সংক্ষিপ্ত বিবরণ" class="border rounded px-3 py-2" />
        <button type="submit" class="bg-primary-theme text-white font-bold rounded px-3 py-2">+ ক্যাটাগরি যোগ</button>
      </form>
      <div class="space-y-2">
        ${categories.map((cat) => `
          <div class="flex flex-wrap items-center gap-2 border rounded-lg p-2 text-xs">
            <form method="POST" action="/admin/categories/update/${cat.id}" class="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
              <input type="text" name="name_bn" value="${escapeHtml(cat.name_bn)}" class="border rounded px-2 py-1" />
              <input type="text" name="slug" value="${escapeHtml(cat.slug)}" class="border rounded px-2 py-1" />
              <input type="text" name="description" value="${escapeHtml(cat.description || '')}" class="border rounded px-2 py-1" />
              <button type="submit" class="bg-emerald-700 text-white px-2.5 py-1 rounded">সেভ</button>
            </form>
            <form method="POST" action="/admin/categories/delete/${cat.id}">
              <button type="submit" class="text-red-600 font-semibold px-2 py-1">মুছুন</button>
            </form>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- 6. Articles & Activity Blog (Add, Edit, Delete) -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <h2 class="text-xl font-bold text-primary-theme">৬. কার্যক্রম ব্লগ, ইসলামী ইতিহাস ও প্রবন্ধ (Articles)</h2>
      <form method="POST" action="/admin/articles/create" class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm bg-stone-50 p-4 rounded-xl">
        <select name="category_id" required class="border rounded px-3 py-2">
          ${categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name_bn)}</option>`).join('')}
        </select>
        <input type="text" name="title" placeholder="প্রবন্ধের শিরোনাম" required class="border rounded px-3 py-2" />
        <input type="text" name="cover_image" placeholder="কভার ছবির URL" class="border rounded px-3 py-2" />
        <input type="text" name="source_url" placeholder="উৎস URL (ঐচ্ছিক)" class="border rounded px-3 py-2" />
        <input type="text" name="excerpt" placeholder="সংক্ষিপ্ত সারমর্ম" required class="border rounded px-3 py-2 md:col-span-2" />
        <textarea name="content" rows="3" placeholder="সম্পূর্ণ লেখা..." required class="border rounded px-3 py-2 md:col-span-2"></textarea>
        <button type="submit" class="bg-primary-theme text-white font-bold px-4 py-2 rounded-lg md:col-span-2">+ নতুন প্রবন্ধ প্রকাশ করুন</button>
      </form>
      <div class="space-y-3">
        ${articles.map((a) => `
          <details class="border rounded-xl p-3 text-xs">
            <summary class="cursor-pointer font-bold flex items-center justify-between gap-2">
              <span>${escapeHtml(a.title)} <span class="text-stone-500 font-normal">(${escapeHtml(a.published_at)})</span></span>
              <span class="text-emerald-700">এডিট / মুছুন ▾</span>
            </summary>
            <form method="POST" action="/admin/articles/update/${a.id}" class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
              <select name="category_id" class="border rounded px-2 py-1.5">
                ${categories.map((c) => `<option value="${c.id}" ${c.id === a.category_id ? 'selected' : ''}>${escapeHtml(c.name_bn)}</option>`).join('')}
              </select>
              <input type="text" name="title" value="${escapeHtml(a.title)}" class="border rounded px-2 py-1.5" />
              <input type="text" name="cover_image" value="${escapeHtml(a.cover_image)}" class="border rounded px-2 py-1.5" />
              <input type="text" name="published_at" value="${escapeHtml(a.published_at)}" class="border rounded px-2 py-1.5" />
              <input type="text" name="excerpt" value="${escapeHtml(a.excerpt)}" class="border rounded px-2 py-1.5 md:col-span-2" />
              <textarea name="content" rows="3" class="border rounded px-2 py-1.5 md:col-span-2">${escapeHtml(a.content)}</textarea>
              <div class="flex items-center gap-2">
                <label class="inline-flex items-center gap-1"><input type="checkbox" name="is_published" value="1" ${a.is_published ? 'checked' : ''} /> প্রকাশিত</label>
                <button type="submit" class="bg-emerald-700 text-white px-3 py-1 rounded font-semibold">আপডেট সেভ</button>
              </div>
            </form>
            <form method="POST" action="/admin/articles/delete/${a.id}" class="mt-2">
              <button type="submit" class="text-red-600 font-semibold">এই প্রবন্ধ মুছুন</button>
            </form>
          </details>
        `).join('')}
      </div>
    </section>

    <!-- 7. Recent Mahfil Gallery (2x4 Carousel) -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <h2 class="text-xl font-bold text-primary-theme">৭. সম্প্রতি মাহফিল ও আলোচনা গ্যালারি (Mahfil Gallery)</h2>
      <form method="POST" action="/admin/gallery/create" class="grid grid-cols-1 md:grid-cols-5 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
        <input type="text" name="title" placeholder="অনুষ্ঠানের শিরোনাম" required class="border rounded px-3 py-2" />
        <input type="text" name="location" placeholder="স্থান" required class="border rounded px-3 py-2" />
        <input type="text" name="event_date" placeholder="তারিখ (২০২৬-১২-১০)" required class="border rounded px-3 py-2" />
        <input type="text" name="image_url" placeholder="ছবির URL" required class="border rounded px-3 py-2" />
        <div class="flex gap-2">
          <input type="number" name="sort_order" value="1" class="w-16 border rounded px-2 py-2" />
          <button type="submit" class="flex-1 bg-accent-theme text-white font-bold rounded px-3 py-2">+ যোগ</button>
        </div>
      </form>
      <div class="space-y-2">
        ${gallery.map((g) => `
          <div class="flex flex-wrap items-center gap-2 border rounded-lg p-2 text-xs">
            <form method="POST" action="/admin/gallery/update/${g.id}" class="flex-1 grid grid-cols-1 md:grid-cols-6 gap-1.5">
              <input type="text" name="title" value="${escapeHtml(g.title)}" class="border rounded px-2 py-1" />
              <input type="text" name="location" value="${escapeHtml(g.location)}" class="border rounded px-2 py-1" />
              <input type="text" name="event_date" value="${escapeHtml(g.event_date)}" class="border rounded px-2 py-1" />
              <input type="text" name="image_url" value="${escapeHtml(g.image_url)}" class="border rounded px-2 py-1 md:col-span-2" />
              <div class="flex gap-1">
                <input type="number" name="sort_order" value="${g.sort_order}" class="w-14 border rounded px-2 py-1" />
                <button type="submit" class="bg-emerald-700 text-white px-2.5 py-1 rounded">সেভ</button>
              </div>
            </form>
            <form method="POST" action="/admin/gallery/delete/${g.id}">
              <button type="submit" class="text-red-600 font-semibold px-2 py-1">মুছুন</button>
            </form>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- 8. YouTube & Media Gallery -->
    <section class="bg-white p-6 rounded-2xl shadow border border-amber-900/15 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-bold text-primary-theme">৮. YouTube বয়ান ও মিডিয়া গ্যালারি (Videos)</h2>
        <form method="POST" action="/admin/sync-youtube">
          <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg text-xs">🔄 Sync YouTube Videos Now</button>
        </form>
      </div>
      <form method="POST" action="/admin/videos/create" class="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
        <input type="text" name="title" placeholder="ভিডিও শিরোনাম" required class="border rounded px-3 py-2 md:col-span-2" />
        <input type="text" name="youtube_id" placeholder="YouTube Video ID (যেমন: dQw4w9WgXcQ)" required class="border rounded px-3 py-2" />
        <div class="flex gap-2">
          <input type="text" name="category_label" placeholder="লেবেল" required class="flex-1 border rounded px-3 py-2" />
          <button type="submit" class="bg-primary-theme text-white font-bold px-3 py-2 rounded">+ যোগ</button>
        </div>
      </form>
      <div class="space-y-2">
        ${videos.map((v) => `
          <div class="flex flex-wrap items-center gap-2 border rounded-lg p-2 text-xs">
            <form method="POST" action="/admin/videos/update/${v.id}" class="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
              <input type="text" name="title" value="${escapeHtml(v.title)}" class="border rounded px-2 py-1 md:col-span-2" />
              <input type="text" name="youtube_id" value="${escapeHtml(v.youtube_id)}" class="border rounded px-2 py-1" />
              <div class="flex gap-1">
                <input type="text" name="category_label" value="${escapeHtml(v.category_label)}" class="flex-1 border rounded px-2 py-1" />
                <button type="submit" class="bg-emerald-700 text-white px-2.5 py-1 rounded">সেভ</button>
              </div>
            </form>
            <form method="POST" action="/admin/videos/delete/${v.id}">
              <button type="submit" class="text-red-600 font-semibold px-2 py-1">মুছুন</button>
            </form>
          </div>
        `).join('')}
      </div>
    </section>

  </div>`;
}
