// Animation JS (GSAP + ScrollTrigger) & Interactive Portfolio Controller
document.addEventListener('DOMContentLoaded', () => {
  // 0. Mobile Navigation Toggle Menu
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavMenu = document.getElementById('mobileNavMenu');
  if (mobileMenuToggle && mobileNavMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      const isHidden = mobileNavMenu.classList.toggle('hidden');
      mobileMenuToggle.setAttribute('aria-expanded', String(!isHidden));
      mobileMenuToggle.innerHTML = isHidden ? '<i class="fa-solid fa-bars"></i>' : '<i class="fa-solid fa-xmark"></i>';
    });
    mobileNavMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNavMenu.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      });
    });
  }

  // 1. Register GSAP ScrollTrigger if loaded
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-animate', {
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: 'power3.out'
    });

    gsap.utils.toArray('.reveal-card').forEach((card) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true
        },
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out'
      });
    });
  }

  // 2. Category Filter for Islamic History & Articles
  const catBtns = document.querySelectorAll('[data-cat-filter]');
  const articleCards = document.querySelectorAll('[data-article-cat]');
  catBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-cat-filter');
      catBtns.forEach((b) => b.classList.remove('active-cat-btn'));
      btn.classList.add('active-cat-btn');

      articleCards.forEach((card) => {
        const cardCat = card.getAttribute('data-article-cat');
        if (target === 'all' || cardCat === target) {
          card.style.display = 'flex';
          if (window.gsap) {
            gsap.fromTo(card, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 });
          }
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 3. Article Reader Modal
  const modal = document.getElementById('articleModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalCat = document.getElementById('modalCat');
  const modalDate = document.getElementById('modalDate');
  const modalBody = document.getElementById('modalBody');
  const modalImg = document.getElementById('modalImg');

  document.querySelectorAll('[data-read-article]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!modal) return;
      modalTitle.textContent = btn.dataset.title || '';
      modalCat.textContent = btn.dataset.cat || '';
      modalDate.textContent = btn.dataset.date || '';
      modalBody.textContent = btn.dataset.content || '';
      modalImg.src = btn.dataset.img || '';
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    });
  });

  document.getElementById('closeArticleModal')?.addEventListener('click', () => {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
  });

  // 4. Public Mahfil Invitation Form -> Direct WhatsApp Submission (Zero D1 writes)
  const inviteForm = document.getElementById('invitationForm');
  inviteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const statusBox = document.getElementById('inviteStatus');
    const fd = new FormData(inviteForm);
    const organizer = String(fd.get('organizer_name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const proposedDate = String(fd.get('proposed_date') || '').trim();
    const eventType = String(fd.get('event_type') || '').trim();
    const venue = String(fd.get('venue') || '').trim();
    const notes = String(fd.get('notes') || '').trim();

    if (!organizer || !phone || !proposedDate || !venue) {
      statusBox.textContent = 'অনুগ্রহ করে সকল আবশ্যক তথ্য পূরণ করুন।';
      statusBox.className = 'text-sm text-red-600 font-semibold mt-2';
      return;
    }

    const waNumber = inviteForm.getAttribute('data-wa-number') || '8801718006103';
    const message = [
      'আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।',
      'মাহফিলের আমন্ত্রণ:',
      `• আয়োজক: ${organizer}`,
      `• মোবাইল: ${phone}`,
      `• প্রস্তাবিত তারিখ: ${proposedDate}`,
      `• অনুষ্ঠানের ধরন: ${eventType}`,
      `• স্থান: ${venue}`,
      notes ? `• অতিরিক্ত তথ্য: ${notes}` : ''
    ].filter(Boolean).join('\n');

    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    statusBox.textContent = 'WhatsApp খোলা হচ্ছে...';
    statusBox.className = 'text-sm text-emerald-700 font-semibold mt-2';
    window.open(waUrl, '_blank', 'noopener');
  });

  // 6. WordPress-Style Live Customizer Drawer Logic
  const customizerToggle = document.getElementById('openLiveCustomizer');
  const customizerDrawer = document.getElementById('liveCustomizerDrawer');
  const closeCustomizer = document.getElementById('closeLiveCustomizer');

  customizerToggle?.addEventListener('click', () => {
    customizerDrawer?.classList.remove('-translate-x-full');
  });

  closeCustomizer?.addEventListener('click', () => {
    customizerDrawer?.classList.add('-translate-x-full');
  });

  // Real-time DOM Binding for Live Customizer Inputs
  document.querySelectorAll('[data-live-bind]').forEach((input) => {
    input.addEventListener('input', (e) => {
      const targetSelector = input.getAttribute('data-live-bind');
      const cssVar = input.getAttribute('data-css-var');
      const val = e.target.value;

      if (cssVar) {
        document.documentElement.style.setProperty(cssVar, val);
      }
      if (targetSelector) {
        document.querySelectorAll(targetSelector).forEach((el) => {
          if (el.tagName === 'IMG') {
            el.src = val;
          } else {
            el.textContent = val;
          }
        });
      }
    });
  });

  // Save Live Customizer Changes to D1 via Admin API
  const liveSaveForm = document.getElementById('liveCustomizerForm');
  liveSaveForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('customizerSaveMsg');
    const fd = new FormData(liveSaveForm);
    const payload = Object.fromEntries(fd.entries());
    msg.textContent = 'পাবলিশ হচ্ছে...';

    const res = await fetch('/api/admin/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      msg.textContent = 'সফলভাবে লাইভ সাইটে পাবলিশ হয়েছে!';
      msg.className = 'text-xs text-emerald-700 font-bold mt-2';
    } else {
      msg.textContent = 'লগইন সেশন নেই! আগে /admin থেকে লগইন করুন।';
      msg.className = 'text-xs text-red-600 font-bold mt-2';
    }
  });

  // 7. Floating Back-to-Top Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
        backToTopBtn.classList.add('opacity-100', 'translate-y-0');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
        backToTopBtn.classList.remove('opacity-100', 'translate-y-0');
      }
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 8. Interactive Islamic TV Frame Player
  const tvScreen = document.getElementById('tvScreen');
  const tvTitle = document.getElementById('tvNowPlayingTitle');
  const tvChannel = document.getElementById('tvChannelLabel');
  const tvButtons = document.querySelectorAll('[data-tv-video]');

  function loadTvVideo(ytId, title, cat) {
    if (!tvScreen || !ytId) return;
    tvScreen.innerHTML = `<iframe class="w-full h-full" src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${title || 'Video'}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    if (tvTitle && title) tvTitle.textContent = title;
    if (tvChannel && cat) tvChannel.textContent = cat;
  }

  document.getElementById('tvInitialPlayBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    loadTvVideo(btn.getAttribute('data-yt-id'), tvTitle?.textContent, tvChannel?.textContent);
  });

  tvButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tvButtons.forEach((b) => b.classList.remove('border-amber-500', 'ring-2', 'ring-amber-400/50'));
      btn.classList.add('border-amber-500', 'ring-2', 'ring-amber-400/50');
      loadTvVideo(btn.getAttribute('data-yt-id'), btn.getAttribute('data-title'), btn.getAttribute('data-cat'));
      tvScreen?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // 9. Recent Mahfil 2x4 Gallery Carousel & Lightbox
  const track = document.getElementById('galleryTrack');
  const prevBtn = document.getElementById('galleryPrevBtn');
  const nextBtn = document.getElementById('galleryNextBtn');
  const dots = document.querySelectorAll('[data-gallery-dot]');
  let currentSlide = 0;
  const totalSlides = dots.length || 1;

  function goToSlide(idx) {
    if (!track) return;
    currentSlide = (idx + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((d, i) => {
      d.className = `w-2.5 h-2.5 rounded-full transition ${i === currentSlide ? 'bg-amber-400 w-6' : 'bg-white/30'}`;
    });
  }

  prevBtn?.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn?.addEventListener('click', () => goToSlide(currentSlide + 1));
  dots.forEach((d) => {
    d.addEventListener('click', () => goToSlide(Number(d.getAttribute('data-gallery-dot') || 0)));
  });

  // Touch swipe support for gallery
  let touchStartX = 0;
  track?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track?.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
  }, { passive: true });

  // Gallery Lightbox
  const lightbox = document.getElementById('galleryLightbox');
  document.querySelectorAll('[data-gallery-item]').forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightbox) return;
      document.getElementById('lightboxImg').src = item.getAttribute('data-img') || '';
      document.getElementById('lightboxTitle').textContent = item.getAttribute('data-title') || '';
      document.getElementById('lightboxLocation').textContent = item.getAttribute('data-location') || '';
      document.getElementById('lightboxDate').textContent = item.getAttribute('data-date') || '';
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
    });
  });
  document.getElementById('closeLightboxBtn')?.addEventListener('click', () => {
    lightbox?.classList.add('hidden');
    lightbox?.classList.remove('flex');
  });

  // 10. Auto-Fit Responsive Facebook Iframes (Mobile + Desktop)
  const fbContainers = document.querySelectorAll('.fb-embed-container');
  function renderFbIframe(container) {
    const url = container.getAttribute('data-fb-url');
    const height = Number(container.getAttribute('data-fb-height') || 380);
    const customW = Number(container.getAttribute('data-fb-custom-width') || 0);
    const availW = Math.floor(container.getBoundingClientRect().width || container.clientWidth || 300);
    const targetW = customW > 0 ? Math.min(availW, customW) : availW;
    const width = Math.max(180, Math.min(500, targetW));
    if (!url || !availW) return;
    if (container.getAttribute('data-rendered-width') === String(width)) return;
    container.setAttribute('data-rendered-width', String(width));
    container.style.height = `${height}px`;
    container.innerHTML = `<iframe src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(url)}&tabs=timeline&width=${width}&height=${height}&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true" width="${width}" height="${height}" style="border:none;overflow:hidden;width:100%;max-width:100%;height:${height}px;display:block;" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" title="Facebook Embed"></iframe>`;
  }

  if (fbContainers.length > 0) {
    const refreshAllFb = () => fbContainers.forEach(renderFbIframe);
    if ('ResizeObserver' in window) {
      let timer;
      const ro = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(refreshAllFb, 120);
      });
      fbContainers.forEach((c) => {
        renderFbIframe(c);
        ro.observe(c);
      });
    } else {
      refreshAllFb();
    }
    window.addEventListener('resize', refreshAllFb, { passive: true });
    window.addEventListener('load', refreshAllFb);
  }

  // 11. WordPress-Style Admin Sidebar Tabs & Mobile Drawer
  const adminTabs = document.querySelectorAll('[data-admin-tab]');
  const adminPanels = document.querySelectorAll('[data-admin-panel]');
  const adminSidebar = document.getElementById('adminSidebar');
  const adminOverlay = document.getElementById('adminSidebarOverlay');

  function toggleAdminDrawer(open) {
    if (!adminSidebar || !adminOverlay) return;
    if (open) {
      adminSidebar.classList.remove('-translate-x-full');
      adminOverlay.classList.remove('hidden');
    } else {
      adminSidebar.classList.add('-translate-x-full');
      adminOverlay.classList.add('hidden');
    }
  }

  document.getElementById('adminSidebarToggle')?.addEventListener('click', () => toggleAdminDrawer(true));
  document.getElementById('adminSidebarClose')?.addEventListener('click', () => toggleAdminDrawer(false));
  adminOverlay?.addEventListener('click', () => toggleAdminDrawer(false));

  if (adminTabs.length > 0 && adminPanels.length > 0) {
    function activateAdminTab(target) {
      adminPanels.forEach((p) => {
        if (p.getAttribute('data-admin-panel') === target) {
          p.classList.remove('hidden');
        } else {
          p.classList.add('hidden');
        }
      });
      adminTabs.forEach((btn) => {
        if (btn.getAttribute('data-admin-tab') === target) {
          btn.className = 'admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition bg-emerald-50 text-primary-theme font-bold border-l-4 border-amber-500';
        } else {
          btn.className = 'admin-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-stone-700 hover:bg-amber-50/70 transition';
        }
      });
      try { localStorage.setItem('mhr_admin_tab', target); } catch {}
      toggleAdminDrawer(false);
    }

    adminTabs.forEach((btn) => {
      btn.addEventListener('click', () => activateAdminTab(btn.getAttribute('data-admin-tab') || 'overview'));
    });

    try {
      const savedTab = localStorage.getItem('mhr_admin_tab');
      if (savedTab && document.querySelector(`[data-admin-panel="${savedTab}"]`)) {
        activateAdminTab(savedTab);
      }
    } catch {}
  }

  // 12. WordPress-Style Media Library Modal & Visual Pen-Icon Editor
  const inspectorDrawer = document.getElementById('liveCustomizerDrawer');
  const inspectorForm = document.getElementById('liveCustomizerForm');
  const inspectorLabel = document.getElementById('inspectorActiveLabel');
  const wpMediaModal = document.getElementById('wpMediaModal');
  const wpMediaGrid = document.getElementById('wpMediaGrid');
  const wpMediaPreviewImg = document.getElementById('wpMediaPreviewImg');
  const wpMediaSelectedUrl = document.getElementById('wpMediaSelectedUrl');
  const wpMediaFileInput = document.getElementById('wpMediaFileInput');
  const wpMediaUploadMsg = document.getElementById('wpMediaUploadMsg');
  let wpTargetSelector = '';
  let wpPreviewSelector = '';

  function switchWpMediaTab(tab) {
    const libTab = document.getElementById('wpMediaTabLibrary');
    const upTab = document.getElementById('wpMediaTabUpload');
    if (!libTab || !upTab) return;
    if (tab === 'upload') {
      libTab.classList.add('hidden');
      upTab.classList.remove('hidden');
    } else {
      upTab.classList.add('hidden');
      libTab.classList.remove('hidden');
    }
    document.querySelectorAll('.wp-media-tab-btn').forEach((b) => {
      if (b.getAttribute('data-wp-media-tab') === tab) {
        b.className = 'wp-media-tab-btn pb-2.5 border-b-2 border-primary-theme text-primary-theme';
      } else {
        b.className = 'wp-media-tab-btn pb-2.5 border-b-2 border-transparent text-stone-500 hover:text-stone-800';
      }
    });
  }

  async function refreshWpMediaGrid(selectUrl) {
    if (!wpMediaGrid) return;
    try {
      const res = await fetch('/api/admin/media/list');
      if (!res.ok) return;
      const data = await res.json();
      const urls = data.urls || [];
      wpMediaGrid.innerHTML = urls
        .map(
          (u) =>
            `<button type="button" data-wp-pick="${u}" class="border-2 rounded-xl overflow-hidden h-24 bg-stone-100 hover:border-amber-500 transition ${u === selectUrl ? 'border-primary-theme ring-2 ring-amber-400' : 'border-stone-200'}"><img src="${u}" alt="media" class="w-full h-full object-cover" /></button>`
        )
        .join('');
      wpMediaGrid.querySelectorAll('[data-wp-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.getAttribute('data-wp-pick') || '';
          if (wpMediaPreviewImg) wpMediaPreviewImg.src = picked;
          if (wpMediaSelectedUrl) wpMediaSelectedUrl.value = picked;
          wpMediaGrid.querySelectorAll('[data-wp-pick]').forEach((b) => b.classList.remove('border-primary-theme', 'ring-2', 'ring-amber-400'));
          btn.classList.add('border-primary-theme', 'ring-2', 'ring-amber-400');
        });
      });
      if (selectUrl) {
        if (wpMediaPreviewImg) wpMediaPreviewImg.src = selectUrl;
        if (wpMediaSelectedUrl) wpMediaSelectedUrl.value = selectUrl;
      } else if (urls[0]) {
        if (wpMediaPreviewImg) wpMediaPreviewImg.src = urls[0];
        if (wpMediaSelectedUrl) wpMediaSelectedUrl.value = urls[0];
      }
    } catch {}
  }

  document.querySelectorAll('.wp-media-tab-btn').forEach((b) => {
    b.addEventListener('click', () => switchWpMediaTab(b.getAttribute('data-wp-media-tab') || 'library'));
  });

  document.querySelectorAll('[data-open-wp-media]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wpTargetSelector = btn.getAttribute('data-media-target') || '';
      wpPreviewSelector = btn.getAttribute('data-media-preview') || '';
      const currentVal = wpTargetSelector ? document.querySelector(wpTargetSelector)?.value || '' : '';
      switchWpMediaTab('library');
      refreshWpMediaGrid(currentVal);
      wpMediaModal?.classList.remove('hidden');
      wpMediaModal?.classList.add('flex');
    });
  });

  document.getElementById('wpMediaCloseBtn')?.addEventListener('click', () => {
    wpMediaModal?.classList.add('hidden');
    wpMediaModal?.classList.remove('flex');
  });

  document.getElementById('wpMediaUseBtn')?.addEventListener('click', () => {
    const chosen = wpMediaSelectedUrl?.value || '';
    if (chosen && wpTargetSelector) {
      const targetInput = document.querySelector(wpTargetSelector);
      if (targetInput) targetInput.value = chosen;
    }
    if (chosen && wpPreviewSelector) {
      document.querySelectorAll(wpPreviewSelector).forEach((el) => {
        if (el.tagName === 'IMG') el.src = chosen;
      });
    }
    wpMediaModal?.classList.add('hidden');
    wpMediaModal?.classList.remove('flex');
  });

  wpMediaFileInput?.addEventListener('change', async () => {
    const file = wpMediaFileInput.files?.[0];
    if (!file) return;
    if (wpMediaUploadMsg) wpMediaUploadMsg.textContent = 'আপলোড হচ্ছে...';
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        if (wpMediaUploadMsg) wpMediaUploadMsg.textContent = 'আপলোড সম্পন্ন!';
        await refreshWpMediaGrid(data.url);
        switchWpMediaTab('library');
      } else if (wpMediaUploadMsg) {
        wpMediaUploadMsg.textContent = data.error || 'আপলোড ব্যর্থ হয়েছে।';
      }
    } catch {
      if (wpMediaUploadMsg) wpMediaUploadMsg.textContent = 'নেটওয়ার্ক ত্রুটি।';
    }
  });

  document.querySelectorAll('[data-pen-edit]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!inspectorDrawer || !inspectorForm) return;
      const target = btn.getAttribute('data-edit-target') || '';
      const label = btn.getAttribute('data-edit-label') || target;
      const type = btn.getAttribute('data-edit-type') || 'text';
      const selector = btn.getAttribute('data-live-selector') || '';

      inspectorDrawer.classList.remove('translate-x-full');
      if (inspectorLabel) inspectorLabel.textContent = `এডিট করছেন: ${label}`;

      if (type === 'image') {
        wpTargetSelector = `[name="${target}"]`;
        wpPreviewSelector = selector;
        switchWpMediaTab('library');
        refreshWpMediaGrid(inspectorForm.querySelector(`[name="${target}"]`)?.value || '');
        wpMediaModal?.classList.remove('hidden');
        wpMediaModal?.classList.add('flex');
        return;
      }

      const field = inspectorForm.querySelector(`[name="${target}"]`);
      if (field) {
        field.focus();
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
        field.classList.add('ring-2', 'ring-amber-500');
        setTimeout(() => field.classList.remove('ring-2', 'ring-amber-500'), 1500);
      }
    });
  });

  document.getElementById('resetCustomizerBtn')?.addEventListener('click', () => {
    window.location.reload();
  });
});
