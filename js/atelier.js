/* Editorial Atelier interactions: scroll progress, chapter reveal, scope estimator */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress rail
  const railFill = document.querySelector('[data-scroll-rail]');
  if (railFill) {
    const updateRail = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      railFill.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateRail, { passive: true });
    updateRail();
  }

  // 2. Staggered chapter & card scroll reveal (visible by default if no JS or reduced motion)
  if (!prefersReduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    const autoCards = document.querySelectorAll(
      '.path-card, .service-card, .case-card, .atelier-steps-grid li, .tier, .contact-band'
    );
    autoCards.forEach((el, idx) => {
      if (!el.classList.contains('reveal-block')) {
        el.classList.add('reveal-item');
        el.style.setProperty('--reveal-delay', `${(idx % 3) * 70}ms`);
      }
    });
    const targets = document.querySelectorAll('.reveal-block, .reveal-item');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );
    targets.forEach((el) => io.observe(el));
  }

  // 2a. Interactive cursor spotlight glow on cards + subtle hero scroll parallax
  if (!prefersReduced) {
    const glowCards = document.querySelectorAll(
      '.studio-pillar-card, .path-card, .service-card, .estimator-shell, .atelier-steps-grid li'
    );
    glowCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      }, { passive: true });
    });

    const heroBg = document.querySelector('.atelier-hero-bg');
    if (heroBg) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(() => {
            const y = Math.min(window.scrollY, 700);
            heroBg.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
            ticking = false;
          });
        }
      }, { passive: true });
    }
  }

  // 2b. Interactive Hero Blueprint Preview Switcher
  const previewImg = document.querySelector('[data-preview-img]');
  const previewTitle = document.querySelector('[data-preview-title]');
  const previewTag = document.querySelector('[data-preview-tag]');
  const previewTriggers = document.querySelectorAll('[data-preview-src]');
  if (previewImg && previewTriggers.length) {
    const activatePreview = (el) => {
      const src = el.getAttribute('data-preview-src');
      const title = el.getAttribute('data-preview-label');
      const tag = el.getAttribute('data-preview-tag');
      if (src && previewImg.getAttribute('src') !== src) {
        previewImg.setAttribute('src', src);
      }
      if (previewTitle && title) previewTitle.textContent = title;
      if (previewTag && tag) previewTag.textContent = tag;
    };
    previewTriggers.forEach((el) => {
      el.addEventListener('mouseenter', () => activatePreview(el));
      el.addEventListener('focus', () => activatePreview(el));
    });
  }

  // 3. Interactive Atelier Scope Estimator (uses exact public PriceTier values)
  const baseButtons = document.querySelectorAll('[data-est-base]');
  const addonButtons = document.querySelectorAll('[data-est-addon]');
  const priceEl = document.querySelector('[data-est-price]');
  const listEl = document.querySelector('[data-est-list]');
  const hostingEl = document.querySelector('[data-est-hosting]');

  if (baseButtons.length && priceEl && listEl) {
    const bases = {
      lite: { label: '一頁式網站（Lite）', min: 4000, max: 4000 },
      standard: { label: '形象／個人 IP 站（Standard）', min: 12000, max: 12000 },
      brand: { label: '品牌官網（Brand）', min: 22000, max: 45000 },
      booking: { label: '預約／活動報名頁', min: 18000, max: 18000 },
      commerce: { label: '網路商城（含一種金流）', min: 45000, max: 45000 },
      sheets: { label: 'Google 試算表／Notion 後台', min: 12000, max: 12000 },
      bot: { label: '表單推播或單一用途 Bot', min: 6000, max: 6000 },
    };

    const addons = {
      invoice: { label: '電子發票串接（起）', min: 15000, max: 15000 },
      logistics: { label: '宅配／超商物流擇一（起）', min: 12000, max: 12000 },
      ichef: { label: 'i-chef 單一擴充功能（起）', min: 15000, max: 15000 },
      staticHost: { label: '靜態代管（僅適用靜態站）', monthly: 199 },
    };

    let currentBase = 'standard';
    const activeAddons = new Set();

    const fmt = (n) => `NT$${n.toLocaleString('en-US')}`;

    const render = () => {
      const b = bases[currentBase];
      let min = b.min;
      let max = b.max;
      const items = [`<li>主項目：${b.label}（${b.min === b.max ? fmt(b.min) : `${fmt(b.min)}–${fmt(b.max)}`}）</li>`];
      let monthlyNote = '上線後可選自管或依複雜度選維運方案。';

      activeAddons.forEach((key) => {
        const a = addons[key];
        if (!a) return;
        if (a.monthly) {
          monthlyNote = `另加靜態代管 NT$${a.monthly}／月（僅適用靜態站，不含動態商城或 Bot 主機）。`;
          items.push(`<li>加選：${a.label}（NT$${a.monthly}／月）</li>`);
        } else {
          min += a.min;
          max += a.max;
          items.push(`<li>加選：${a.label}（+${fmt(a.min)}）</li>`);
        }
      });

      priceEl.textContent = min === max ? `${fmt(min)} 起` : `${fmt(min)} – ${fmt(max)}`;
      if (!prefersReduced) {
        priceEl.classList.remove('is-popping');
        void priceEl.offsetWidth;
        priceEl.classList.add('is-popping');
      }
      listEl.innerHTML = items.join('');
      if (hostingEl) hostingEl.textContent = monthlyNote;
    };

    baseButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentBase = btn.getAttribute('data-est-base') || 'standard';
        baseButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    addonButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-est-addon');
        if (!key) return;
        if (activeAddons.has(key)) {
          activeAddons.delete(key);
          btn.setAttribute('aria-pressed', 'false');
        } else {
          activeAddons.add(key);
          btn.setAttribute('aria-pressed', 'true');
        }
        render();
      });
    });

    render();
  }
})();
