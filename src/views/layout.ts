import { SiteConfig } from '../types';

export function renderLayout(config: SiteConfig, content: string, isAdmin = false): string {
  return `<!DOCTYPE html>
<html lang="bn" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(config.site_title)} — ${escapeHtml(config.subtitle)}</title>
  <meta name="description" content="${escapeHtml(config.bio_short)}" />
  <link rel="icon" type="image/svg+xml" href="${escapeHtml(config.site_icon_url || '/assets/site-icon.svg')}" />
  <!-- Noto Serif Bengali Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet">
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Font Awesome 6 Free -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
  <!-- GSAP Animation JS -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
  <script src="/assets/app.js" defer></script>
  <style>
    :root {
      --primary-color: ${escapeHtml(config.primary_color)};
      --accent-color: ${escapeHtml(config.accent_color)};
      --bg-color: ${escapeHtml(config.bg_color)};
    }
    body {
      font-family: 'Noto Serif Bengali', serif;
      background-color: var(--bg-color);
      color: #1c1917;
      font-size: 16px;
      line-height: 1.75;
    }
    .bg-primary-theme { background-color: var(--primary-color); }
    .text-primary-theme { color: var(--primary-color); }
    .border-primary-theme { border-color: var(--primary-color); }
    .bg-accent-theme { background-color: var(--accent-color); }
    .text-accent-theme { color: var(--accent-color); }
    .islamic-pattern {
      background-image: radial-gradient(rgba(217, 119, 6, 0.14) 1px, transparent 1px),
                        radial-gradient(rgba(6, 78, 59, 0.08) 1px, var(--bg-color) 1px);
      background-size: 32px 32px;
      background-position: 0 0, 16px 16px;
    }
    .active-cat-btn {
      background-color: var(--primary-color) !important;
      color: #ffffff !important;
    }
  </style>
</head>
<body class="islamic-pattern min-h-screen flex flex-col">
  <!-- Top Contact Bar -->
  <div class="bg-primary-theme text-amber-50 text-sm py-2 px-4 border-b border-amber-500/30">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-4">
        <span><i class="fa-solid fa-phone mr-1.5 text-amber-300"></i><strong class="live-phone-primary">${escapeHtml(config.phone_primary)}</strong></span>
        <span class="hidden sm:inline">|</span>
        <span><i class="fa-brands fa-whatsapp mr-1.5 text-emerald-300"></i><strong class="live-phone-secondary">${escapeHtml(config.phone_secondary)}</strong></span>
        <span class="hidden md:inline">| <i class="fa-solid fa-location-dot mr-1 text-amber-300"></i>আকবরশাহ্, চট্টগ্রাম</span>
      </div>
      <div class="flex items-center gap-3">
        <a href="${escapeHtml(config.youtube_url)}" target="_blank" rel="noopener" class="hover:text-amber-300 underline"><i class="fa-brands fa-youtube mr-1 text-red-400"></i>YouTube চ্যানেল</a>
        ${
          isAdmin
            ? `<span>•</span>
               <button id="openLiveCustomizer" class="bg-amber-500 text-stone-950 font-bold px-3 py-0.5 rounded text-xs shadow hover:bg-amber-400">🎨 লাইভ কাস্টমাইজার</button>
               <a href="/admin" class="underline text-amber-200 text-xs">ড্যাশবোর্ড</a>`
            : ''
        }
      </div>
    </div>
  </div>

  <!-- Main Sticky Navigation -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-amber-900/15 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
      <a href="/" class="flex items-center gap-3 min-w-0">
        <img src="${escapeHtml(config.site_icon_url || '/assets/site-icon.svg')}" alt="${escapeHtml(config.site_title)}" class="w-11 h-11 rounded-xl object-cover border border-amber-400/50 shadow shrink-0 live-site-icon" />
        <div class="min-w-0">
          <div class="font-bold text-base sm:text-xl text-primary-theme leading-tight truncate live-site-title">${escapeHtml(config.site_title)}</div>
          <div class="text-xs sm:text-sm text-amber-800 truncate live-subtitle">${escapeHtml(config.subtitle)}</div>
        </div>
      </a>

      <button id="mobileMenuToggle" type="button" aria-label="মেনু খুলুন" aria-expanded="false" class="lg:hidden w-10 h-10 rounded-xl border border-amber-900/20 bg-amber-50 text-primary-theme flex items-center justify-center text-lg shrink-0">
        <i class="fa-solid fa-bars"></i>
      </button>

      <nav id="mainNavMenu" class="hidden lg:flex flex-wrap items-center gap-4 text-sm font-medium text-stone-700">
        <a href="/#top" class="hover:text-primary-theme">হোম</a>
        <a href="/#roles" class="hover:text-primary-theme">পদবি ও দায়িত্বসমূহ</a>
        <a href="/#about" class="hover:text-primary-theme">পরিচিতি ও শিক্ষা</a>
        <a href="/#articles" class="hover:text-primary-theme">ব্লগ ও ইসলামী ইতিহাস</a>
        <a href="/#gallery" class="hover:text-primary-theme">সম্প্রতি মাহফিল ও আলোচনা</a>
        <a href="/#videos" class="hover:text-primary-theme">ওয়াজ ও টিভি আলোচনা</a>
        <a href="/#invite" class="bg-accent-theme text-white px-4 py-2 rounded-lg font-semibold shadow hover:opacity-95">মাহফিল আমন্ত্রণ</a>
      </nav>
    </div>

    <!-- Mobile Dropdown Menu -->
    <nav id="mobileNavMenu" class="hidden lg:hidden border-t border-amber-900/10 bg-white px-4 py-3 space-y-2 text-sm font-medium text-stone-700">
      <a href="/#top" class="block py-2 border-b border-stone-100 hover:text-primary-theme">হোম</a>
      <a href="/#roles" class="block py-2 border-b border-stone-100 hover:text-primary-theme">পদবি ও দায়িত্বসমূহ</a>
      <a href="/#about" class="block py-2 border-b border-stone-100 hover:text-primary-theme">পরিচিতি ও শিক্ষা</a>
      <a href="/#articles" class="block py-2 border-b border-stone-100 hover:text-primary-theme">ব্লগ ও ইসলামী ইতিহাস</a>
      <a href="/#gallery" class="block py-2 border-b border-stone-100 hover:text-primary-theme">সম্প্রতি মাহফিল ও আলোচনা</a>
      <a href="/#videos" class="block py-2 border-b border-stone-100 hover:text-primary-theme">ওয়াজ ও টিভি আলোচনা</a>
      <a href="/#invite" class="block text-center bg-accent-theme text-white px-4 py-2.5 rounded-lg font-semibold shadow mt-2">মাহফিল আমন্ত্রণ</a>
    </nav>
  </header>

  <main class="flex-1">
    ${content}
  </main>

  <!-- Footer -->
  <footer class="bg-primary-theme text-amber-50 mt-16 border-t-4 border-amber-500">
    <div class="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
      <div>
        <h3 class="text-xl font-bold text-amber-300 mb-3 live-site-title flex items-center gap-2"><i class="fa-solid fa-mosque"></i><span>${escapeHtml(config.site_title)}</span></h3>
        <p class="text-sm text-amber-100/90 leading-relaxed">${escapeHtml(config.bio_short)}</p>
      </div>
      <div>
        <h4 class="text-lg font-bold text-amber-300 mb-3"><i class="fa-solid fa-location-dot mr-2"></i>খতিব ও স্থায়ী ঠিকানা</h4>
        <p class="text-sm text-amber-100/90 mb-2"><i class="fa-solid fa-place-of-worship mr-1.5 text-amber-300"></i><strong>মসজিদ:</strong> <span class="live-mosque-addr">${escapeHtml(config.mosque_address)}</span></p>
        <p class="text-sm text-amber-100/90"><i class="fa-solid fa-location-dot mr-1.5 text-amber-300"></i><strong>স্থায়ী ঠিকানা:</strong> ${escapeHtml(config.permanent_address)}</p>
      </div>
      <div>
        <h4 class="text-lg font-bold text-amber-300 mb-3"><i class="fa-solid fa-address-book mr-2"></i>সরাসরি যোগাযোগ ও মিডিয়া</h4>
        <p class="text-sm mb-1"><i class="fa-solid fa-phone mr-1.5 text-amber-300"></i>ফোন: ${escapeHtml(config.phone_primary)}, ${escapeHtml(config.phone_secondary)}</p>
        <p class="text-sm mb-3"><i class="fa-brands fa-whatsapp mr-1.5 text-emerald-300"></i>WhatsApp: ${escapeHtml(config.whatsapp)}</p>
        <div class="flex flex-wrap gap-2">
          <a href="${escapeHtml(config.youtube_url)}" target="_blank" rel="noopener" class="bg-red-600 text-white px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5"><i class="fa-brands fa-youtube"></i>YouTube ওয়াজ</a>
          <a href="https://wa.me/${escapeHtml(config.whatsapp.replace(/[^0-9]/g, ''))}" target="_blank" rel="noopener" class="bg-emerald-600 text-white px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5"><i class="fa-brands fa-whatsapp"></i>WhatsApp মেসেজ</a>
          <a href="${escapeHtml(config.facebook_page_url || 'https://www.facebook.com/mawlanahabiburrashid.5')}" target="_blank" rel="noopener" class="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5"><i class="fa-brands fa-facebook"></i>FB পেজ</a>
          <a href="${escapeHtml(config.facebook_id_url || 'https://www.facebook.com/mawlana.habibur.rashid/')}" target="_blank" rel="noopener" class="bg-sky-700 text-white px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5"><i class="fa-brands fa-facebook-f"></i>FB আইডি</a>
        </div>
      </div>
    </div>
    <div class="bg-black/25 text-center py-4 px-4 text-xs text-amber-200/80 space-y-1.5">
      <div>© ২০২৬ ${escapeHtml(config.site_title)} | সর্বস্বত্ব সংরক্ষিত</div>
      <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-amber-100/90">
        <span><i class="fa-solid fa-code mr-1 text-amber-300"></i>Developed by <a href="https://mehediit.com" target="_blank" rel="noopener" class="text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-2">Mehedi IT Solution</a></span>
        <span class="hidden sm:inline text-amber-400/50">•</span>
        <span class="inline-flex items-center gap-1.5">Technical Partner:
          <a href="https://wa.me/8801788326333" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors">
            <i class="fa-brands fa-whatsapp text-sm"></i>
            <span>01788326333</span>
          </a>
        </span>
      </div>
    </div>
  </footer>

  <!-- Floating Back-to-Top Button (Bottom-Left) -->
  <button id="backToTopBtn" type="button" aria-label="উপরে ফিরে যান" class="fixed bottom-5 left-5 z-50 w-11 h-11 rounded-full bg-amber-600 hover:bg-amber-500 text-white shadow-lg flex items-center justify-center transition-all duration-300 opacity-0 pointer-events-none translate-y-3">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  </button>

  <!-- Floating WhatsApp Button (Bottom-Right) -->
  <a href="https://wa.me/${escapeHtml(config.whatsapp.replace(/[^0-9]/g, ''))}" target="_blank" rel="noopener" aria-label="WhatsApp-এ যোগাযোগ করুন" class="fixed bottom-5 right-5 z-50 w-13 h-13 p-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl flex items-center justify-center transition-transform duration-300 hover:scale-110">
    <span class="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30 pointer-events-none"></span>
    <svg class="w-7 h-7 fill-current relative z-10" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.98L0 24l6.22-1.63a11.94 11.94 0 005.84 1.49h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.19-1.24-6.19-3.51-8.42zm-8.46 18.36h-.01a9.9 9.9 0 01-5.05-1.38l-.36-.21-3.69.97.99-3.6-.24-.37a9.89 9.89 0 01-1.52-5.29c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.86 9.86 0 012.9 7.01c0 5.47-4.45 9.92-9.92 9.92zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/></svg>
  </a>

  ${
    isAdmin
      ? `<!-- WordPress-Style Media Library Modal -->
  <div id="wpMediaModal" class="fixed inset-0 bg-black/70 z-[60] hidden items-center justify-center p-4">
    <div class="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
      <div class="px-6 py-4 border-b flex items-center justify-between bg-stone-50">
        <h3 class="text-lg font-bold text-primary-theme"><i class="fa-solid fa-photo-film mr-2 text-amber-600"></i>মিডিয়া লাইব্রেরি (WordPress Media)</h3>
        <button id="wpMediaCloseBtn" type="button" class="text-stone-500 hover:text-stone-900 text-xl font-bold">✕</button>
      </div>
      <div class="px-6 pt-3 border-b flex gap-4 text-sm font-semibold bg-white">
        <button type="button" data-wp-media-tab="library" class="wp-media-tab-btn pb-2.5 border-b-2 border-primary-theme text-primary-theme">মিডিয়া লাইব্রেরি</button>
        <button type="button" data-wp-media-tab="upload" class="wp-media-tab-btn pb-2.5 border-b-2 border-transparent text-stone-500 hover:text-stone-800">নতুন ফাইল আপলোড</button>
      </div>
      <div class="flex-1 overflow-y-auto p-6">
        <div id="wpMediaTabLibrary" class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div id="wpMediaGrid" class="md:col-span-2 grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto p-1"></div>
          <div class="bg-stone-50 border rounded-xl p-4 space-y-3">
            <div class="text-xs font-bold text-stone-500 uppercase">নির্বাচিত ছবি</div>
            <img id="wpMediaPreviewImg" src="/assets/scholar-avatar.svg" alt="Preview" class="w-full h-40 object-cover rounded-lg border bg-white" />
            <input id="wpMediaSelectedUrl" type="text" readonly class="w-full text-xs border rounded px-2.5 py-1.5 bg-white text-stone-700" />
            <button id="wpMediaUseBtn" type="button" class="w-full bg-primary-theme text-white font-bold py-2.5 rounded-xl text-sm hover:opacity-95">এই ছবিটি ব্যবহার করুন</button>
          </div>
        </div>
        <div id="wpMediaTabUpload" class="hidden">
          <label id="wpMediaDropZone" class="border-2 border-dashed border-amber-500/60 bg-amber-50/40 rounded-2xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-amber-50 transition">
            <i class="fa-solid fa-cloud-arrow-up text-4xl text-primary-theme mb-3"></i>
            <span class="text-base font-bold text-primary-theme">কম্পিউটার বা মোবাইল থেকে ছবি নির্বাচন করুন</span>
            <span class="text-xs text-stone-500 mt-1">JPG, PNG, WebP বা SVG ফাইল সরাসরি Cloudflare-এ আপলোড হবে</span>
            <input id="wpMediaFileInput" type="file" accept="image/*" class="hidden" />
          </label>
          <div id="wpMediaUploadMsg" class="text-sm text-center mt-4 font-semibold text-primary-theme"></div>
        </div>
      </div>
    </div>
  </div>`
      : ''
  }
</body>
</html>`;
}

export function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
