import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  MahfilGalleryItem,
  PageItem,
  RoleItem,
  SiteConfig,
  SyncLogItem,
  VideoItem,
} from '../types';
import { escapeHtml } from './layout';

const ROLE_ICON_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'fa-solid fa-mosque', label: '🕌 মসজিদ (Mosque)' },
  { value: 'fa-solid fa-book-quran', label: '📖 কুরআন (Quran)' },
  { value: 'fa-solid fa-users', label: '👥 সংগঠন / পরিষদ (Council)' },
  { value: 'fa-solid fa-tv', label: '📺 টিভি / মিডিয়া (TV Media)' },
  { value: 'fa-solid fa-microphone', label: '🎙️ বক্তা / ওয়াজ (Speaker)' },
  { value: 'fa-solid fa-landmark', label: '🏛️ প্রতিষ্ঠান (Institution)' },
  { value: 'fa-solid fa-graduation-cap', label: '🎓 শিক্ষা (Education)' },
  { value: 'fa-solid fa-award', label: '🏆 সম্মাননা (Award)' },
  { value: 'fa-solid fa-star-and-crescent', label: '☪ ইসলামী প্রতীক (Islamic)' },
  { value: 'fa-solid fa-hands-praying', label: '🤲 দোয়া / খেদমত (Service)' },
];

function renderRoleIconSelect(selected = 'fa-solid fa-mosque', extraClass = 'border rounded px-2 py-1'): string {
  return `<select name="icon" class="${extraClass} bg-white">
    ${ROLE_ICON_OPTIONS.map(
      (opt) => `<option value="${opt.value}" ${opt.value === selected ? 'selected' : ''}>${opt.label}</option>`
    ).join('')}
  </select>`;
}

