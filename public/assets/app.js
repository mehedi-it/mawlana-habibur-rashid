// Animation JS (GSAP + ScrollTrigger) & Interactive Portfolio Controller
document.addEventListener('DOMContentLoaded', () => {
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

  // 4. Public Mahfil Invitation Form Submit
  const inviteForm = document.getElementById('invitationForm');
  inviteForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusBox = document.getElementById('inviteStatus');
    const fd = new FormData(inviteForm);
    const payload = Object.fromEntries(fd.entries());
    statusBox.textContent = 'আবেদন পাঠানো হচ্ছে...';
    statusBox.className = 'text-sm text-amber-700 mt-2';

    try {
      const res = await fetch('/api/public/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        statusBox.textContent = 'জাযাকাল্লাহু খাইরান! আপনার মাহফিলের আমন্ত্রণ সফলভাবে জমা হয়েছে।';
        statusBox.className = 'text-sm text-emerald-700 font-semibold mt-2';
        inviteForm.reset();
      } else {
        statusBox.textContent = data.error || 'দুঃখিত, পুনরায় চেষ্টা করুন।';
      }
    } catch {
      statusBox.textContent = 'নেটওয়ার্ক ত্রুটি হয়েছে।';
    }
  });

  // 5. Public Scholar Profile Review Submit
  const reviewForm = document.getElementById('scholarReviewForm');
  reviewForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusBox = document.getElementById('reviewStatus');
    const fd = new FormData(reviewForm);
    const payload = Object.fromEntries(fd.entries());
    statusBox.textContent = 'মন্তব্য সংরক্ষণ করা হচ্ছে...';

    try {
      const res = await fetch('/api/public/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        statusBox.textContent = 'জাযাকাল্লাহ! আপনার অভিমত গৃহীত হয়েছে (অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে)।';
        statusBox.className = 'text-sm text-emerald-700 font-semibold mt-2';
        reviewForm.reset();
      } else {
        statusBox.textContent = data.error || 'ত্রুটি হয়েছে।';
      }
    } catch {
      statusBox.textContent = 'নেটওয়ার্ক ত্রুটি হয়েছে।';
    }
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
});
