import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  MahfilGalleryItem,
  PageItem,
  RoleItem,
  SiteConfig,
  VideoItem,
} from '../types';
import { escapeHtml } from './layout';

export interface HomePageData {
  config: SiteConfig;
  roles: RoleItem[];
  education: EducationItem[];
  categories: CategoryItem[];
  articles: ArticleItem[];
  gallery: MahfilGalleryItem[];
  videos: VideoItem[];
  homePage?: PageItem;
  isAdmin?: boolean;
  showCustomizer: boolean;
}

export function renderHomePage(data: HomePageData): string {
  const { config, roles, education, categories, articles, gallery, videos, homePage, isAdmin = false, showCustomizer } = data;
  const pen = (target: string, label: string, type: 'text' | 'textarea' | 'image' | 'url' | 'color' = 'text', selector = '') =>
    isAdmin
      ? `<button type="button" data-pen-edit data-edit-target="${target}" data-edit-label="${label}" data-edit-type="${type}" data-live-selector="${selector}" title="${label} এডিট করুন" class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] shadow ml-1.5 align-middle transition"><i class="fa-solid fa-pen"></i></button>`
      : '';
  const showRoles = homePage ? Boolean(homePage.show_roles) : true;
  const showAbout = homePage ? Boolean(homePage.show_about) : true;
  const showArticles = homePage ? Boolean(homePage.show_articles) : true;
  const showGallery = homePage ? Boolean(homePage.show_gallery) : true;
  const showVideos = homePage ? Boolean(homePage.show_videos) : true;
  const showInvite = homePage ? Boolean(homePage.show_invite) : true;
  const waClean = config.whatsapp.replace(/[^0-9]/g, '');
  const fbPageUrl = config.facebook_page_url || 'https://www.facebook.com/mawlanahabiburrashid.5';
  const fbIdUrl = config.facebook_id_url || 'https://www.facebook.com/mawlana.habibur.rashid/';

  // Chunk gallery items into slides of 8 (2 rows x 4 columns on desktop)
  const gallerySlides: MahfilGalleryItem[][] = [];
  for (let i = 0; i < gallery.length; i += 8) {
    gallerySlides.push(gallery.slice(i, i + 8));
  }

  const firstVideo = videos[0];

  const customizerDrawer = isAdmin
    ? `
    <div id="liveCustomizerDrawer" class="fixed top-0 right-0 h-full w-80 sm:w-96 bg-white shadow-2xl z-50 border-l-4 border-amber-500 overflow-y-auto transition-transform duration-300 ${showCustomizer ? '' : 'translate-x-full'}">
      <div class="p-5 bg-primary-theme text-white flex items-center justify-between">
        <div>
          <h3 class="font-bold text-lg">🎨 ওয়ার্ডপ্রেস কাস্টমাইজার</h3>
          <p id="inspectorActiveLabel" class="text-xs text-amber-200">যেকোনো পেন্সিল আইকনে ক্লিক করে এডিট করুন</p>
        </div>
        <button id="closeCustomizerBtn" type="button" class="text-white text-xl font-bold px-2">✕</button>
      </div>
      <form id="liveCustomizerForm" class="p-5 space-y-4 text-sm">
        <div class="bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="font-bold text-xs text-stone-700">প্রোফাইল ছবি</label>
            <button type="button" data-open-wp-media data-media-target="[name='hero_image_url']" data-media-preview=".live-hero-img" class="bg-primary-theme text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 inline-flex items-center gap-1.5">
              <i class="fa-solid fa-photo-film"></i> মিডিয়া বাছাই / আপলোড
            </button>
          </div>
          <img src="${escapeHtml(config.hero_image_url)}" alt="Preview" class="live-hero-img w-full h-28 object-cover rounded-lg border bg-white" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">সাইটের শিরোনাম</label>
          <input type="text" name="site_title" value="${escapeHtml(config.site_title)}" data-live-bind=".live-site-title" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">উপাধি / সাবটাইটেল</label>
          <input type="text" name="subtitle" value="${escapeHtml(config.subtitle)}" data-live-bind=".live-subtitle" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">হিরো ব্যাজ টেক্সট</label>
          <input type="text" name="hero_badge" value="${escapeHtml(config.hero_badge)}" data-live-bind=".live-hero-badge" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">সংক্ষিপ্ত পরিচিতি</label>
          <textarea name="bio_short" rows="3" data-live-bind=".live-bio-short" class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_short)}</textarea>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-xs mb-1">প্রাইমারি রঙ</label>
            <input type="color" name="primary_color" value="${escapeHtml(config.primary_color)}" data-css-var="--primary-color" class="w-full h-10 border rounded cursor-pointer" />
          </div>
          <div>
            <label class="block font-semibold text-xs mb-1">অ্যাকসেন্ট রঙ</label>
            <input type="color" name="accent_color" value="${escapeHtml(config.accent_color)}" data-css-var="--accent-color" class="w-full h-10 border rounded cursor-pointer" />
          </div>
          <div>
            <label class="block font-semibold text-xs mb-1">ব্যাকগ্রাউন্ড</label>
            <input type="color" name="bg_color" value="${escapeHtml(config.bg_color)}" data-css-var="--bg-color" class="w-full h-10 border rounded cursor-pointer" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">প্রোফাইল ছবির URL</label>
          <input type="text" name="hero_image_url" value="${escapeHtml(config.hero_image_url)}" data-live-bind=".live-hero-img" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">বিস্তারিত জীবনী (Bio Long)</label>
          <textarea name="bio_long" rows="3" data-live-bind=".live-bio-long" class="w-full border rounded px-3 py-2">${escapeHtml(config.bio_long)}</textarea>
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">মসজিদের ঠিকানা</label>
          <input type="text" name="mosque_address" value="${escapeHtml(config.mosque_address)}" data-live-bind=".live-mosque-addr" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block font-semibold text-stone-700 mb-1">স্থায়ী ঠিকানা</label>
          <input type="text" name="permanent_address" value="${escapeHtml(config.permanent_address)}" data-live-bind=".live-permanent-addr" class="w-full border rounded px-3 py-2" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-semibold text-xs mb-1">ফোন ১</label>
            <input type="text" name="phone_primary" value="${escapeHtml(config.phone_primary)}" data-live-bind=".live-phone-primary" class="w-full border rounded px-2 py-1.5" />
          </div>
          <div>
            <label class="block font-semibold text-xs mb-1">ফোন ২</label>
            <input type="text" name="phone_secondary" value="${escapeHtml(config.phone_secondary)}" data-live-bind=".live-phone-secondary" class="w-full border rounded px-2 py-1.5" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-xs mb-1">WhatsApp নম্বর</label>
          <input type="text" name="whatsapp" value="${escapeHtml(config.whatsapp)}" class="w-full border rounded px-2 py-1.5" />
        </div>
        <div>
          <label class="block font-semibold text-xs mb-1">YouTube চ্যানেল URL</label>
          <input type="text" name="youtube_url" value="${escapeHtml(config.youtube_url)}" class="w-full border rounded px-2 py-1.5" />
        </div>
        <div>
          <label class="block font-semibold text-xs mb-1">Facebook পেজ URL</label>
          <input type="text" name="facebook_page_url" value="${escapeHtml(fbPageUrl)}" class="w-full border rounded px-2 py-1.5" />
        </div>
        <div>
          <label class="block font-semibold text-xs mb-1">Facebook প্রোফাইল URL</label>
          <input type="text" name="facebook_id_url" value="${escapeHtml(fbIdUrl)}" class="w-full border rounded px-2 py-1.5" />
        </div>
        <button type="submit" class="w-full bg-primary-theme text-white font-bold py-3 rounded-xl shadow hover:opacity-95">
          পাবলিশ করুন (Publish & Save)
        </button>
        <div class="flex gap-2">
          <button type="button" id="resetCustomizerBtn" class="flex-1 bg-stone-200 text-stone-800 font-semibold py-2 rounded-lg text-xs">বাতিল / রিসেট</button>
          <a href="/admin" class="flex-1 text-center bg-amber-100 text-amber-900 font-semibold py-2 rounded-lg text-xs">পূর্ণ অ্যাডমিন (/admin)</a>
        </div>
        <div id="customizerSaveMsg" class="text-xs text-center"></div>
      </form>
    </div>`
    : '';

  return `
  ${customizerDrawer}

  <!-- HERO SECTION: 40% Text / 30% Portrait / 30% Facebook Sidebar -->
  <section id="top" class="relative overflow-hidden bg-primary-theme text-white py-12 sm:py-16 border-b-4 border-amber-500">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-10 gap-6 lg:gap-7 items-start">
      <!-- 40% Left: Scholar Info & CTA -->
      <div class="lg:col-span-4 space-y-4">
        <div class="hero-animate inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/50 text-amber-200 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
          <i class="fa-solid fa-mosque text-amber-300"></i>
          <span class="live-hero-badge">${escapeHtml(config.hero_badge)}</span>${pen('hero_badge', 'হিরো ব্যাজ', 'text', '.live-hero-badge')}
        </div>

        <h1 class="hero-animate text-2xl sm:text-4xl font-bold text-amber-300 leading-snug live-site-title">
          ${escapeHtml(config.site_title)}${pen('site_title', 'সাইটের শিরোনাম', 'text', '.live-site-title')}
        </h1>

        <p class="hero-animate text-base sm:text-lg text-amber-100 font-medium live-subtitle">
          ${escapeHtml(config.subtitle)}${pen('subtitle', 'উপাধি / সাবটাইটেল', 'text', '.live-subtitle')}
        </p>

        <p class="hero-animate text-sm sm:text-base text-emerald-50/90 leading-relaxed live-bio-short">
          ${escapeHtml(config.bio_short)}${pen('bio_short', 'সংক্ষিপ্ত পরিচিতি', 'textarea', '.live-bio-short')}
        </p>

        <div class="hero-animate bg-black/25 border border-amber-400/30 rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
          <div><i class="fa-solid fa-location-dot text-amber-300 mr-1.5"></i><strong>খতিব:</strong> <span class="live-mosque-addr">${escapeHtml(config.mosque_address)}</span>${pen('mosque_address', 'মসজিদের ঠিকানা', 'text', '.live-mosque-addr')}</div>
          <div><i class="fa-solid fa-landmark text-amber-300 mr-1.5"></i><strong>সাংগঠনিক দায়িত্ব:</strong> জয়েন্ট সেক্রেটারী, বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ (চট্টগ্রাম মহানগরী)</div>
          <div><i class="fa-solid fa-tv text-amber-300 mr-1.5"></i><strong>মিডিয়া:</strong> এশিয়ান টিভি, বিজয় টিভি ও বিটিভি (BTV)-এর নিয়মিত ইসলামী আলোচক</div>
        </div>

        <div class="hero-animate flex flex-wrap gap-2.5 pt-1">
          <a href="#invite" class="bg-accent-theme text-white font-bold px-4 py-2.5 rounded-xl shadow-lg hover:opacity-95 text-sm inline-flex items-center gap-2">
            <i class="fa-solid fa-calendar-check"></i> মাহফিলের আমন্ত্রণ জানান
          </a>
          <a href="${escapeHtml(config.youtube_url)}" target="_blank" rel="noopener" class="bg-red-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg hover:bg-red-700 text-sm inline-flex items-center gap-2">
            <i class="fa-brands fa-youtube"></i> ইউটিউব বয়ান
          </a>
          <a href="https://wa.me/${waClean}" target="_blank" rel="noopener" class="bg-white text-primary-theme font-bold px-4 py-2.5 rounded-xl shadow hover:bg-amber-50 text-sm inline-flex items-center gap-2">
            <i class="fa-brands fa-whatsapp text-emerald-600 text-base"></i> ${escapeHtml(config.phone_primary)}
          </a>
        </div>
      </div>

      <!-- 30% Center: Prominent Scholar Portrait -->
      <div class="lg:col-span-3 flex justify-center">
        <div class="hero-animate relative w-full rounded-3xl p-3 bg-gradient-to-b from-amber-400 to-amber-700 shadow-2xl">
          ${isAdmin ? `<div class="absolute top-5 right-5 z-20">${pen('hero_image_url', 'প্রোফাইল ছবি', 'image', '.live-hero-img')}</div>` : ''}
          <img src="${escapeHtml(config.hero_image_url)}" alt="${escapeHtml(config.site_title)}" class="live-hero-img w-full h-80 sm:h-[420px] object-cover rounded-2xl bg-emerald-950" />
          <div class="mt-3 text-center text-stone-950 font-bold text-xs sm:text-sm bg-amber-100 py-2 px-3 rounded-xl">
            আকবরশাহ্, চট্টগ্রাম • <i class="fa-solid fa-phone mr-1"></i>${escapeHtml(config.phone_primary)}
          </div>
        </div>
      </div>

      <!-- 30% Right Sidebar: Facebook Profile (First Section) -->
      <aside class="lg:col-span-3 flex flex-col gap-4 w-full">
        <div class="bg-white/10 backdrop-blur border border-amber-300/30 rounded-2xl p-3 flex flex-col w-full">
          <div class="w-full flex items-center justify-between text-xs text-amber-200 mb-2 px-1">
            <span class="font-bold"><i class="fa-brands fa-facebook mr-1 text-sky-300"></i>Facebook প্রোফাইল${pen('facebook_id_url', 'Facebook প্রোফাইল URL', 'url', '')}</span>
            <a href="${escapeHtml(fbIdUrl)}" target="_blank" rel="noopener" class="bg-amber-400 text-stone-950 font-bold px-2.5 py-0.5 rounded hover:bg-amber-300 transition">ভিজিট করুন ↗</a>
          </div>
          <div class="fb-embed-container w-full overflow-hidden rounded-xl bg-white" data-fb-url="${escapeHtml(fbIdUrl)}" data-fb-custom-width="${config.fb_id_width || 0}" data-fb-height="${config.fb_id_height || 380}"></div>
        </div>
      </aside>
    </div>
  </section>

  <!-- ROLES & ORGANIZATIONAL RESPONSIBILITIES (70% Main / 30% Facebook Page Sidebar) -->
  <section id="roles" class="max-w-7xl mx-auto px-4 py-14">
    <div class="flex flex-col lg:flex-row gap-8 items-start">
      <div class="w-full lg:w-[70%]">
        <div class="mb-8">
          <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-solid fa-award"></i>দ্বীনি ও সাংগঠনিক খেদমত</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1 flex items-center gap-2.5"><i class="fa-solid fa-briefcase text-amber-600 text-2xl"></i><span>বর্তমান পদবি ও দায়িত্বসমূহ</span></h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${roles
            .map(
              (r) => `
            <div class="reveal-card bg-white rounded-2xl p-6 border border-amber-900/15 shadow-sm hover:shadow-md transition">
              <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-xl bg-emerald-50 text-primary-theme border border-emerald-200 flex items-center justify-center text-xl shrink-0">
                  <i class="${escapeHtml(r.icon && r.icon.startsWith('fa-') ? r.icon : 'fa-solid fa-mosque')}"></i>
                </div>
                <div>
                  <span class="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full mb-1">
                    <i class="fa-regular fa-calendar text-[11px]"></i>${escapeHtml(r.period)}
                  </span>
                  <h3 class="text-xl font-bold text-primary-theme">${escapeHtml(r.title)}</h3>
                  <p class="text-stone-700 mt-1 text-sm flex items-start gap-1.5"><i class="fa-solid fa-building-columns text-amber-700 mt-1 shrink-0"></i><span>${escapeHtml(r.organization)}</span></p>
                </div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- 30% Right Sidebar: Official Facebook Page (Second Section) -->
      <aside class="w-full lg:w-[30%] flex flex-col gap-4">
        <div class="bg-white rounded-2xl p-3.5 border border-amber-900/15 shadow-sm">
          <div class="w-full flex items-center justify-between text-xs text-primary-theme mb-2.5 px-1">
            <span class="font-bold text-sm"><i class="fa-brands fa-facebook mr-1.5 text-blue-600"></i>অফিসিয়াল Facebook পেজ${pen('facebook_page_url', 'Facebook পেজ URL', 'url', '')}</span>
            <a href="${escapeHtml(fbPageUrl)}" target="_blank" rel="noopener" class="bg-primary-theme text-white font-bold px-2.5 py-1 rounded-lg hover:opacity-90 transition">ফলো করুন ↗</a>
          </div>
          <div class="fb-embed-container w-full overflow-hidden rounded-xl bg-stone-50" data-fb-url="${escapeHtml(fbPageUrl)}" data-fb-custom-width="${config.fb_page_width || 0}" data-fb-height="${config.fb_page_height || 380}"></div>
        </div>
      </aside>
    </div>
  </section>

  <!-- ABOUT & EDUCATION -->
  <section id="about" class="bg-amber-50/70 border-y border-amber-900/10 py-14">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-7 space-y-4">
        <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-solid fa-book-open-reader"></i>সংক্ষিপ্ত জীবনী</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme flex items-center gap-2.5"><i class="fa-solid fa-user-tie text-amber-600"></i><span>মুফাচ্ছিরে ক্বোরআন ও দ্বীনি দাওয়াত</span></h2>
        <p class="text-stone-700 leading-relaxed text-base sm:text-lg">
          <span class="live-bio-long">${escapeHtml(config.bio_long)}</span>${pen('bio_long', 'বিস্তারিত জীবনী', 'textarea', '.live-bio-long')}
        </p>
        <div class="bg-white rounded-xl p-4 border border-amber-900/10 text-sm text-stone-700 space-y-1.5">
          <div><i class="fa-solid fa-location-dot text-amber-700 mr-1.5"></i><strong>স্থায়ী ঠিকানা:</strong> <span class="live-permanent-addr">${escapeHtml(config.permanent_address)}</span>${pen('permanent_address', 'স্থায়ী ঠিকানা', 'text', '.live-permanent-addr')}</div>
          <div><i class="fa-solid fa-place-of-worship text-amber-700 mr-1.5"></i><strong>বর্তমান কর্মস্থল:</strong> <span class="live-mosque-addr">${escapeHtml(config.mosque_address)}</span>${pen('mosque_address', 'বর্তমান কর্মস্থল', 'text', '.live-mosque-addr')}</div>
        </div>
      </div>

      <div class="lg:col-span-5 space-y-4">
        <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-solid fa-user-graduate"></i>শিক্ষাগত যোগ্যতা</span>
        <h2 class="text-2xl font-bold text-primary-theme flex items-center gap-2"><i class="fa-solid fa-graduation-cap text-amber-600"></i><span>দ্বীনি ও উচ্চতর শিক্ষা</span></h2>
        <div class="space-y-4">
          ${education
            .map(
              (edu) => `
            <div class="reveal-card bg-white p-5 rounded-2xl border-l-4 border-amber-500 shadow-sm">
              <div class="text-xs font-bold text-amber-700 inline-flex items-center gap-1.5"><i class="fa-regular fa-calendar-check"></i>${escapeHtml(edu.year_note)}</div>
              <h3 class="text-lg font-bold text-primary-theme mt-0.5 flex items-center gap-2"><i class="fa-solid fa-graduation-cap text-amber-600 text-base"></i><span>${escapeHtml(edu.degree_or_title)}</span></h3>
              <p class="text-stone-600 text-sm mt-1 flex items-center gap-1.5"><i class="fa-solid fa-building-columns text-stone-400"></i><span>${escapeHtml(edu.institution)}</span></p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  </section>

  <!-- ARTICLE-TYPE BLOG SYSTEM -->
  <section id="articles" class="max-w-7xl mx-auto px-4 py-14">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-solid fa-feather-pointed"></i>জ্ঞানচর্চা ও লেখনী</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1 flex items-center gap-2.5"><i class="fa-solid fa-mosque text-amber-600"></i><span>ইসলামী ইতিহাস, সীরাত ও তাফসীর প্রবন্ধ</span></h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <button data-cat-filter="all" class="active-cat-btn px-4 py-2 rounded-full text-sm font-semibold border border-primary-theme text-primary-theme transition">সকল প্রবন্ধ</button>
        ${categories
          .map(
            (cat) => `
          <button data-cat-filter="${escapeHtml(cat.slug)}" class="px-4 py-2 rounded-full text-sm font-semibold border border-primary-theme text-primary-theme hover:bg-emerald-50 transition">
            ${escapeHtml(cat.name_bn)}
          </button>`
          )
          .join('')}
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      ${articles
        .map(
          (a) => `
        <article data-article-cat="${escapeHtml(a.category_slug || '')}" class="reveal-card bg-white rounded-2xl overflow-hidden border border-amber-900/15 shadow-sm hover:shadow-lg transition flex flex-col">
          <img src="${escapeHtml(a.cover_image)}" alt="${escapeHtml(a.title)}" loading="lazy" class="w-full h-48 object-cover" />
          <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between text-xs text-amber-800 font-semibold mb-2">
                <span class="bg-amber-100 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"><i class="fa-solid fa-folder-open text-[11px]"></i>${escapeHtml(a.category_name || 'প্রবন্ধ')}</span>
                <span class="inline-flex items-center gap-1"><i class="fa-regular fa-clock"></i>${escapeHtml(a.published_at)}</span>
              </div>
              <h3 class="text-xl font-bold text-primary-theme leading-snug">
                <a href="/article/${escapeHtml(a.slug)}" class="hover:underline">${escapeHtml(a.title)}</a>
              </h3>
              <p class="text-stone-600 text-sm mt-2 line-clamp-3">${escapeHtml(a.excerpt)}</p>
            </div>
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
              <button
                data-read-article
                data-title="${escapeHtml(a.title)}"
                data-cat="${escapeHtml(a.category_name || '')}"
                data-date="${escapeHtml(a.published_at)}"
                data-img="${escapeHtml(a.cover_image)}"
                data-content="${escapeHtml(a.content)}"
                class="text-primary-theme font-bold text-sm hover:underline inline-flex items-center gap-1.5">
                <i class="fa-solid fa-book-open"></i> দ্রুত পড়ুন →
              </button>
              <a href="/article/${escapeHtml(a.slug)}" class="text-xs font-semibold text-amber-700 hover:underline">
                সম্পূর্ণ পেজ ↗
              </a>
            </div>
          </div>
        </article>`
        )
        .join('')}
    </div>
  </section>

  <!-- RECENT MAHFIL GALLERY: 2-Row x 4-Column Carousel Slider -->
  <section id="gallery" class="bg-emerald-950 text-white py-14">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span class="inline-flex items-center gap-1.5 text-amber-300 font-bold text-sm"><i class="fa-solid fa-camera-retro"></i>মাহফিল ও দ্বীনি অনুষ্ঠানের স্থিরচিত্র</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-white mt-1 flex items-center gap-2.5"><i class="fa-solid fa-images text-amber-400"></i><span>সম্প্রতি মাহফিল ও আলোচনা</span></h2>
        </div>
        ${
          gallerySlides.length > 1
            ? `<div class="flex items-center gap-2">
                <button id="galleryPrevBtn" type="button" aria-label="পূর্ববর্তী স্লাইড" class="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center transition">
                  <i class="fa-solid fa-chevron-left"></i>
                </button>
                <button id="galleryNextBtn" type="button" aria-label="পরবর্তী স্লাইড" class="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center transition">
                  <i class="fa-solid fa-chevron-right"></i>
                </button>
              </div>`
            : ''
        }
      </div>

      <div id="galleryCarousel" class="relative overflow-hidden">
        <div id="galleryTrack" class="flex transition-transform duration-500 ease-out">
          ${gallerySlides
            .map(
              (slide) => `
            <div class="w-full shrink-0 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
              ${slide
                .map(
                  (item) => `
                <button
                  type="button"
                  data-gallery-item
                  data-title="${escapeHtml(item.title)}"
                  data-location="${escapeHtml(item.location)}"
                  data-date="${escapeHtml(item.event_date)}"
                  data-img="${escapeHtml(item.image_url)}"
                  class="group relative rounded-2xl overflow-hidden bg-white/10 border border-amber-400/20 text-left shadow-lg focus:outline-none">
                  <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.title)}" loading="lazy" class="w-full h-44 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div class="p-3 bg-gradient-to-t from-black/90 via-black/70 to-transparent">
                    <div class="text-xs text-amber-300 font-semibold inline-flex items-center gap-1"><i class="fa-regular fa-calendar"></i>${escapeHtml(item.event_date)}</div>
                    <h3 class="text-sm font-bold text-white line-clamp-1 mt-0.5">${escapeHtml(item.title)}</h3>
                    <p class="text-xs text-emerald-100/80 line-clamp-1 flex items-center gap-1"><i class="fa-solid fa-location-dot text-amber-400"></i><span>${escapeHtml(item.location)}</span></p>
                  </div>
                </button>`
                )
                .join('')}
            </div>`
            )
            .join('')}
        </div>
      </div>

      ${
        gallerySlides.length > 1
          ? `<div id="galleryDots" class="flex justify-center gap-2 mt-6">
              ${gallerySlides
                .map(
                  (_, idx) =>
                    `<button type="button" data-gallery-dot="${idx}" aria-label="স্লাইড ${idx + 1}" class="w-2.5 h-2.5 rounded-full transition ${idx === 0 ? 'bg-amber-400 w-6' : 'bg-white/30'}"></button>`
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  </section>

  <!-- VIDEO SECTION: Interactive Islamic TV Frame Player -->
  <section id="videos" class="max-w-7xl mx-auto px-4 py-14">
    <div class="text-center mb-8">
      <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-brands fa-youtube text-red-600"></i>মিডিয়া ও বয়ান সংগ্রহ</span>
      <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1 inline-flex items-center gap-2.5"><i class="fa-solid fa-tv text-amber-600"></i><span>ওয়াজ ও টিভি আলোচনা</span></h2>
    </div>

    <!-- Realistic Islamic TV Frame Player -->
    <div class="max-w-4xl mx-auto mb-10">
      <div class="bg-stone-900 rounded-3xl p-3 sm:p-5 shadow-2xl border-4 border-amber-600/70 relative">
        <!-- TV Top Channel & LED Bar -->
        <div class="flex items-center justify-between px-2 pb-3 text-xs sm:text-sm text-amber-200">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span id="tvChannelLabel" class="font-bold">${escapeHtml(firstVideo ? firstVideo.category_label : 'ইসলামী টিভি')}</span>
          </div>
          <div id="tvNowPlayingTitle" class="font-semibold text-white truncate max-w-[65%]">
            ${escapeHtml(firstVideo ? firstVideo.title : 'বয়ান নির্বাচন করুন')}
          </div>
        </div>

        <!-- 16:9 TV Screen (Lazy-loaded on click; no heavy iframe on initial load) -->
        <div id="tvScreen" class="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-amber-500/30">
          ${
            firstVideo
              ? `<button id="tvInitialPlayBtn" type="button" data-yt-id="${escapeHtml(firstVideo.youtube_id)}" class="w-full h-full relative group cursor-pointer">
                  <img src="https://i.ytimg.com/vi/${escapeHtml(firstVideo.youtube_id)}/hqdefault.jpg" alt="${escapeHtml(firstVideo.title)}" class="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition" />
                  <div class="absolute inset-0 flex flex-col items-center justify-center bg-black/35 group-hover:bg-black/20 transition">
                    <span class="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center text-2xl shadow-xl group-hover:scale-110 transition-transform">
                      <i class="fa-solid fa-play ml-1"></i>
                    </span>
                    <span class="mt-3 text-xs sm:text-sm font-bold text-white bg-black/60 px-3 py-1 rounded-full">টিভি প্লেয়ারে চালু করুন</span>
                  </div>
                </button>`
              : '<div class="w-full h-full flex items-center justify-center text-stone-400">কোনো ভিডিও পাওয়া যায়নি</div>'
          }
        </div>

        <!-- TV Bottom Bezel Brand -->
        <div class="flex items-center justify-between pt-3 px-2 text-xs text-stone-400">
          <span>☪ ইসলামী মিডিয়া প্লেয়ার</span>
          <span>নিচের তালিকা থেকে যেকোনো বয়ান নির্বাচন করুন</span>
        </div>
      </div>
    </div>

    <!-- Clickable Playlist Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${videos
        .map(
          (v, idx) => `
        <button
          type="button"
          data-tv-video
          data-yt-id="${escapeHtml(v.youtube_id)}"
          data-title="${escapeHtml(v.title)}"
          data-cat="${escapeHtml(v.category_label)}"
          class="text-left bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border ${idx === 0 ? 'border-amber-500 ring-2 ring-amber-400/50' : 'border-amber-900/15'} transition group">
          <div class="relative aspect-video bg-stone-900 overflow-hidden">
            <img src="https://i.ytimg.com/vi/${escapeHtml(v.youtube_id)}/hqdefault.jpg" alt="${escapeHtml(v.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
              <span class="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg">
                <i class="fa-solid fa-play ml-0.5 text-sm"></i>
              </span>
            </div>
          </div>
          <div class="p-4">
            <span class="text-xs font-bold text-amber-700">${escapeHtml(v.category_label)}</span>
            <h3 class="font-bold text-primary-theme mt-1 line-clamp-2">${escapeHtml(v.title)}</h3>
          </div>
        </button>`
        )
        .join('')}
    </div>

    <div class="mt-10 text-center">
      <a href="${escapeHtml(config.youtube_url)}" target="_blank" rel="noopener" class="inline-flex items-center gap-2.5 bg-red-600 hover:bg-red-700 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg transition transform hover:-translate-y-0.5">
        <i class="fa-brands fa-youtube text-xl"></i>
        <span>আরও ভিডিও দেখুন (View More on YouTube)</span>
        <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
      </a>
    </div>
  </section>

  <!-- ONLINE MAHFIL INVITATION -> DIRECT WHATSAPP SUBMISSION -->
  <section id="invite" class="bg-amber-50/70 border-t border-amber-900/10 py-14">
    <div class="max-w-3xl mx-auto px-4">
      <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-amber-900/15">
        <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm"><i class="fa-solid fa-calendar-check"></i>মাহফিল ও প্রোগ্রাম বুকিং</span>
        <h2 class="text-2xl font-bold text-primary-theme mt-1 mb-2 flex items-center gap-2"><i class="fa-brands fa-whatsapp text-emerald-600"></i><span>অনলাইনে মাহফিলের আমন্ত্রণ জানান</span></h2>
        <p class="text-sm text-stone-600 mb-6">আপনার এলাকার তাফসীরুল কুরআন মাহফিল বা ইসলামী সম্মেলনের জন্য নিচের ফর্মটি পূরণ করে সরাসরি WhatsApp-এ আমন্ত্রণ পাঠান।</p>

        <form id="invitationForm" data-wa-number="${escapeHtml(waClean)}" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1"><i class="fa-solid fa-user text-amber-700 mr-1"></i>আয়োজকের নাম / কমিটি *</label>
              <input type="text" name="organizer_name" required placeholder="আয়োজকের নাম / কমিটি *" class="w-full border rounded-xl px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1"><i class="fa-solid fa-phone text-amber-700 mr-1"></i>মোবাইল নম্বর *</label>
              <input type="tel" name="phone" required placeholder="মোবাইল নম্বর *" class="w-full border rounded-xl px-4 py-2.5 text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1"><i class="fa-solid fa-calendar-days text-amber-700 mr-1"></i>প্রস্তাবিত তারিখ *</label>
              <input type="date" name="proposed_date" required class="w-full border rounded-xl px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1"><i class="fa-solid fa-list-check text-amber-700 mr-1"></i>অনুষ্ঠানের ধরন *</label>
              <select name="event_type" required class="w-full border rounded-xl px-4 py-2.5 text-sm bg-white">
                <option value="তাফসীরুল কুরআন মাহফিল">তাফসীরুল কুরআন মাহফিল</option>
                <option value="সীরাতুন্নবী (সা.) মাহফিল">সীরাতুন্নবী (সা.) মাহফিল</option>
                <option value="ইসলামী সম্মেলন / সেমিনার">ইসলামী সম্মেলন / সেমিনার</option>
                <option value="জুমার খুতবা / বিশেষ বয়ান">জুমার খুতবা / বিশেষ বয়ান</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-700 mb-1"><i class="fa-solid fa-map-location-dot text-amber-700 mr-1"></i>মাহফিলের পূর্ণ ঠিকানা *</label>
            <input type="text" name="venue" required placeholder="মাহফিলের পূর্ণ ঠিকানা (মসজিদ/মাঠ, থানা, জেলা) *" class="w-full border rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <textarea name="notes" rows="3" placeholder="অতিরিক্ত তথ্য (প্রধান অতিথি বা সময়সূচি)..." class="w-full border rounded-xl px-4 py-2.5 text-sm"></textarea>
          <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition inline-flex items-center justify-center gap-2">
            <i class="fa-brands fa-whatsapp text-lg"></i> WhatsApp-এ আমন্ত্রণ পাঠান
          </button>
          <div id="inviteStatus"></div>
        </form>
      </div>
    </div>
  </section>

  <!-- ARTICLE READER MODAL -->
  <div id="articleModal" class="fixed inset-0 bg-black/70 z-50 hidden items-center justify-center p-4">
    <div class="bg-white max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
      <img id="modalImg" src="" alt="" class="w-full h-56 object-cover" />
      <div class="p-6 overflow-y-auto space-y-3">
        <div class="flex items-center justify-between text-xs text-amber-800 font-bold">
          <span id="modalCat" class="bg-amber-100 px-3 py-1 rounded-full"></span>
          <span id="modalDate"></span>
        </div>
        <h3 id="modalTitle" class="text-2xl font-bold text-primary-theme"></h3>
        <p id="modalBody" class="text-stone-700 leading-relaxed whitespace-pre-line"></p>
      </div>
      <div class="p-4 border-t bg-stone-50 text-right">
        <button id="closeArticleModal" class="bg-primary-theme text-white px-5 py-2 rounded-xl font-bold text-sm">বন্ধ করুন</button>
      </div>
    </div>
  </div>

  <!-- GALLERY LIGHTBOX MODAL -->
  <div id="galleryLightbox" class="fixed inset-0 bg-black/85 z-50 hidden items-center justify-center p-4">
    <div class="bg-white max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl">
      <img id="lightboxImg" src="" alt="" class="w-full max-h-[65vh] object-cover bg-stone-900" />
      <div class="p-5 flex items-center justify-between gap-4">
        <div>
          <div id="lightboxDate" class="text-xs font-bold text-amber-700"></div>
          <h3 id="lightboxTitle" class="text-lg font-bold text-primary-theme"></h3>
          <p id="lightboxLocation" class="text-sm text-stone-600"></p>
        </div>
        <button id="closeLightboxBtn" type="button" class="bg-primary-theme text-white px-4 py-2 rounded-xl font-bold text-sm shrink-0">বন্ধ করুন</button>
      </div>
    </div>
  </div>
  `;
}