export function renderAdminLogin(): string {
  return `
  <div class="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl shadow-lg border border-amber-900/15">
    <h1 class="text-2xl font-bold text-primary-theme mb-2">অ্যাডমিন প্যানেল লগইন</h1>
    <p class="text-sm text-stone-600 mb-6">সাইটের সকল তথ্য, ইসলামী প্রবন্ধ, মাহফিল গ্যালারি এবং লাইভ কাস্টমাইজার নিয়ন্ত্রণের জন্য লগইন করুন।</p>
    <form method="POST" action="/admin/login" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold mb-1">অ্যাডমিন পাসওয়ার্ড</label>
        <input type="password" name="password" required placeholder="পাসওয়ার্ড দিন" class="w-full border rounded-lg px-4 py-2.5" />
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
  homePage?: PageItem;
}

export function renderAdminDashboard(data: AdminDashboardData): string {
  const { config, roles, education, categories, articles, gallery, videos, syncLogs, homePage } = data;

  return `
  <div class="min-h-[80vh] flex flex-col lg:flex-row bg-[var(--bg-color)]">
    <!-- Mobile Top Bar for Admin Sidebar -->
    <div class="lg:hidden flex items-center justify-between bg-white border-b border-amber-900/15 px-4 py-3">
      <div class="font-bold text-primary-theme flex items-center gap-2">
        <i class="fa-solid fa-gauge-high text-amber-600"></i>
        <span>অ্যাডমিন ড্যাশবোর্ড</span>
      </div>
      <button id="adminSidebarToggle" type="button" class="px-3 py-1.5 rounded-lg bg-primary-theme text-white text-sm font-semibold inline-flex items-center gap-2">
        <i class="fa-solid fa-bars"></i> মেনু
      </button>
    </div>

    <!-- Mobile Overlay -->
    <div id="adminSidebarOverlay" class="fixed inset-0 bg-black/40 z-40 hidden lg:hidden"></div>

    <!-- WordPress-Style Left Sidebar -->
    <aside id="adminSidebar" class="fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-white border-r border-amber-900/15 shadow-lg lg:shadow-none transform -translate-x-full lg:translate-x-0 transition-transform duration-200 flex flex-col justify-between">
      <div>
        <div class="p-5 border-b border-amber-900/10 flex items-center justify-between">
          <div>
            <div class="font-bold text-primary-theme text-base">কন্ট্রোল প্যানেল</div>
            <div class="text-xs text-stone-500">সম্পূর্ণ সাইট ম্যানেজার</div>
          </div>
          <button id="adminSidebarClose" type="button" class="lg:hidden text-stone-500 hover:text-stone-800 text-lg">✕</button>
        </div>

        <nav class="p-3 space-y-1 text-sm font-medium" aria-label="Admin Navigation">
          <button type="button" data-admin-tab="overview" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition bg-emerald-50 text-primary-theme font-bold border-l-4 border-amber-500">
            <i class="fa-solid fa-gauge-high w-4 text-center"></i>
            <span>ড্যাশবোর্ড ওভারভিউ</span>
          </button>
          <button type="button" data-admin-tab="homepage" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-house w-4 text-center"></i>
            <span>হোম পেজ (Front Page)</span>
          </button>
          <button type="button" data-admin-tab="roles" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-mosque w-4 text-center"></i>
            <span>পদবি ও দায়িত্বসমূহ</span>
          </button>
          <button type="button" data-admin-tab="bio" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-user-graduate w-4 text-center"></i>
            <span>পরিচিতি ও শিক্ষা</span>
          </button>
          <button type="button" data-admin-tab="blog" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-book-open w-4 text-center"></i>
            <span>ব্লগ ও ইসলামী ইতিহাস</span>
          </button>
          <button type="button" data-admin-tab="gallery" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-images w-4 text-center"></i>
            <span>সম্প্রতি মাহফিল গ্যালারি</span>
          </button>
          <button type="button" data-admin-tab="videos" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-brands fa-youtube w-4 text-center"></i>
            <span>ওয়াজ ও টিভি আলোচনা</span>
          </button>
          <button type="button" data-admin-tab="settings" class="admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition">
            <i class="fa-solid fa-sliders w-4 text-center"></i>
            <span>FB + AI সিঙ্ক ও সেটিংস</span>
          </button>
        </nav>
      </div>

      <div class="p-4 border-t border-amber-900/10 space-y-2 text-xs">
        <a href="/?customize=1" class="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold py-2 rounded-lg transition">
          <i class="fa-solid fa-palette"></i> লাইভ কাস্টমাইজার
        </a>
        <div class="flex gap-2">
          <a href="/" class="flex-1 text-center bg-emerald-700 text-white font-semibold py-2 rounded-lg hover:opacity-90">লাইভ সাইট</a>
          <a href="/admin/logout" class="flex-1 text-center bg-stone-200 text-stone-800 font-semibold py-2 rounded-lg hover:bg-stone-300">লগআউট</a>
        </div>
      </div>
    </aside>

    <!-- Main Workspace Area -->
    <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full space-y-6">

      <!-- PANEL 1: OVERVIEW -->
      <section data-admin-panel="overview" class="space-y-6">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15">
          <h1 class="text-2xl font-bold text-primary-theme">স্বাগতম, অ্যাডমিন ড্যাশবোর্ড</h1>
          <p class="text-sm text-stone-600 mt-1">বাম পাশের মেনু থেকে যেকোনো সেকশন নির্বাচন করে সরাসরি এডিট, যোগ বা সিঙ্ক করুন।</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="bg-white p-5 rounded-2xl border border-amber-900/15 shadow-sm">
            <div class="text-xs text-stone-500 font-semibold">মোট প্রবন্ধ ও ব্লগ</div>
            <div class="text-3xl font-bold text-primary-theme mt-1">${articles.length}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-amber-900/15 shadow-sm">
            <div class="text-xs text-stone-500 font-semibold">পদবি ও দায়িত্ব</div>
            <div class="text-3xl font-bold text-primary-theme mt-1">${roles.length}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-amber-900/15 shadow-sm">
            <div class="text-xs text-stone-500 font-semibold">মাহফিল গ্যালারি</div>
            <div class="text-3xl font-bold text-primary-theme mt-1">${gallery.length}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-amber-900/15 shadow-sm">
            <div class="text-xs text-stone-500 font-semibold">YouTube ভিডিও</div>
            <div class="text-3xl font-bold text-primary-theme mt-1">${videos.length}</div>
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-amber-900/15 shadow-sm flex flex-wrap gap-3">
          <a href="/?customize=1" class="bg-amber-500 text-stone-950 font-bold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
            <i class="fa-solid fa-palette"></i> লাইভ কাস্টমাইজার খুলুন
          </a>
          <form method="POST" action="/admin/sync-facebook">
            <button type="submit" class="bg-blue-700 hover:bg-blue-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
              <i class="fa-solid fa-robot"></i> এখনই FB + AI সিঙ্ক
            </button>
          </form>
          <form method="POST" action="/admin/sync-youtube">
            <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
              <i class="fa-brands fa-youtube"></i> YouTube সিঙ্ক করুন
            </button>
          </form>
        </div>
      </section>

      <!-- PANEL 1B: HOME PAGE EDITOR -->
      <section data-admin-panel="homepage" class="hidden bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
        <h2 class="text-xl font-bold text-primary-theme">হোম পেজ ম্যানেজার (WordPress Front Page)</h2>
        <p class="text-xs text-stone-600">হোম পেজের শিরোনাম, মেটা বিবরণ এবং কোন কোন সেকশন প্রদর্শিত হবে তা এখান থেকে নিয়ন্ত্রণ করুন।</p>
        <form method="POST" action="/admin/pages/home/save" class="space-y-4 text-sm">
          <div>
            <label class="block font-semibold mb-1">হোম পেজ শিরোনাম (Title)</label>
            <input type="text" name="title" value="${escapeHtml(homePage?.title || config.site_title)}" required class="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">মেটা বিবরণ (Meta Description)</label>
            <textarea name="meta_description" rows="2" required class="w-full border rounded px-3 py-2">${escapeHtml(homePage?.meta_description || config.bio_short)}</textarea>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-stone-50 p-4 rounded-xl">
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_roles" value="1" ${homePage?.show_roles !== 0 ? 'checked' : ''} /> পদবি ও দায়িত্বসমূহ</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_about" value="1" ${homePage?.show_about !== 0 ? 'checked' : ''} /> পরিচিতি ও শিক্ষা</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_articles" value="1" ${homePage?.show_articles !== 0 ? 'checked' : ''} /> ব্লগ ও প্রবন্ধ</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_gallery" value="1" ${homePage?.show_gallery !== 0 ? 'checked' : ''} /> মাহফিল গ্যালারি</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_videos" value="1" ${homePage?.show_videos !== 0 ? 'checked' : ''} /> ওয়াজ ও টিভি</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_invite" value="1" ${homePage?.show_invite !== 0 ? 'checked' : ''} /> মাহফিল আমন্ত্রণ</label>
          </div>
          <button type="submit" class="bg-primary-theme text-white font-bold px-6 py-2.5 rounded-lg">হোম পেজ সেভ করুন</button>
        </form>
      </section>

      <!-- PANEL 2: ROLES / DESIGNATIONS -->
      <section data-admin-panel="roles" class="hidden bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
        <h2 class="text-xl font-bold text-primary-theme">বর্তমান পদবি ও দায়িত্বসমূহ (Designations)</h2>
        <form method="POST" action="/admin/roles/create" class="grid grid-cols-1 md:grid-cols-6 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
          <input type="text" name="title" placeholder="পদবী (যেমন: খতিব)" required class="border rounded px-3 py-2" />
          <input type="text" name="organization" placeholder="প্রতিষ্ঠান/মসজিদ" required class="border rounded px-3 py-2 md:col-span-2" />
          <input type="text" name="period" placeholder="সময়কাল" required class="border rounded px-3 py-2" />
          ${renderRoleIconSelect('fa-solid fa-mosque', 'border rounded px-3 py-2 text-xs')}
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
                ${renderRoleIconSelect(r.icon || 'fa-solid fa-mosque', 'border rounded px-2 py-1')}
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

      <!-- PANEL 3: BIO & EDUCATION -->
      <section data-admin-panel="bio" class="hidden space-y-6">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
          <h2 class="text-xl font-bold text-primary-theme">শিক্ষাগত যোগ্যতা (Education)</h2>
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
        </div>
      </section>

      <!-- PANEL 4: BLOG & CATEGORIES -->
      <section data-admin-panel="blog" class="hidden space-y-6">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
          <h2 class="text-xl font-bold text-primary-theme">প্রবন্ধ ও ব্লগ ক্যাটাগরি (Categories)</h2>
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
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
          <h2 class="text-xl font-bold text-primary-theme">ব্লগ, ইসলামী ইতিহাস ও প্রবন্ধ (Articles)</h2>
          <form method="POST" action="/admin/articles/create" class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm bg-stone-50 p-4 rounded-xl">
            <select name="category_id" required class="border rounded px-3 py-2">
              ${categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name_bn)}</option>`).join('')}
            </select>
            <input type="text" name="title" placeholder="প্রবন্ধের শিরোনাম" required class="border rounded px-3 py-2" />
            <input type="text" name="cover_image" id="adminArticleCoverInput" placeholder="কভার ছবির URL" class="border rounded px-3 py-2" />
            <button type="button" data-open-wp-media data-media-target="#adminArticleCoverInput" class="bg-amber-100 text-amber-900 font-semibold px-3 py-2 rounded text-xs inline-flex items-center justify-center gap-1.5"><i class="fa-solid fa-photo-film"></i> মিডিয়া লাইব্রেরি থেকে বাছাই</button>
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
        </div>
      </section>

      <!-- PANEL 5: GALLERY -->
      <section data-admin-panel="gallery" class="hidden bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
        <h2 class="text-xl font-bold text-primary-theme">সম্প্রতি মাহফিল ও আলোচনা গ্যালারি (সরাসরি ছবি আপলোড)</h2>
        <form method="POST" action="/admin/gallery/create" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-6 gap-2 text-sm bg-stone-50 p-3 rounded-xl">
          <input type="text" name="title" placeholder="অনুষ্ঠানের শিরোনাম" required class="border rounded px-3 py-2" />
          <input type="text" name="location" placeholder="স্থান" required class="border rounded px-3 py-2" />
          <input type="text" name="event_date" placeholder="তারিখ (২০২৬-১২-১০)" required class="border rounded px-3 py-2" />
          <input type="file" name="image_file" accept="image/*" class="border rounded px-2 py-1.5 bg-white text-xs" />
          <input type="text" name="image_url" id="adminGalleryImgInput" placeholder="ছবির URL বা মিডিয়া লাইব্রেরি" class="border rounded px-3 py-2" />
          <div class="flex gap-2">
            <button type="button" data-open-wp-media data-media-target="#adminGalleryImgInput" class="bg-primary-theme text-white font-semibold rounded px-2.5 py-2 text-xs" title="মিডিয়া লাইব্রেরি"><i class="fa-solid fa-photo-film"></i></button>
            <input type="number" name="sort_order" value="1" class="w-14 border rounded px-2 py-2" />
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

      <!-- PANEL 6: VIDEOS (YouTube Channel ID / Link Only) -->
      <section data-admin-panel="videos" class="hidden bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold text-primary-theme">YouTube চ্যানেল অটো-সিঙ্ক (ওয়াজ ও টিভি)</h2>
            <p class="text-xs text-stone-600">শুধুমাত্র আপনার YouTube Channel ID বা চ্যানেল লিংক দিন — সকল নতুন ভিডিও স্বয়ংক্রিয়ভাবে চলে আসবে।</p>
          </div>
        </div>
        <form method="POST" action="/admin/youtube/save-and-sync" class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm bg-stone-50 p-4 rounded-xl">
          <input type="text" name="youtube_channel_input" value="${escapeHtml(config.youtube_channel_input || config.youtube_url)}" placeholder="YouTube Channel ID (UC...) বা চ্যানেল লিংক" required class="border rounded px-3 py-2" />
          <input type="password" name="youtube_api_key" value="${escapeHtml(config.youtube_api_key || '')}" placeholder="YouTube Data API v3 Key (ঐচ্ছিক)" class="border rounded px-3 py-2" />
          <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg">🔄 সেভ ও চ্যানেল ভিডিও সিঙ্ক করুন</button>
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

      <!-- PANEL 7: SETTINGS & FB/AI SYNC -->
      <section data-admin-panel="settings" class="hidden space-y-6">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15">
          <h2 class="text-xl font-bold text-primary-theme mb-4">সাধারণ তথ্য, যোগাযোগ, ফেসবুক, YouTube ও AI সেটিংস</h2>
          <form method="POST" action="/admin/config/save" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div><label class="block font-semibold mb-1">সাইট শিরোনাম</label><input type="text" name="site_title" value="${escapeHtml(config.site_title)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">সাবটাইটেল</label><input type="text" name="subtitle" value="${escapeHtml(config.subtitle)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">হিরো ব্যাজ</label><input type="text" name="hero_badge" value="${escapeHtml(config.hero_badge)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">প্রাথমিক ফোন</label><input type="text" name="phone_primary" value="${escapeHtml(config.phone_primary)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">দ্বিতীয় ফোন</label><input type="text" name="phone_secondary" value="${escapeHtml(config.phone_secondary)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">WhatsApp নম্বর</label><input type="text" name="whatsapp" value="${escapeHtml(config.whatsapp)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">YouTube চ্যানেল URL</label><input type="text" name="youtube_url" value="${escapeHtml(config.youtube_url)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">Facebook URL #1 (Page)</label><input type="text" name="facebook_page_url" value="${escapeHtml(config.facebook_page_url || 'https://www.facebook.com/mawlanahabiburrashid.5')}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">Facebook URL #2 (Profile)</label><input type="text" name="facebook_id_url" value="${escapeHtml(config.facebook_id_url || 'https://www.facebook.com/mawlana.habibur.rashid/')}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">FB RSS Bridge Feed URL (ঐচ্ছিক)</label><input type="text" name="fb_rss_feed_url" value="${escapeHtml(config.fb_rss_feed_url || '')}" placeholder="https://rsshub.app/facebook/..." class="w-full border rounded px-3 py-2" /></div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block font-semibold text-xs mb-1">FB Page Width (0=Auto)</label><input type="number" name="fb_page_width" value="${config.fb_page_width || 0}" class="w-full border rounded px-2 py-2" /></div>
              <div><label class="block font-semibold text-xs mb-1">FB Page Height (px)</label><input type="number" name="fb_page_height" value="${config.fb_page_height || 380}" class="w-full border rounded px-2 py-2" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block font-semibold text-xs mb-1">FB Profile Width (0=Auto)</label><input type="number" name="fb_id_width" value="${config.fb_id_width || 0}" class="w-full border rounded px-2 py-2" /></div>
              <div><label class="block font-semibold text-xs mb-1">FB Profile Height (px)</label><input type="number" name="fb_id_height" value="${config.fb_id_height || 380}" class="w-full border rounded px-2 py-2" /></div>
            </div>
            <div><label class="block font-semibold mb-1">প্রধান Facebook URL</label><input type="text" name="facebook_url" value="${escapeHtml(config.facebook_url)}" required class="w-full border rounded px-3 py-2" /></div>
            <div>
              <label class="block font-semibold mb-1">হিরো ছবির URL</label>
              <div class="flex gap-1.5">
                <input type="text" name="hero_image_url" id="adminHeroImgInput" value="${escapeHtml(config.hero_image_url)}" required class="flex-1 border rounded px-3 py-2" />
                <button type="button" data-open-wp-media data-media-target="#adminHeroImgInput" class="bg-primary-theme text-white px-3 rounded text-xs font-semibold"><i class="fa-solid fa-photo-film"></i></button>
              </div>
            </div>
            <div>
              <label class="block font-semibold mb-1">সাইট আইকন URL</label>
              <div class="flex gap-1.5">
                <input type="text" name="site_icon_url" id="adminSiteIconInput" value="${escapeHtml(config.site_icon_url || '/assets/site-icon.svg')}" required class="flex-1 border rounded px-3 py-2" />
                <button type="button" data-open-wp-media data-media-target="#adminSiteIconInput" class="bg-primary-theme text-white px-3 rounded text-xs font-semibold"><i class="fa-solid fa-photo-film"></i></button>
              </div>
            </div>
            <div class="md:col-span-2 lg:col-span-3"><label class="block font-semibold mb-1">সংক্ষিপ্ত পরিচিতি</label><textarea name="bio_short" rows="2" required class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_short)}</textarea></div>
            <div class="md:col-span-2 lg:col-span-3"><label class="block font-semibold mb-1">বিস্তারিত জীবনী</label><textarea name="bio_long" rows="4" required class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_long)}</textarea></div>
            <div class="md:col-span-2"><label class="block font-semibold mb-1">মসজিদের ঠিকানা</label><input type="text" name="mosque_address" value="${escapeHtml(config.mosque_address)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">স্থায়ী ঠিকানা</label><input type="text" name="permanent_address" value="${escapeHtml(config.permanent_address)}" required class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">AI API Base URL</label><input type="text" name="ai_api_base_url" value="${escapeHtml(config.ai_api_base_url || 'https://openrouter.ai/api/v1/chat/completions')}" class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">AI API Key</label><input type="password" name="openrouter_api_key" value="${escapeHtml(config.openrouter_api_key || '')}" placeholder="sk-or-v1-..." class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">AI Model</label><input type="text" name="openrouter_model" value="${escapeHtml(config.openrouter_model || 'openrouter/free')}" class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">YouTube Channel Link/ID</label><input type="text" name="youtube_channel_input" value="${escapeHtml(config.youtube_channel_input || config.youtube_url)}" class="w-full border rounded px-3 py-2" /></div>
            <div><label class="block font-semibold mb-1">YouTube API v3 Key (ঐচ্ছিক)</label><input type="password" name="youtube_api_key" value="${escapeHtml(config.youtube_api_key || '')}" placeholder="AIza..." class="w-full border rounded px-3 py-2" /></div>
            <div class="grid grid-cols-3 gap-2">
              <div><label class="block font-semibold text-xs mb-1">প্রাইমারি</label><input type="color" name="primary_color" value="${escapeHtml(config.primary_color)}" class="w-full h-9 border rounded" /></div>
              <div><label class="block font-semibold text-xs mb-1">অ্যাকসেন্ট</label><input type="color" name="accent_color" value="${escapeHtml(config.accent_color)}" class="w-full h-9 border rounded" /></div>
              <div><label class="block font-semibold text-xs mb-1">ব্যাকগ্রাউন্ড</label><input type="color" name="bg_color" value="${escapeHtml(config.bg_color)}" class="w-full h-9 border rounded" /></div>
            </div>
            <div class="md:col-span-2 lg:col-span-3">
              <button type="submit" class="bg-primary-theme text-white font-bold px-6 py-2.5 rounded-lg">সকল সেটিংস সেভ করুন</button>
            </div>
          </form>
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-amber-900/15">
          <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h3 class="text-lg font-bold text-primary-theme">ফেসবুক + AI সিঙ্ক লগ (প্রতি ১ ঘণ্টায়)</h3>
              <p class="text-xs text-stone-600">উভয় ফেসবুক লিংক থেকে নতুন পোস্ট পেলে AI দিয়ে বাংলা ব্লগ তৈরি হয়।</p>
            </div>
            <form method="POST" action="/admin/sync-facebook">
              <button type="submit" class="bg-blue-700 hover:bg-blue-600 text-white font-bold px-4 py-2 rounded-lg text-xs">🤖 Search FB & Publish to Blog Now</button>
            </form>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs border-collapse">
              <thead><tr class="bg-stone-100 text-left"><th class="p-2 border">সময়</th><th class="p-2 border">উৎস</th><th class="p-2 border">স্ট্যাটাস</th><th class="p-2 border">তৈরি</th><th class="p-2 border">বার্তা</th></tr></thead>
              <tbody>
                ${syncLogs.length === 0 ? '<tr><td colspan="5" class="p-3 text-center text-stone-500">এখনো কোনো সিঙ্ক লগ নেই।</td></tr>' : ''}
                ${syncLogs.map((l) => `<tr><td class="p-2 border">${escapeHtml(l.synced_at)}</td><td class="p-2 border max-w-xs truncate">${escapeHtml(l.source_url)}</td><td class="p-2 border font-semibold">${escapeHtml(l.status)}</td><td class="p-2 border">${l.posts_created}</td><td class="p-2 border">${escapeHtml(l.message || '')}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  </div>`;
}
