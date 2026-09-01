import {
  ArticleItem,
  CategoryItem,
  EducationItem,
  MahfilSchedule,
  RoleItem,
  ScholarReview,
  SiteConfig,
  VideoItem,
} from '../types';
import { escapeHtml } from './layout';

export function renderHomePage(data: {
  config: SiteConfig;
  roles: RoleItem[];
  education: EducationItem[];
  categories: CategoryItem[];
  articles: ArticleItem[];
  schedules: MahfilSchedule[];
  videos: VideoItem[];
  reviews: ScholarReview[];
  isAdmin: boolean;
}): string {
  const { config, roles, education, categories, articles, schedules, videos, reviews, isAdmin } = data;
  const waClean = config.whatsapp.replace(/[^0-9]/g, '');

  return `
  <!-- WordPress-Style Live Customizer Drawer (Visible when logged in as Admin) -->
  ${
    isAdmin
      ? `<aside id="liveCustomizerDrawer" class="fixed inset-y-0 left-0 z-50 w-80 sm:w-96 bg-white shadow-2xl border-r border-stone-300 transform -translate-x-full transition-transform duration-300 flex flex-col">
          <div class="bg-primary-theme text-white px-4 py-3 flex items-center justify-between">
            <div>
              <div class="font-bold text-base">লাইভ থিম কাস্টমাইজার</div>
              <div class="text-xs text-amber-200">পরিবর্তন করে সরাসরি প্রিভিউ দেখুন</div>
            </div>
            <button id="closeLiveCustomizer" class="text-white text-xl font-bold px-2">&times;</button>
          </div>
          <form id="liveCustomizerForm" class="p-4 overflow-y-auto flex-1 space-y-4 text-sm">
            <div>
              <label class="block font-semibold text-stone-700 mb-1">পোর্টফোলিও শিরোনাম (নাম)</label>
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
              <label class="block font-semibold text-stone-700 mb-1">মসজিদের ঠিকানা</label>
              <input type="text" name="mosque_address" value="${escapeHtml(config.mosque_address)}" data-live-bind=".live-mosque-addr" class="w-full border rounded px-3 py-2" />
            </div>
            <button type="submit" class="w-full bg-primary-theme text-white font-bold py-2.5 rounded-lg shadow hover:opacity-95">
              পাবলিশ করুন (Save to D1)
            </button>
            <div id="customizerSaveMsg"></div>
          </form>
        </aside>`
      : ''
  }

  <!-- HERO SECTION -->
  <section class="relative overflow-hidden bg-primary-theme text-white py-14 sm:py-20 border-b-4 border-amber-500">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div class="lg:col-span-7 space-y-5">
        <div class="hero-animate inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/50 text-amber-200 px-4 py-1.5 rounded-full text-sm font-semibold">
          <span>🕌</span>
          <span class="live-hero-badge">${escapeHtml(config.hero_badge)}</span>
        </div>

        <h1 class="hero-animate text-3xl sm:text-5xl font-bold text-amber-300 leading-snug live-site-title">
          ${escapeHtml(config.site_title)}
        </h1>

        <p class="hero-animate text-lg sm:text-xl text-amber-100 font-medium live-subtitle">
          ${escapeHtml(config.subtitle)}
        </p>

        <p class="hero-animate text-base text-emerald-50/90 leading-relaxed live-bio-short">
          ${escapeHtml(config.bio_short)}
        </p>

        <div class="hero-animate bg-black/25 border border-amber-400/30 rounded-xl p-4 space-y-1.5 text-sm sm:text-base">
          <div>📍 <strong>খতিব:</strong> <span class="live-mosque-addr">${escapeHtml(config.mosque_address)}</span></div>
          <div>🏛️ <strong>সাংগঠনিক দায়িত্ব:</strong> জয়েন্ট সেক্রেটারী, বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ (চট্টগ্রাম মহানগরী)</div>
          <div>📺 <strong>মিডিয়া:</strong> এশিয়ান টিভি, বিজয় টিভি ও বিটিভি (BTV)-এর নিয়মিত ইসলামী আলোচক</div>
        </div>

        <div class="hero-animate flex flex-wrap gap-3 pt-2">
          <a href="#invite" class="bg-accent-theme text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:opacity-95">
            📅 মাহফিলের আমন্ত্রণ জানান
          </a>
          <a href="${escapeHtml(config.youtube_url)}" target="_blank" class="bg-red-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-red-700">
            ▶ ইউটিউব বয়ান শুনুন
          </a>
          <a href="https://wa.me/${waClean}" target="_blank" class="bg-white text-primary-theme font-bold px-5 py-3 rounded-xl shadow hover:bg-amber-50">
            💬 WhatsApp: ${escapeHtml(config.phone_primary)}
          </a>
        </div>
      </div>

      <div class="lg:col-span-5 flex justify-center">
        <div class="hero-animate relative w-72 sm:w-80 rounded-3xl p-3 bg-gradient-to-b from-amber-400 to-amber-700 shadow-2xl">
          <img src="${escapeHtml(config.hero_image_url)}" alt="${escapeHtml(config.site_title)}" class="live-hero-img w-full h-80 sm:h-96 object-cover rounded-2xl bg-emerald-950" />
          <div class="mt-3 text-center text-stone-950 font-bold text-sm bg-amber-100 py-2 px-3 rounded-xl">
            আকবরশাহ্, চট্টগ্রাম • যোগাযোগ: ${escapeHtml(config.phone_primary)}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ROLES & ORGANIZATIONAL RESPONSIBILITIES -->
  <section id="roles" class="max-w-7xl mx-auto px-4 py-14">
    <div class="text-center max-w-3xl mx-auto mb-10">
      <span class="text-amber-700 font-bold text-sm">দ্বীনি ও সাংগঠনিক খেদমত</span>
      <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1">বর্তমান পদবি ও দায়িত্বসমূহ</h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      ${roles
        .map(
          (r) => `
        <div class="reveal-card bg-white rounded-2xl p-6 border border-amber-900/15 shadow-sm hover:shadow-md transition">
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-50 text-primary-theme border border-emerald-200 flex items-center justify-center text-2xl shrink-0">
              ☪
            </div>
            <div>
              <span class="inline-block text-xs font-semibold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full mb-1">
                ${escapeHtml(r.period)}
              </span>
              <h3 class="text-xl font-bold text-primary-theme">${escapeHtml(r.title)}</h3>
              <p class="text-stone-700 mt-1">${escapeHtml(r.organization)}</p>
            </div>
          </div>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- BIOGRAPHY & EDUCATION -->
  <section id="about" class="bg-white/90 border-y border-amber-900/10 py-14">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div class="lg:col-span-7 space-y-4">
        <span class="text-amber-700 font-bold text-sm">জীবনবৃত্তান্ত</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme">সংক্ষিপ্ত জীবনী ও দাওয়াতি কার্যক্রম</h2>
        <p class="text-stone-700 leading-relaxed">${escapeHtml(config.bio_long)}</p>
        <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-stone-800">
          <strong>স্থায়ী ঠিকানা:</strong> ${escapeHtml(config.permanent_address)}
        </div>
      </div>

      <div class="lg:col-span-5 space-y-4">
        <span class="text-amber-700 font-bold text-sm">শিক্ষাগত যোগ্যতা</span>
        <h2 class="text-2xl font-bold text-primary-theme">দ্বীনি ও উচ্চতর শিক্ষা</h2>
        <div class="space-y-4">
          ${education
            .map(
              (edu) => `
            <div class="reveal-card p-5 rounded-2xl bg-stone-50 border border-stone-200">
              <div class="text-xs font-bold text-amber-800">${escapeHtml(edu.year_note)}</div>
              <h3 class="text-lg font-bold text-primary-theme mt-1">${escapeHtml(edu.degree_or_title)}</h3>
              <p class="text-stone-700 text-sm mt-0.5">${escapeHtml(edu.institution)}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  </section>

  <!-- ISLAMIC HISTORY & CATEGORY-WISE ARTICLES -->
  <section id="articles" class="max-w-7xl mx-auto px-4 py-14">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        <span class="text-amber-700 font-bold text-sm">জ্ঞানচর্চা ও লেখনী</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1">ইসলামী ইতিহাস, সীরাত ও তাফসীর প্রবন্ধ</h2>
      </div>
      <!-- Category Filter Tabs -->
      <div class="flex flex-wrap gap-2">
        <button data-cat-filter="all" class="active-cat-btn px-4 py-2 rounded-full text-sm font-semibold border border-emerald-900/20 bg-white text-stone-700">
          সকল প্রবন্ধ
        </button>
        ${categories
          .map(
            (cat) => `
          <button data-cat-filter="${escapeHtml(cat.slug)}" class="px-4 py-2 rounded-full text-sm font-semibold border border-emerald-900/20 bg-white text-stone-700 hover:bg-emerald-50">
            ${escapeHtml(cat.name_bn)}
          </button>`
          )
          .join('')}
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
      ${articles
        .map(
          (art) => `
        <article data-article-cat="${escapeHtml(art.category_slug)}" class="reveal-card bg-white rounded-2xl overflow-hidden border border-amber-900/15 shadow-sm flex flex-col">
          <img src="${escapeHtml(art.cover_image)}" alt="${escapeHtml(art.title)}" class="w-full h-52 object-cover" loading="lazy" />
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between text-xs mb-2">
                <span class="bg-emerald-100 text-primary-theme font-bold px-3 py-1 rounded-full">${escapeHtml(art.category_name)}</span>
                <span class="text-stone-500">${escapeHtml(art.published_at)}</span>
              </div>
              <h3 class="text-xl font-bold text-stone-900 mb-2">${escapeHtml(art.title)}</h3>
              <p class="text-stone-600 text-sm leading-relaxed">${escapeHtml(art.excerpt)}</p>
            </div>
            <div class="pt-4 mt-4 border-t border-stone-100">
              <button
                data-read-article
                data-title="${escapeHtml(art.title)}"
                data-cat="${escapeHtml(art.category_name)}"
                data-date="${escapeHtml(art.published_at)}"
                data-content="${escapeHtml(art.content)}"
                data-img="${escapeHtml(art.cover_image)}"
                class="text-primary-theme font-bold text-sm hover:underline">
                সম্পূর্ণ প্রবন্ধ পড়ুন →
              </button>
            </div>
          </div>
        </article>`
        )
        .join('')}
    </div>
  </section>

  <!-- ONLINE PROGRAM SCHEDULE (MAHFIL TIMETABLE) -->
  <section id="schedule" class="bg-primary-theme text-white py-14">
    <div class="max-w-7xl mx-auto px-4">
      <div class="text-center max-w-3xl mx-auto mb-10">
        <span class="text-amber-300 font-bold text-sm">অনলাইন মাহফিল ক্যালেন্ডার</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-white mt-1">আসন্ন ওয়াজ ও তাফসীর মাহফিলের সময়সূচি</h2>
      </div>

      <div class="overflow-x-auto bg-white text-stone-800 rounded-2xl shadow-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-amber-100 text-stone-900 border-b border-amber-300 text-sm">
              <th class="py-3.5 px-4">তারিখ ও সময়</th>
              <th class="py-3.5 px-4">মাহফিলের বিষয়</th>
              <th class="py-3.5 px-4">স্থান ও জেলা</th>
              <th class="py-3.5 px-4">আয়োজক</th>
              <th class="py-3.5 px-4">অবস্থা</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 text-sm sm:text-base">
            ${schedules
              .map(
                (s) => `
              <tr class="hover:bg-amber-50/60">
                <td class="py-4 px-4 font-bold text-primary-theme">
                  <div>${escapeHtml(s.event_date)}</div>
                  <div class="text-xs text-stone-500 font-normal">${escapeHtml(s.event_time)}</div>
                </td>
                <td class="py-4 px-4 font-semibold">${escapeHtml(s.title)}</td>
                <td class="py-4 px-4">${escapeHtml(s.location)} (${escapeHtml(s.district)})</td>
                <td class="py-4 px-4 text-stone-600">${escapeHtml(s.organizer)}</td>
                <td class="py-4 px-4">
                  <span class="px-3 py-1 rounded-full text-xs font-bold ${
                    s.status === 'নিশ্চিত' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }">${escapeHtml(s.status)}</span>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- MEDIA & YOUTUBE BAYAN GALLERY -->
  <section class="max-w-7xl mx-auto px-4 py-14">
    <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
      <div>
        <span class="text-amber-700 font-bold text-sm">অডিও-ভিজ্যুয়াল আর্কাইভ</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1">নির্বাচিত ওয়াজ ও টিভি আলোচনা</h2>
      </div>
      <a href="${escapeHtml(config.youtube_url)}" target="_blank" class="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold">
        সব ভিডিও দেখুন (YouTube)
      </a>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      ${videos
        .map(
          (v) => `
        <div class="reveal-card bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
          <div class="aspect-video bg-black">
            <iframe class="w-full h-full" src="https://www.youtube.com/embed/${escapeHtml(v.youtube_id)}" title="${escapeHtml(v.title)}" loading="lazy" allowfullscreen></iframe>
          </div>
          <div class="p-4">
            <span class="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded">${escapeHtml(v.category_label)}</span>
            <h3 class="font-bold text-stone-900 mt-2 text-base">${escapeHtml(v.title)}</h3>
          </div>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- OTHER SCHOLAR PROFILE REVIEWS & PUBLIC SUBMISSION -->
  <section id="reviews" class="bg-amber-50/80 border-y border-amber-900/10 py-14">
    <div class="max-w-7xl mx-auto px-4">
      <div class="text-center max-w-3xl mx-auto mb-10">
        <span class="text-amber-700 font-bold text-sm">ওলামায়ে কেরামের মূল্যায়ন</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary-theme mt-1">দেশবরেণ্য আলেম ও চিন্তাবিদদের অভিমত</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        ${reviews
          .map(
            (rev) => `
          <div class="reveal-card bg-white p-6 rounded-2xl border border-amber-200 shadow-sm flex flex-col justify-between">
            <p class="text-stone-700 italic leading-relaxed mb-4">“${escapeHtml(rev.review_text)}”</p>
            <div class="border-t border-stone-100 pt-3">
              <div class="font-bold text-primary-theme">${escapeHtml(rev.reviewer_name)}</div>
              <div class="text-xs text-stone-600">${escapeHtml(rev.reviewer_designation)}</div>
              <div class="text-xs text-amber-800 font-semibold">${escapeHtml(rev.institution)}</div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <!-- Online Mahfil Invitation & Scholar Review Forms -->
      <div id="invite" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Mahfil Invitation Form -->
        <div class="bg-white p-6 sm:p-8 rounded-2xl border border-emerald-900/15 shadow-sm">
          <h3 class="text-xl font-bold text-primary-theme mb-1">📅 অনলাইনে মাহফিলের আমন্ত্রণ জানান</h3>
          <p class="text-sm text-stone-600 mb-5">তাফসীর মাহফিল, সীরাত সম্মেলন বা ইসলামী সেমিনারের তারিখের জন্য আবেদন করুন।</p>
          <form id="invitationForm" class="space-y-3 text-sm">
            <input type="text" name="organizer_name" required placeholder="আয়োজক / কমিটির নাম *" class="w-full border rounded-lg px-3.5 py-2.5" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" name="phone" required placeholder="মোবাইল নম্বর *" class="w-full border rounded-lg px-3.5 py-2.5" />
              <input type="date" name="proposed_date" required class="w-full border rounded-lg px-3.5 py-2.5" />
            </div>
            <input type="text" name="venue" required placeholder="মাহফিলের স্থান ও থানা/জেলা *" class="w-full border rounded-lg px-3.5 py-2.5" />
            <select name="event_type" class="w-full border rounded-lg px-3.5 py-2.5">
              <option value="তাফসীরুল কুরআন মাহফিল">তাফসীরুল কুরআন মাহফিল</option>
              <option value="সীরাতুন্নবী (সা.) সম্মেলন">সীরাতুন্নবী (সা.) সম্মেলন</option>
              <option value="ইসলামী সেমিনার / খুতবা">ইসলামী সেমিনার / বিশেষ আলোচনা</option>
            </select>
            <textarea name="notes" rows="2" placeholder="অতিরিক্ত তথ্য (যদি থাকে)" class="w-full border rounded-lg px-3.5 py-2.5"></textarea>
            <button type="submit" class="w-full bg-primary-theme text-white font-bold py-3 rounded-xl hover:opacity-95">
              আমন্ত্রণপত্র পাঠান
            </button>
            <div id="inviteStatus"></div>
          </form>
        </div>

        <!-- Scholar Review Submission Form -->
        <div class="bg-white p-6 sm:p-8 rounded-2xl border border-amber-900/15 shadow-sm">
          <h3 class="text-xl font-bold text-primary-theme mb-1">✍️ আলেম ও সুধীজনের অভিমত যুক্ত করুন</h3>
          <p class="text-sm text-stone-600 mb-5">আপনি একজন আলেম, শিক্ষক বা আয়োজক হলে প্রোফাইল সম্পর্কে আপনার মূল্যায়ন লিখুন।</p>
          <form id="scholarReviewForm" class="space-y-3 text-sm">
            <input type="text" name="reviewer_name" required placeholder="আপনার নাম (যেমন: মাওলানা ...) *" class="w-full border rounded-lg px-3.5 py-2.5" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" name="reviewer_designation" required placeholder="পদবি (খতিব / মুহাদ্দিস / অধ্যক্ষ) *" class="w-full border rounded-lg px-3.5 py-2.5" />
              <input type="text" name="institution" required placeholder="মাদরাসা / প্রতিষ্ঠানের নাম *" class="w-full border rounded-lg px-3.5 py-2.5" />
            </div>
            <textarea name="review_text" rows="4" required placeholder="আপনার মূল্যবান অভিমত লিখুন *" class="w-full border rounded-lg px-3.5 py-2.5"></textarea>
            <button type="submit" class="w-full bg-accent-theme text-white font-bold py-3 rounded-xl hover:opacity-95">
              অভিমত জমা দিন
            </button>
            <div id="reviewStatus"></div>
          </form>
        </div>
      </div>
    </div>
  </section>

  <!-- ARTICLE READER MODAL -->
  <div id="articleModal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4">
    <div class="bg-white max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
      <div class="relative">
        <img id="modalImg" src="" alt="" class="w-full h-56 object-cover" />
        <button id="closeArticleModal" class="absolute top-3 right-3 bg-black/70 text-white w-9 h-9 rounded-full text-xl font-bold">&times;</button>
      </div>
      <div class="p-6 overflow-y-auto space-y-3">
        <div class="flex items-center gap-3 text-xs">
          <span id="modalCat" class="bg-emerald-100 text-primary-theme font-bold px-3 py-1 rounded-full"></span>
          <span id="modalDate" class="text-stone-500"></span>
        </div>
        <h3 id="modalTitle" class="text-2xl font-bold text-primary-theme"></h3>
        <p id="modalBody" class="text-stone-700 leading-relaxed whitespace-pre-line"></p>
      </div>
    </div>
  </div>
  `;
}
