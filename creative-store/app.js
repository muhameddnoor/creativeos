/* ============================================================
   CREATIVE® — VOID × Light Frosted Glass Storefront App
   Single-language EN · M–2XL · 2/3/4-Pack Bundles · NO Deposit
   2-Way Auto-Location · All 27 Egyptian Governorates · Presence
   ============================================================ */
(function () {
  'use strict';

  const SIZES = ['M', 'L', 'XL', 'XXL'];
  const getCfg = () => window.CREATIVE_CONFIG || {};
  const getProducts = () => (window.CREATIVE_PRODUCTS || []).filter((p) => p && p.active !== false);
  const getSizeChart = () => window.CREATIVE_SIZE_CHART || [
    { size: 'M', length: '70', width: '58', heightRange: '160–170' },
    { size: 'L', length: '72', width: '60', heightRange: '170–180' },
    { size: 'XL', length: '72', width: '62', heightRange: '180–185' },
    { size: 'XXL', length: '75', width: '64', heightRange: '185–195' },
  ];
  const getReviews = () => window.CREATIVE_REVIEWS || [];

  const money = (n) => 'LE ' + Math.round(Number(n) || 0).toLocaleString('en-US');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const totalStock = (p) => SIZES.reduce((sum, sz) => sum + Math.max(0, Number(p.stock?.[sz] ?? (sz === 'XXL' ? p.stock?.['2XL'] : 0) ?? 0)), 0);

  // ---------- Safe localStorage State ----------
  const readJSON = (k, fallback) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  };
  const writeJSON = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  };

  let cart = readJSON('cr_cart_v2', []);
  let wishlist = readJSON('cr_wish_v2', []);
  let activeFilter = 'all';
  let activeSort = 'featured';
  let currentProductId = null;
  let pdpSelectedSize = 'L';
  let pdpSelectedColor = '';
  let bundleTier = 2;
  let bundlePicks = []; // [{ id, size }]
  let heroIdx = 0;
  let heroTimer = null;
  let transActive = false;
  const prefersReducedMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Checkout state (NO DEPOSIT!)
  let co = {
    step: 1,
    name: '',
    phone: '',
    govId: 'cairo',
    area: '',
    street: '',
    building: '',
    floor: '',
    apartment: '',
    landmark: '',
    mapsInput: '',
    lat: 30.0444,
    lng: 31.2357,
    height: 176,
    weight: 74,
    payMethod: 'cod', // 'cod' | 'instapay' | 'vodafone'
    paymentRef: '',
    notes: '',
    geoMsg: 'Type your district/street or drop a pin — address auto-syncs both ways.',
    placedOrder: null,
  };
  let leafletLoaded = false;
  let coMap = null;
  let coMarker = null;
  let forwardGeoTimer = null;

  // ---------- Live Anonymous Visitor Presence (for Owner Dashboard) ----------
  const SESSION_KEY = 'cr_session_id_v1';
  let sessionId = '';
  try {
    sessionId = sessionStorage.getItem(SESSION_KEY) || '';
    if (!sessionId) {
      sessionId = 'vs-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  } catch { sessionId = 'vs-anon'; }

  function recordPresence(pageName) {
    try {
      const now = Date.now();
      const map = readJSON('cr_presence_v1', {});
      // Prune entries older than 2 minutes
      Object.keys(map).forEach((k) => {
        if (!map[k] || now - (map[k].ts || 0) > 120000) delete map[k];
      });
      map[sessionId] = { ts: now, page: pageName || 'overview' };
      writeJSON('cr_presence_v1', map);

      // Daily unique visitor counter
      const today = new Date().toISOString().slice(0, 10);
      const daily = readJSON('cr_visitors_daily_v1', {});
      if (!daily[today]) daily[today] = [];
      if (!daily[today].includes(sessionId)) {
        daily[today].push(sessionId);
        // Keep last 14 days
        const days = Object.keys(daily).sort();
        while (days.length > 14) delete daily[days.shift()];
        writeJSON('cr_visitors_daily_v1', daily);
      }
    } catch {}
  }

  let currentView = 'overview';
  recordPresence(currentView);
  setInterval(() => recordPresence(currentView), 15000);

  // ---------- Toast ----------
  function toast(msg) {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2500);
  }

  // ---------- Optimal Bundle Discount Engine (2 / 3 / 4 Packs) ----------
  function getBundleTiers() {
    const cfg = getCfg();
    const bd = cfg.bundleDeals || {};
    return {
      2: bd[2] || { price: 1740, save: 160, perItem: 870, freeShip: true, labelEn: 'DUO PACK · 2 CREWNECKS + FREE SHIP' },
      3: bd[3] || { price: 2500, save: 350, perItem: 833, freeShip: true, labelEn: 'TRIO BOX · 3 CREWNECKS + FREE SHIP' },
      4: bd[4] || { price: 3200, save: 600, perItem: 800, freeShip: true, labelEn: 'SQUAD PACK · 4 CREWNECKS + FREE SHIP' },
    };
  }

  function computeBundleDiscount(totalQty, subtotal) {
    // Only apply automatic pack savings on LE 950 crewnecks (or proportional if mixed)
    const tiers = getBundleTiers();
    const retail = Number(getCfg().retailPrice || 950);
    if (totalQty < 2) return { discount: 0, freeShip: false, packLabel: null };
    let rem = totalQty;
    let save = 0;
    let freeShip = false;
    const labels = [];
    while (rem >= 4) {
      save += Number(tiers[4].save || 600);
      if (tiers[4].freeShip) freeShip = true;
      labels.push('4-Pack');
      rem -= 4;
    }
    if (rem === 3) {
      save += Number(tiers[3].save || 350);
      if (tiers[3].freeShip) freeShip = true;
      labels.push('3-Pack');
      rem = 0;
    } else if (rem === 2) {
      save += Number(tiers[2].save || 160);
      if (tiers[2].freeShip) freeShip = true;
      labels.push('2-Pack');
      rem = 0;
    }
    // Cap discount safely so subtotal never drops below cost sanity
    if (subtotal < totalQty * retail * 0.7) save = Math.min(save, Math.round(subtotal * 0.25));
    if (subtotal - save >= Number(getCfg().freeShippingThreshold || 1740)) freeShip = true;
    return { discount: save, freeShip, packLabel: labels.join(' + ') };
  }

  function cartTotals() {
    let qty = 0;
    let subtotal = 0;
    cart.forEach((it) => {
      const q = Math.max(1, Number(it.qty) || 1);
      qty += q;
      subtotal += (Number(it.price) || 950) * q;
    });
    const b = computeBundleDiscount(qty, subtotal);
    const total = Math.max(0, subtotal - b.discount);
    return { qty, subtotal, discount: b.discount, freeShip: b.freeShip, packLabel: b.packLabel, total };
  }

  function getGov(id) {
    const list = getCfg().governorates || [];
    return list.find((g) => g.id === id) || list[0] || { id: 'cairo', nameEn: 'Cairo', nameAr: 'القاهرة', fee: 70 };
  }

  // ---------- View Routing ----------
  function switchView(view, productId) {
    currentView = view;
    closeMega();
    closeDrawer();
    document.getElementById('appShell')?.classList.toggle('is-hero-view', view === 'overview');
    document.querySelectorAll('.view-panel').forEach((p) => p.classList.remove('active'));
    const target = document.getElementById(`view-${view}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.v-nav-link').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });
    document.querySelectorAll('.sq-nav-link').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });

    if (view === 'product' && productId) {
      currentProductId = productId;
      renderPDP(productId);
      history.replaceState(null, '', `#product/${productId}`);
    } else if (view !== 'product') {
      history.replaceState(null, '', `#${view}`);
    }

    if (view === 'all') renderAllItems();
    if (view === 'bundle') renderBundleBuilder();
    if (view === 'wishlist') renderWishlist();
    if (view === 'fit') updateFitFinder();

    window.scrollTo({ top: 0, behavior: 'instant' });
    syncHeaderState();
    recordPresence(view === 'product' ? `product:${productId}` : view);
  }

  // ---------- Header, Mega-Menu, Mobile Drawer ----------
  const vHeader = document.getElementById('vHeader');
  const vMega = document.getElementById('vMega');
  const vDrawer = document.getElementById('vDrawer');
  const scrim = document.getElementById('sidebarScrim');

  function syncHeaderState() {
    if (!vHeader) return;
    if (currentView === 'overview') {
      const hero = document.getElementById('sqHero');
      const threshold = hero ? Math.max(80, hero.offsetHeight - vHeader.offsetHeight - 8) : 80;
      vHeader.classList.toggle('scrolled', window.scrollY > threshold);
    } else {
      vHeader.classList.toggle('scrolled', window.scrollY > 18);
    }
  }

  window.addEventListener('scroll', syncHeaderState, { passive: true });
  window.addEventListener('resize', syncHeaderState, { passive: true });
  syncHeaderState();

  function closeMega() { vMega?.classList.remove('open'); }
  function closeDrawer() {
    vDrawer?.classList.remove('open');
    scrim?.classList.remove('open');
  }

  document.getElementById('shopMenuBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    vMega?.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.v-header-wrap')) closeMega();
  });

  document.getElementById('mobileBurgerBtn')?.addEventListener('click', () => {
    vDrawer?.classList.add('open');
    scrim?.classList.add('open');
  });
  document.getElementById('drawerCloseBtn')?.addEventListener('click', closeDrawer);
  scrim?.addEventListener('click', closeDrawer);

  // ---------- Hero Slider ----------
  function showHeroSlide(idx) {
    const slides = document.querySelectorAll('.v-hero-slide');
    const dots = document.querySelectorAll('.v-hdot');
    if (!slides.length) return;
    heroIdx = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === heroIdx));
    dots.forEach((d, i) => d.classList.toggle('active', i === heroIdx));
  }
  // Filter drawer & grid density state
  let gridCols = 3;
  let filterInStock = false;
  let filterOutStock = false;
  let filterSizes = [];
  let filterMinPrice = null;
  let filterMaxPrice = null;

  const FILTER_TITLES = {
    all: 'LATEST DROP',
    new: 'NEW IN',
    'front-back': 'FRONT & BACK',
    graphic: 'GRAPHIC',
    minimal: 'MINIMAL',
    archive: 'ARCHIVE',
  };

  function getColorList(p) {
    if (Array.isArray(p.colors) && p.colors.length) return p.colors;
    return ['Washed Black'];
  }

  function colorToHex(name) {
    const n = String(name || '').toLowerCase();
    if (n.includes('white')) return '#f3f3f3';
    if (n.includes('purple')) return '#5b3b75';
    if (n.includes('grey') || n.includes('gray')) return '#6e6e73';
    if (n.includes('navy') || n.includes('blue')) return '#1f2f4d';
    return '#18181b';
  }

  // ---------- Exact Statiq 4:5 Borderless Product Card ----------
  function productCardHTML(p) {
    const stockSum = totalStock(p);
    const isOut = stockSum <= 0;
    const isWished = wishlist.includes(p.id);
    const hasBack = !!p.backImg;
    const hasDiscount = p.compareAt && Number(p.compareAt) > Number(p.price);
    const pctOff = hasDiscount ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0;
    const tracked = p.inventoryTracked !== false;
    const colors = getColorList(p);

    const chips = [];
    if (isOut) {
      chips.push(`<span class="sq-chip out">Sold out</span>`);
    } else {
      if (p.isNew) chips.push(`<span class="sq-chip">New</span>`);
      if (tracked && stockSum <= 6) chips.push(`<span class="sq-chip low">Only ${stockSum} left</span>`);
      else if (pctOff >= 10) chips.push(`<span class="sq-chip sale">-${pctOff}%</span>`);
    }

    const compare = hasDiscount ? `<span class="sq-price-was">${money(p.compareAt)}.00</span>` : '';

    return `
      <article class="sq-card" data-card-id="${esc(p.id)}">
        <div class="sq-media ${hasBack ? 'has-back' : ''}" data-open-pdp="${esc(p.id)}">
          ${chips.length ? `<div class="sq-chips">${chips.join('')}</div>` : ''}
          <img src="${esc(p.frontImg)}" alt="${esc(p.nameEn)}" class="sq-img sq-img-front" loading="lazy" decoding="async" />
          ${hasBack ? `<img src="${esc(p.backImg)}" alt="${esc(p.nameEn)} back" class="sq-img-back" loading="lazy" decoding="async" />` : ''}
          ${!isOut ? `
            <button type="button" class="sq-quick-btn" data-qa-toggle aria-label="Quick add size">+</button>
            <div class="v-qa-bar">
              ${SIZES.map((sz) => {
                const qty = Number(p.stock?.[sz] ?? 0);
                return `<button type="button" class="v-qa-sz" data-qa-add="${esc(p.id)}" data-sz="${sz}" ${qty <= 0 ? 'disabled' : ''}>${sz}</button>`;
              }).join('')}
            </div>` : ''}
          <button type="button" class="sq-fav-btn ${isWished ? 'active' : ''}" data-wish="${esc(p.id)}" aria-label="Save item">
            <svg viewBox="0 0 24 24"><path d="M12 20.2l-1.4-1.28C5.4 14.3 2 11.2 2 7.4 2 4.4 4.4 2 7.4 2c1.7 0 3.3.8 4.6 2.1A6 6 0 0116.6 2C19.6 2 22 4.4 22 7.4c0 3.8-3.4 6.9-8.6 11.52L12 20.2z"/></svg>
          </button>
        </div>
        <div class="sq-info">
          <h3 class="sq-title" data-open-pdp="${esc(p.id)}">${esc(p.nameEn)}</h3>
          <div class="sq-info-row">
            <div class="sq-prices">
              <span class="sq-price-now">${money(p.price)}.00</span>
              ${compare}
            </div>
            <div class="sq-card-swatches" aria-label="Available colors">
              ${colors.map((c) => `<span class="sq-swatch-mini" style="background:${colorToHex(c)}" title="${esc(c)}"></span>`).join('')}
            </div>
          </div>
        </div>
      </article>`;
  }

  // ---------- Homepage Sections ----------
  function renderBundleOffersStrip() {
    const el = document.getElementById('vBundleOffersGrid');
    if (!el) return;
    const tiers = getBundleTiers();
    const retail = Number(getCfg().retailPrice || 950);
    const items = [
      { n: 2, tag: 'DUO PACK', title: '2 Crewnecks', feat: true, note: `${money(tiers[2].perItem || 870)} / piece · FREE Egypt Shipping included` },
      { n: 3, tag: 'TRIO BOX', title: '3 Crewnecks · TRIO', feat: false, note: `${money(tiers[3].perItem || 833)} / piece · FREE Egypt Shipping included` },
      { n: 4, tag: 'MAX VALUE', title: '4 Crewnecks · SQUAD', feat: false, note: `${money(tiers[4].perItem || 800)} / piece · FREE Egypt Shipping included` },
    ];
    el.innerHTML = items.map((it) => {
      const t = tiers[it.n];
      return `
        <div class="v-bo-card ${it.feat ? 'featured' : ''}" data-tier-jump="${it.n}">
          <div class="v-bo-top">
            <span class="v-bo-tag">${it.tag}</span>
            <span class="v-bo-save">SAVE ${money(t.save)}</span>
          </div>
          <h3>${it.title}</h3>
          <div class="v-bo-price-row">
            <span class="v-bo-price">${money(t.price)}</span>
            <span class="v-bo-was">${money(it.n * retail)}</span>
          </div>
          <p class="v-bo-meta">${it.note}</p>
          <span class="v-bo-cta">Build ${it.n}-Pack →</span>
        </div>`;
    }).join('');
  }

  function renderShopTheLook() {
    const el = document.getElementById('sqLookGrid');
    if (!el) return;
    const prods = getProducts();
    const feat = prods.find((p) => p.id.includes('39')) || prods[0];
    const pair = prods.filter((p) => p.id !== feat?.id && !p.imagePending).slice(0, 2);
    if (!feat) return;
    el.innerHTML = `
      <div class="sq-look-hero" data-open-pdp="${esc(feat.id)}">
        <img src="${esc(feat.frontImg)}" alt="${esc(feat.nameEn)}" loading="lazy" />
        <div class="sq-look-hero-cap">
          <span>FEATURED DROP</span>
          <h3>${esc(feat.nameEn)}</h3>
          <strong>${money(feat.price)}.00 · 100% Cotton</strong>
        </div>
      </div>
      <div class="sq-look-side">
        ${pair.map((item) => `
          <div class="sq-look-card">
            <img src="${esc(item.frontImg)}" alt="${esc(item.nameEn)}" loading="lazy" data-open-pdp="${esc(item.id)}" />
            <div class="sq-look-meta">
              <strong data-open-pdp="${esc(item.id)}">${esc(item.nameEn)}</strong>
              <span>${money(item.price)}.00 · M–XXL</span>
              <button type="button" class="sq-look-add" data-qa-add="${esc(item.id)}" data-sz="L">+ Quick Add L</button>
            </div>
          </div>
        `).join('')}
        <button type="button" class="sq-look-pack-btn" data-tier-jump="2">
          <span>GET ANY 2 PIECES</span>
          <strong>LE 1,740 + FREE SHIPPING →</strong>
        </button>
      </div>
    `;
  }

  const LOOKBOOK_ITEMS = [
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-15-army.mp4',
      poster: 'assets/lookbook/reel-15-army.webp',
      tag: 'REEL · ON MODEL',
      title: 'United States Army (#15)',
      productId: 'creative-15-united-states-army',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-20-halftone.mp4',
      poster: 'assets/lookbook/reel-20-halftone.webp',
      tag: 'REEL · ON MODEL',
      title: 'Halftone Echo Face (#20)',
      productId: 'creative-20-halftone-echo-face',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-25-become.mp4',
      poster: 'assets/lookbook/reel-25-become.webp',
      tag: 'REEL · ON MODEL',
      title: 'Become Who You Were Meant To Be (#25)',
      productId: 'creative-25-become-who-you-were-meant-to-be',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-24-bad.mp4',
      poster: 'assets/lookbook/reel-24-bad.webp',
      tag: 'REEL · ON MODEL',
      title: 'BAD Distressed Face (#24)',
      productId: 'creative-24-bad-face',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-gothic-cross.mp4',
      poster: 'assets/lookbook/reel-gothic-cross.webp',
      tag: 'REEL · ON MODEL',
      title: 'White Gothic Cross Fit Check',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-staircase.mp4',
      poster: 'assets/lookbook/reel-staircase.webp',
      tag: 'REEL · ON MODEL',
      title: 'Street Staircase Lookbook',
    },
    {
      type: 'video',
      cat: 'video',
      src: 'assets/lookbook/reel-creative-motion.mp4',
      poster: 'assets/lookbook/reel-creative-motion.webp',
      tag: 'REEL · ON MODEL',
      title: 'CREATIVE Fit Motion',
    },
    {
      type: 'image',
      cat: 'review',
      src: 'assets/lookbook/rev-elbard-feedback.webp',
      tag: 'CUSTOMER FEEDBACK',
      title: 'El Bard Arabic Lyric (#9)',
      productId: 'creative-09-el-bard-arabic',
    },
    {
      type: 'image',
      cat: 'review',
      src: 'assets/lookbook/rev-spider-fit.webp',
      tag: 'CUSTOMER FIT',
      title: 'Red Spider Web (#5)',
      productId: 'creative-05-red-spider-web',
    },
    {
      type: 'image',
      cat: 'review',
      src: 'assets/lookbook/rev-elbard-detail.webp',
      tag: 'CUSTOMER SHOT',
      title: 'El Bard Back Print Detail',
      productId: 'creative-09-el-bard-arabic',
    },
    {
      type: 'image',
      cat: 'review',
      src: 'assets/lookbook/rev-packaging.webp',
      tag: 'PACKAGING',
      title: 'Official CREATIVE STORE Bag',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-exiled-night.webp',
      tag: 'NIGHT SHOOT',
      title: 'Exiled — The Crown Died First',
      productId: 'creative-06-exiled-crown',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-18-film.webp',
      tag: 'FILM FRAME',
      title: 'Creative 18 Jersey (#28)',
      productId: 'creative-28-creative-18-jersey',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-street-lineup.webp',
      tag: 'STREET DROP',
      title: 'Creative 18 & Exiled Lineup',
      productId: 'creative-28-creative-18-jersey',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-night-session.webp',
      tag: 'STREET DROP',
      title: 'Night Session Drop Shot',
      productId: 'creative-28-creative-18-jersey',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-elbard-front.webp',
      tag: 'SHOWROOM',
      title: 'El Bard Front (#9)',
      productId: 'creative-09-el-bard-arabic',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-elbard-back.webp',
      tag: 'SHOWROOM',
      title: 'El Bard Back Print (#9)',
      productId: 'creative-09-el-bard-arabic',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-abyusif-front.webp',
      tag: 'SHOWROOM',
      title: 'Abyusif XX Front (#13)',
      productId: 'creative-13-abyusif-xx',
    },
    {
      type: 'image',
      cat: 'lookbook',
      src: 'assets/lookbook/lb-abyusif-back.webp',
      tag: 'SHOWROOM',
      title: 'Abyusif XX Back Print (#13)',
      productId: 'creative-13-abyusif-xx',
    },
  ];

  let lookbookFilter = 'all';
  let lookbookLbIdx = 0;
  let lookbookTabsBound = false;
  let lookbookLbBound = false;

  function getFilteredLookbook() {
    if (lookbookFilter === 'all') return LOOKBOOK_ITEMS;
    return LOOKBOOK_ITEMS.filter((x) => x.cat === lookbookFilter);
  }

  function renderLookbookLightbox() {
    const list = getFilteredLookbook();
    const item = list[lookbookLbIdx];
    const media = document.getElementById('sqLbMedia');
    const kicker = document.getElementById('sqLbKicker');
    const title = document.getElementById('sqLbTitle');
    const muteBtn = document.getElementById('sqLbMuteBtn');
    const shopBtn = document.getElementById('sqLbShopBtn');
    if (!item || !media) return;

    if (item.type === 'video') {
      media.innerHTML = `<video src="${esc(item.src)}" autoplay loop muted playsinline controls></video>`;
      if (muteBtn) {
        muteBtn.hidden = false;
        muteBtn.textContent = 'Unmute';
      }
    } else {
      media.innerHTML = `<img src="${esc(item.src)}" alt="${esc(item.title)}" />`;
      if (muteBtn) muteBtn.hidden = true;
    }
    if (kicker) kicker.textContent = `${item.tag} · ${lookbookLbIdx + 1} / ${list.length}`;
    if (title) title.textContent = item.title;
    if (shopBtn) {
      if (item.productId) {
        shopBtn.hidden = false;
        shopBtn.dataset.pid = item.productId;
      } else {
        shopBtn.hidden = true;
        delete shopBtn.dataset.pid;
      }
    }
  }

  function closeLookbookLightbox() {
    const lb = document.getElementById('sqLookLightbox');
    const media = document.getElementById('sqLbMedia');
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    if (media) media.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openLookbookLightbox(idx) {
    const lb = document.getElementById('sqLookLightbox');
    if (!lb) return;
    const list = getFilteredLookbook();
    if (!list.length) return;
    lookbookLbIdx = (idx + list.length) % list.length;
    renderLookbookLightbox();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (!lookbookLbBound) {
      lookbookLbBound = true;
      lb.querySelectorAll('[data-lb-close]').forEach((b) => b.addEventListener('click', closeLookbookLightbox));
      document.getElementById('sqLbPrev')?.addEventListener('click', () => {
        const cur = getFilteredLookbook();
        lookbookLbIdx = (lookbookLbIdx - 1 + cur.length) % cur.length;
        renderLookbookLightbox();
      });
      document.getElementById('sqLbNext')?.addEventListener('click', () => {
        const cur = getFilteredLookbook();
        lookbookLbIdx = (lookbookLbIdx + 1) % cur.length;
        renderLookbookLightbox();
      });
      document.getElementById('sqLbMuteBtn')?.addEventListener('click', (e) => {
        const v = document.querySelector('#sqLbMedia video');
        if (!v) return;
        v.muted = !v.muted;
        e.currentTarget.textContent = v.muted ? 'Unmute' : 'Mute';
      });
      document.getElementById('sqLbShopBtn')?.addEventListener('click', (e) => {
        const pid = e.currentTarget.dataset.pid;
        closeLookbookLightbox();
        if (pid) openProductWithTransition(pid);
      });
      document.addEventListener('keydown', (ev) => {
        if (!lb.classList.contains('open')) return;
        if (ev.key === 'Escape') closeLookbookLightbox();
        else if (ev.key === 'ArrowRight') {
          const cur = getFilteredLookbook();
          lookbookLbIdx = (lookbookLbIdx + 1) % cur.length;
          renderLookbookLightbox();
        } else if (ev.key === 'ArrowLeft') {
          const cur = getFilteredLookbook();
          lookbookLbIdx = (lookbookLbIdx - 1 + cur.length) % cur.length;
          renderLookbookLightbox();
        }
      });
    }
  }

  function renderOnModel() {
    const track = document.getElementById('sqModelTrack');
    if (!track) return;
    if (!lookbookTabsBound) {
      lookbookTabsBound = true;
      document.querySelectorAll('#sqLookTabs [data-lb-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          lookbookFilter = btn.dataset.lbFilter || 'all';
          document.querySelectorAll('#sqLookTabs [data-lb-filter]').forEach((b) => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          track.scrollLeft = 0;
          renderOnModel();
        });
      });
    }

    const list = getFilteredLookbook();
    track.innerHTML = list.map((it, idx) => `
      <article class="sq-model-card ${it.type === 'video' ? 'video-card' : ''}" data-lb-idx="${idx}" tabindex="0" role="button" aria-label="${esc(it.title)}">
        ${it.type === 'video'
          ? `<video class="sq-lazy-video" data-src="${esc(it.src)}" poster="${esc(it.poster || '')}" muted loop playsinline preload="none"></video><span class="sq-lb-badge">REEL</span>`
          : `<img src="${esc(it.src)}" alt="${esc(it.title)}" loading="lazy" decoding="async" />${it.cat === 'review' ? '<span class="sq-lb-badge review">REVIEW</span>' : ''}`}
        <div class="sq-model-cap">
          <span>${esc(it.tag)}</span>
          <strong>${esc(it.title)}</strong>
        </div>
      </article>`).join('');

    // Lazy-attach and auto-play lookbook videos ONLY when visible (0 KB video download on initial load)
    const vids = track.querySelectorAll('video.sq-lazy-video');
    if (vids.length) {
      if (window._sqLbObserver) window._sqLbObserver.disconnect();
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            const v = entry.target;
            if (entry.isIntersecting) {
              if (!v.getAttribute('src') && v.dataset.src) {
                v.src = v.dataset.src;
                v.load();
              }
              if (!prefersReducedMotion()) {
                v.play().catch(() => {});
              }
            } else if (!v.paused) {
              v.pause();
            }
          });
        }, { rootMargin: '160px 120px', threshold: 0.15 });
        vids.forEach((v) => obs.observe(v));
        window._sqLbObserver = obs;
      } else {
        vids.forEach((v) => {
          if (v.dataset.src) v.src = v.dataset.src;
        });
      }
    }

    track.querySelectorAll('[data-lb-idx]').forEach((card) => {
      const open = () => openLookbookLightbox(Number(card.dataset.lbIdx) || 0);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderReviewsSection() {
    const el = document.getElementById('sqReviewsGrid');
    if (!el) return;
    const revs = getReviews();
    if (!revs.length) {
      el.innerHTML = `
        <article class="sq-rev-card">
          <span class="sq-rev-tag">VERIFIED STORE POLICY</span>
          <h3>Inspect Before You Pay</h3>
          <p>Open your package at delivery across all 27 Egyptian governorates. Pay Cash on Delivery only when you're happy with the piece.</p>
        </article>
        <article class="sq-rev-card">
          <span class="sq-rev-tag">100% COTTON</span>
          <h3>Heavyweight Made in Egypt</h3>
          <p>Built with breathable 100% cotton and boxy drop-shoulder cuts in sizes M–XXL. Check our exact centimeter size chart anytime.</p>
        </article>
        <article class="sq-rev-card">
          <span class="sq-rev-tag">@CREATIVESTORE_EG</span>
          <h3>Community Reviews Coming Soon</h3>
          <p>Real buyer reviews sync here directly once connected via Shopify. Tag your fit on Instagram to be featured.</p>
        </article>
      `;
      return;
    }
    el.innerHTML = revs.map((r) => `
      <article class="sq-rev-card">
        <span class="sq-rev-tag">${esc(r.item || 'CREATIVE®')}</span>
        <p>${esc(r.en || '')}</p>
        <strong>${esc(r.name || '')}</strong>
      </article>
    `).join('');
  }

  let igLoadedOnce = false;
  async function renderInstagramGrid() {
    const el = document.getElementById('sqIgGrid');
    if (!el || igLoadedOnce) return;
    igLoadedOnce = true;

    const renderFallbackEmbed = () => {
      el.classList.add('is-embed-fallback');
      el.innerHTML = `<iframe class="sq-ig-embed-frame" src="https://www.instagram.com/creativestore_eg/embed/" title="@creativestore_eg Instagram feed" loading="lazy" scrolling="no" allowtransparency="true"></iframe>`;
    };

    try {
      const res = await fetch('/api/instagram');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const posts = Array.isArray(data?.posts) ? data.posts : [];
      if (!posts.length) {
        renderFallbackEmbed();
        return;
      }
      el.classList.remove('is-embed-fallback');
      el.innerHTML = posts.slice(0, 6).map((post) => {
        const label = post.caption ? post.caption.replace(/\s+/g, ' ').slice(0, 80) : '@creativestore_eg';
        return `
          <a href="${esc(post.url)}" target="_blank" rel="noopener noreferrer" class="sq-ig-tile" aria-label="${esc(label)}">
            <img src="${esc(post.image)}" alt="${esc(label)}" loading="lazy" decoding="async" />
            ${post.isVideo ? '<span class="sq-ig-vid" aria-hidden="true">▶</span>' : ''}
            <span class="sq-ig-hover">${esc(post.isVideo ? 'Watch Reel ↗' : 'View Post ↗')}</span>
          </a>
        `;
      }).join('');
    } catch {
      renderFallbackEmbed();
    }
  }

  function renderHome() {
    renderCatalog();
    renderOnModel();
    renderInstagramGrid();
    renderBundleOffersStrip();
  }

  function renderCatalog() {
    const all = getProducts();
    const inCnt = all.filter((p) => totalStock(p) > 0).length;
    const outCnt = all.length - inCnt;
    const fi = document.getElementById('fpInCount');
    const fo = document.getElementById('fpOutCount');
    if (fi) fi.textContent = String(inCnt);
    if (fo) fo.textContent = String(outCnt);

    let list = [...all];
    if (activeFilter === 'new') list = list.filter((p) => p.isNew);
    else if (activeFilter !== 'all') list = list.filter((p) => (p.category || []).includes(activeFilter));

    if (filterInStock && !filterOutStock) list = list.filter((p) => totalStock(p) > 0);
    else if (filterOutStock && !filterInStock) list = list.filter((p) => totalStock(p) <= 0);

    if (filterSizes.length) {
      list = list.filter((p) => filterSizes.some((sz) => Number(p.stock?.[sz] ?? 0) > 0));
    }
    if (filterMinPrice !== null && !Number.isNaN(filterMinPrice)) {
      list = list.filter((p) => Number(p.price) >= filterMinPrice);
    }
    if (filterMaxPrice !== null && !Number.isNaN(filterMaxPrice)) {
      list = list.filter((p) => Number(p.price) <= filterMaxPrice);
    }

    if (activeSort === 'new') list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    else if (activeSort === 'low-stock') list.sort((a, b) => (totalStock(a) || 999) - (totalStock(b) || 999));
    else if (activeSort === 'az') list.sort((a, b) => String(a.nameEn).localeCompare(String(b.nameEn)));
    else if (activeSort === 'za') list.sort((a, b) => String(b.nameEn).localeCompare(String(a.nameEn)));
    else list.sort((a, b) => (a.featured || 99) - (b.featured || 99));

    const grid = document.getElementById('vCatalogGrid');
    if (grid) {
      grid.className = `sq-grid cols-${gridCols}`;
      grid.innerHTML = list.length
        ? list.map(productCardHTML).join('')
        : `<div style="grid-column:1/-1;text-align:center;padding:56px 16px;color:var(--text-muted);">No crewnecks match these filters. <button type="button" id="emptyClearFilterBtn" style="color:#000;text-decoration:underline;margin-left:6px;">Clear filters</button></div>`;
      document.getElementById('emptyClearFilterBtn')?.addEventListener('click', clearAllFilters);
    }

    const count = document.getElementById('vCountLbl');
    if (count) count.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'}`;

    const h1 = document.getElementById('sqCollectionTitle');
    if (h1) h1.innerHTML = `${esc(FILTER_TITLES[activeFilter] || 'CREWNECKS')}<sup id="sqSupCount">${list.length}</sup>`;

    document.querySelectorAll('.sq-nav-link[data-mega-filter]').forEach((btn) => {
      btn.classList.toggle('active', currentView === 'overview' && btn.dataset.megaFilter === activeFilter);
    });
    document.querySelectorAll('.sq-vbtn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.cols) === gridCols);
    });
  }

  function clearAllFilters() {
    activeFilter = 'all';
    filterInStock = false;
    filterOutStock = false;
    filterSizes = [];
    filterMinPrice = null;
    filterMaxPrice = null;
    const allRadio = document.querySelector('input[name="fpCat"][value="all"]');
    if (allRadio) allRadio.checked = true;
    const fi = document.getElementById('fpInStock');
    const fo = document.getElementById('fpOutStock');
    const mn = document.getElementById('fpMinPrice');
    const mx = document.getElementById('fpMaxPrice');
    if (fi) fi.checked = false;
    if (fo) fo.checked = false;
    if (mn) mn.value = '';
    if (mx) mx.value = '';
    document.querySelectorAll('.sq-fpsz').forEach((b) => b.classList.remove('active'));
    renderCatalog();
  }

  // ---------- Exact 3-Column Statiq Product Detail Page (PDP) ----------
  let pdpSlideIdx = 0;
  function renderPDP(productId) {
    const root = document.getElementById('vProductRoot');
    const p = getProducts().find((x) => x.id === productId) || getProducts()[0];
    if (!root || !p) return;

    pdpSlideIdx = 0;
    const firstAvail = SIZES.find((sz) => Number(p.stock?.[sz] ?? 0) > 0) || 'L';
    if (Number(p.stock?.[pdpSelectedSize] ?? 0) <= 0) pdpSelectedSize = firstAvail;

    const stockSum = totalStock(p);
    const isOut = stockSum <= 0;
    const isWished = wishlist.includes(p.id);
    const hasDiscount = p.compareAt && Number(p.compareAt) > Number(p.price);
    const colors = getColorList(p);
    pdpSelectedColor = colors[0];
    const galleryImgs = [{ src: p.frontImg, label: 'Front', color: colors[0] }];
    if (p.backImg) galleryImgs.push({ src: p.backImg, label: 'Back', color: colors[0] });
    if (p.colorImages && typeof p.colorImages === 'object') {
      Object.entries(p.colorImages).forEach(([cName, cSrc]) => {
        if (cSrc && !galleryImgs.some((g) => g.src === cSrc)) {
          galleryImgs.push({ src: cSrc, label: cName, color: cName });
        }
      });
    }
    const wearWith = getProducts().find((x) => x.id !== p.id && !x.imagePending && totalStock(x) > 0) || getProducts().find((x) => x.id !== p.id && totalStock(x) > 0);
    const completeLook = getProducts().filter((x) => x.id !== p.id && x.id !== wearWith?.id && !x.imagePending).slice(0, 2);
    const moreItems = getProducts().filter((x) => x.id !== p.id).slice(0, 4);
    const sizeNames = { M: 'Medium', L: 'Large', XL: 'XL', XXL: 'XXL' };
    const catLabel = (p.category?.[0] || 'crewnecks').replace('-', ' & ').replace(/\b\w/g, (c) => c.toUpperCase());
    const tracked = p.inventoryTracked !== false;

    root.innerHTML = `
      <div class="sq-pdp-shell">
        <div class="sq-pdp-3col">
          <!-- LEFT STICKY COLUMN -->
          <div class="sq-pdp-left">
            <div class="sq-pdp-back-wrap">
              <button type="button" class="sq-pdp-back" data-nav="overview">← Back</button>
              <div class="sq-pdp-crumb" style="margin-top:12px;">
                <button type="button" data-nav="overview">Shop</button>
                <span>/</span>
                <button type="button" data-mega-filter="${esc(p.category?.[0] || 'all')}">${esc(catLabel)}</button>
                <span>/</span>
                <span class="sq-crumb-cur">${esc(p.nameEn)}</span>
              </div>
            </div>

            <div class="sq-pdp-specs-block">
              <ul class="sq-pdp-specs">
                <li>100% Cotton · Made in Egypt</li>
                <li>${esc(p.gsm || '420 GSM')} brushed fleece</li>
                <li>${esc(p.printEn || 'High-density streetwear print')}</li>
                <li>Inspection on delivery · Cash on Delivery</li>
              </ul>
            </div>

            <p class="sq-pdp-fitnote">
              Measurements: M 70×58 · L 72×60 · XL 72×62 · XXL 75×64 cm. For the best fit, compare with a similar item.
            </p>

            ${wearWith ? `
              <div class="sq-pdp-wiw-block">
                <div class="sq-wiw-title">Wear it with</div>
                <div class="sq-wiw-card">
                  <img src="${esc(wearWith.frontImg)}" alt="${esc(wearWith.nameEn)}" class="sq-wiw-img" data-open-pdp="${esc(wearWith.id)}" />
                  <div class="sq-wiw-meta">
                    <strong data-open-pdp="${esc(wearWith.id)}">${esc(wearWith.nameEn)}</strong>
                    <span>${money(wearWith.price)}.00</span>
                    <select class="sq-wiw-sel" id="wiwSizeSel" aria-label="Select size">
                      ${SIZES.filter((s) => Number(wearWith.stock?.[s] ?? 0) > 0).map((s) => `<option value="${s}">${sizeNames[s] || s}</option>`).join('')}
                    </select>
                  </div>
                  <button type="button" class="sq-wiw-add" id="wiwAddBtn" data-id="${esc(wearWith.id)}" aria-label="Add pairing">+</button>
                </div>
              </div>` : ''}

            <div class="sq-pdp-links">
              <button type="button" id="pdpSizeGuideBtn">Size guide</button>
              <button type="button" id="pdpShippingBtn">Shipping &amp; returns</button>
            </div>
          </div>

          <!-- CENTER PURE WHITE STAGE GALLERY + CAROUSEL + LOUPE -->
          <div class="sq-pdp-center">
            <div class="sq-stage-wrap" id="sqStageWrap">
              ${galleryImgs.length > 1 ? `<button type="button" class="sq-stage-arrow left" id="sqStagePrev" aria-label="Previous photo">←</button>` : ''}
              <img src="${esc(galleryImgs[0].src)}" alt="${esc(p.nameEn)}" class="sq-stage-img" id="sqStageImg" />
              <div class="sq-loupe" id="sqLoupe" aria-hidden="true"></div>
              ${galleryImgs.length > 1 ? `<button type="button" class="sq-stage-arrow" id="sqStageNext" aria-label="Next photo">→</button>` : ''}
            </div>
            <div class="sq-stage-dots">
              <span id="sqSlideNum">1 / ${galleryImgs.length}</span>
              ${galleryImgs.map((_, i) => `<button type="button" class="sq-sdot ${i === 0 ? 'active' : ''}" data-sidx="${i}" aria-label="Photo ${i + 1}"></button>`).join('')}
            </div>
          </div>

          <!-- RIGHT STICKY BUY BOX -->
          <div class="sq-pdp-right">
            <div class="sq-pdp-title-block">
              <h1 class="sq-pdp-title">${esc(p.nameEn)}</h1>
            </div>

            <div class="sq-pdp-price-block">
              <div class="sq-pdp-price">
                <span>${money(p.price)}.00</span>
                ${hasDiscount ? `<span class="was">${money(p.compareAt)}.00</span>` : ''}
              </div>
              <div class="sq-pdp-offer-note">2 pieces LE 1,740 + Free Shipping · COD</div>
            </div>

            <div class="sq-pdp-opts-block" style="display:flex;flex-direction:column;gap:18px;">
              <div>
                <div class="sq-opt-lbl">Color <strong id="pdpColorLbl">${esc(pdpSelectedColor)}</strong></div>
                <div class="sq-color-row">
                  ${colors.map((c, ci) => `<button type="button" class="sq-color-dot ${ci === 0 ? 'active' : ''}" data-pdp-color="${esc(c)}" style="background:${colorToHex(c)}" title="${esc(c)}" aria-label="Color ${esc(c)}"></button>`).join('')}
                </div>
              </div>
              <div>
                <div class="sq-opt-lbl">Size <strong id="pdpSzLbl">${isOut ? 'Sold out' : (sizeNames[pdpSelectedSize] || pdpSelectedSize)}</strong></div>
                <div class="sq-sz-grid" id="pdpSzGrid">
                  ${SIZES.map((sz) => {
                    const qty = Number(p.stock?.[sz] ?? 0);
                    return `<button type="button" class="sq-sz-pill ${sz === pdpSelectedSize && qty > 0 ? 'active' : ''}" data-pdp-sz="${sz}" ${qty <= 0 ? 'disabled' : ''}>${sz}</button>`;
                  }).join('')}
                </div>
                ${tracked && !isOut && Number(p.stock?.[pdpSelectedSize] ?? 0) <= 3
                  ? `<div class="v-pdp-stock-hint" style="margin-top:8px;">Only ${p.stock[pdpSelectedSize]} left in ${pdpSelectedSize}</div>`
                  : `<div class="v-pdp-stock-hint ok" style="margin-top:8px;">Available · Inspect on delivery</div>`}
              </div>
            </div>

            <div class="sq-pdp-cta-block" style="display:flex;flex-direction:column;gap:12px;">
              <div class="sq-pdp-cta-row">
                <button type="button" class="sq-pdp-atc pill" id="pdpAddBtn" ${isOut ? 'disabled' : ''}>
                  ${isOut ? 'Sold out' : 'Add to bag'}
                </button>
                <button type="button" class="sq-pdp-fav-sq ${isWished ? 'active' : ''}" data-wish="${esc(p.id)}" aria-label="Save to favorites">
                  <svg viewBox="0 0 24 24"><path d="M12 20.2l-1.4-1.28C5.4 14.3 2 11.2 2 7.4 2 4.4 4.4 2 7.4 2c1.7 0 3.3.8 4.6 2.1A6 6 0 0116.6 2C19.6 2 22 4.4 22 7.4c0 3.8-3.4 6.9-8.6 11.52L12 20.2z"/></svg>
                </button>
              </div>
              <button type="button" class="sq-pdp-bundle-line" data-nav="bundle">
                2-Pack LE 1,740 + Free Ship · 3-Pack LE 2,500 · 4-Pack LE 3,200 →
              </button>
            </div>
          </div>
        </div>

        ${completeLook.length ? `
          <section class="sq-pdp-complete">
            <div class="sq-sec-head">
              <div>
                <h2>COMPLETE THE LOOK</h2>
                <span class="sq-sec-sub">Add any second piece to unlock LE 1,740 + Free Shipping</span>
              </div>
            </div>
            <div class="sq-complete-grid">
              ${completeLook.map((item) => `
                <div class="sq-complete-card">
                  <img src="${esc(item.frontImg)}" alt="${esc(item.nameEn)}" loading="lazy" data-open-pdp="${esc(item.id)}" />
                  <div>
                    <strong data-open-pdp="${esc(item.id)}">${esc(item.nameEn)}</strong>
                    <span>${money(item.price)}.00 · 100% Cotton</span>
                    <button type="button" class="sq-look-add" data-qa-add="${esc(item.id)}" data-sz="${esc(pdpSelectedSize)}">+ Add (${esc(pdpSelectedSize)})</button>
                  </div>
                </div>`).join('')}
            </div>
          </section>` : ''}

        <!-- MORE FROM THE DROP (4-COL GRID) -->
        <section class="sq-pdp-more">
          <h2>More from the drop</h2>
          <div class="v-grid-4">${moreItems.map(productCardHTML).join('')}</div>
        </section>
      </div>

      <!-- Sticky Mobile Buy Bar -->
      <div class="sq-buy-bar">
        <div>
          <strong>${esc(p.nameEn)}</strong>
          <span id="pdpMobMeta">${money(p.price)}.00 · ${esc(pdpSelectedSize)}</span>
        </div>
        <button type="button" id="pdpMobAddBtn" ${isOut ? 'disabled' : ''}>${isOut ? 'Sold out' : 'Add to bag'}</button>
      </div>
    `;

    // Slide switcher (front/back + swipe)
    const setSlide = (idx) => {
      if (!galleryImgs.length) return;
      pdpSlideIdx = (idx + galleryImgs.length) % galleryImgs.length;
      const img = document.getElementById('sqStageImg');
      const num = document.getElementById('sqSlideNum');
      if (img) img.src = galleryImgs[pdpSlideIdx].src;
      if (num) num.textContent = `${pdpSlideIdx + 1} / ${galleryImgs.length}`;
      root.querySelectorAll('.sq-sdot').forEach((d, i) => d.classList.toggle('active', i === pdpSlideIdx));
      const loupe = document.getElementById('sqLoupe');
      if (loupe) loupe.style.backgroundImage = `url('${galleryImgs[pdpSlideIdx].src}')`;
    };
    document.getElementById('sqStageNext')?.addEventListener('click', (e) => {
      e.stopPropagation();
      setSlide(pdpSlideIdx + 1);
    });
    document.getElementById('sqStagePrev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      setSlide(pdpSlideIdx - 1);
    });
    root.querySelectorAll('.sq-sdot').forEach((d) => {
      d.addEventListener('click', () => setSlide(Number(d.dataset.sidx)));
    });

    // Interactive Circular Glass Magnifying Loupe + Touch Swipe
    const wrap = document.getElementById('sqStageWrap');
    const loupe = document.getElementById('sqLoupe');
    if (wrap && loupe) {
      let loupeActive = false;
      let touchX = 0;
      const updateLoupe = (ev) => {
        const rect = wrap.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, ev.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, ev.clientY - rect.top));
        const zoom = 2.15;
        loupe.style.left = `${x}px`;
        loupe.style.top = `${y}px`;
        loupe.style.backgroundImage = `url('${galleryImgs[pdpSlideIdx].src}')`;
        loupe.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
        loupe.style.backgroundPosition = `${-(x * zoom - 98)}px ${-(y * zoom - 98)}px`;
      };
      wrap.addEventListener('click', (ev) => {
        if (window.innerWidth < 990) return;
        loupeActive = !loupeActive;
        wrap.classList.toggle('loupe-on', loupeActive);
        if (loupeActive) updateLoupe(ev);
      });
      wrap.addEventListener('mousemove', (ev) => {
        if (loupeActive) updateLoupe(ev);
      });
      wrap.addEventListener('mouseleave', () => {
        loupeActive = false;
        wrap.classList.remove('loupe-on');
      });
      wrap.addEventListener('touchstart', (ev) => { touchX = ev.changedTouches[0]?.clientX || 0; }, { passive: true });
      wrap.addEventListener('touchend', (ev) => {
        const dx = (ev.changedTouches[0]?.clientX || 0) - touchX;
        if (Math.abs(dx) > 42 && galleryImgs.length > 1) setSlide(pdpSlideIdx + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    // Color swatch selector
    root.querySelectorAll('[data-pdp-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pdpSelectedColor = btn.dataset.pdpColor;
        root.querySelectorAll('[data-pdp-color]').forEach((b) => b.classList.toggle('active', b === btn));
        const cl = document.getElementById('pdpColorLbl');
        if (cl) cl.textContent = pdpSelectedColor;
        const cImg = p.colorImages?.[pdpSelectedColor];
        if (cImg) {
          const matchIdx = galleryImgs.findIndex((g) => g.src === cImg);
          if (matchIdx >= 0) {
            setSlide(matchIdx);
          } else {
            const img = document.getElementById('sqStageImg');
            if (img) img.src = cImg;
            const lp = document.getElementById('sqLoupe');
            if (lp) lp.style.backgroundImage = `url('${cImg}')`;
          }
        }
      });
    });

    // Size selector
    root.querySelectorAll('[data-pdp-sz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pdpSelectedSize = btn.dataset.pdpSz;
        root.querySelectorAll('[data-pdp-sz]').forEach((b) => b.classList.toggle('active', b === btn));
        const lbl = document.getElementById('pdpSzLbl');
        if (lbl) lbl.textContent = sizeNames[pdpSelectedSize] || pdpSelectedSize;
        const mm = document.getElementById('pdpMobMeta');
        if (mm) mm.textContent = `${money(p.price)}.00 · ${pdpSelectedSize}`;
      });
    });

    // Wear it with quick add
    document.getElementById('wiwAddBtn')?.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      const sz = document.getElementById('wiwSizeSel')?.value || 'L';
      addToCart(id, sz);
    });

    const doAdd = () => { if (!isOut) addToCart(p.id, pdpSelectedSize, pdpSelectedColor); };
    document.getElementById('pdpAddBtn')?.addEventListener('click', doAdd);
    document.getElementById('pdpMobAddBtn')?.addEventListener('click', doAdd);
    document.getElementById('pdpSizeGuideBtn')?.addEventListener('click', openSizeGuideModal);
    document.getElementById('pdpShippingBtn')?.addEventListener('click', () => {
      document.getElementById('shippingModal')?.classList.add('open');
    });
  }

  // ---------- 1-Second 4-Font Graffiti Product Transition Overlay ----------
  function openProductWithTransition(productId) {
    if (!productId) return;
    if (prefersReducedMotion()) {
      switchView('product', productId);
      return;
    }
    const overlay = document.getElementById('sqTransOverlay');
    const word = document.getElementById('sqTransWord');
    if (!overlay || !word) {
      switchView('product', productId);
      return;
    }
    if (transActive) return;
    transActive = true;
    const wfClasses = ['wf-0', 'wf-1', 'wf-2', 'wf-3'];
    let step = 0;
    word.classList.remove(...wfClasses, 'stamp-in');
    word.classList.add(wfClasses[0]);
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');

    const cycle = setInterval(() => {
      step += 1;
      if (step < wfClasses.length) {
        word.classList.remove(...wfClasses, 'stamp-in');
        word.classList.add(wfClasses[step]);
        void word.offsetWidth;
        word.classList.add('stamp-in');
      }
    }, 235);

    setTimeout(() => {
      clearInterval(cycle);
      switchView('product', productId);
      setTimeout(() => {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
        transActive = false;
      }, 160);
    }, 960);
  }

  // ---------- Graffiti Intro Splash Overlay (cycles 4 graffiti fonts) ----------
  (function initSplash() {
    const splash = document.getElementById('sqSplash');
    const logo = document.getElementById('sqSplashLogo');
    if (!splash) return;
    const force = new URLSearchParams(location.search).get('intro') === '1';
    let seen = false;
    try { seen = sessionStorage.getItem('cr_splash_seen_v2') === '1'; } catch {}
    if (seen && !force) {
      splash.classList.add('hidden');
      return;
    }
    const wfClasses = ['wf-0', 'wf-1', 'wf-2', 'wf-3'];
    let wfI = 0;
    let wfTimer = null;
    if (logo && !prefersReducedMotion()) {
      wfTimer = setInterval(() => {
        logo.classList.remove(...wfClasses);
        wfI = (wfI + 1) % wfClasses.length;
        logo.classList.add(wfClasses[wfI]);
      }, 380);
    }
    const dismiss = () => {
      if (wfTimer) clearInterval(wfTimer);
      splash.classList.add('hidden');
      try { sessionStorage.setItem('cr_splash_seen_v2', '1'); } catch {}
    };
    splash.addEventListener('click', dismiss);
    document.getElementById('sqSplashEnter')?.addEventListener('click', (e) => {
      e.stopPropagation();
      dismiss();
    });
    setTimeout(dismiss, prefersReducedMotion() ? 900 : 2200);
  })();

  // ---------- Wishlist ----------
  function toggleWish(id) {
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter((x) => x !== id);
      toast('Removed from saved');
    } else {
      wishlist.push(id);
      toast('Saved to wishlist ♥');
    }
    writeJSON('cr_wish_v2', wishlist);
    updateBadges();
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((b) => b.classList.toggle('active', wishlist.includes(id)));
    if (currentView === 'wishlist') renderWishlist();
  }

  // ---------- Dedicated All Items Page ----------
  let allItemsCat = 'all';
  let allItemsSort = 'featured';
  let allItemsQuery = '';
  let allItemsBound = false;

  function renderAllItems() {
    const grid = document.getElementById('allItemsGrid');
    if (!grid) return;

    if (!allItemsBound) {
      allItemsBound = true;
      document.getElementById('allItemsSearch')?.addEventListener('input', (e) => {
        allItemsQuery = (e.target.value || '').trim().toLowerCase();
        renderAllItems();
      });
      document.getElementById('allItemsSort')?.addEventListener('change', (e) => {
        allItemsSort = e.target.value || 'featured';
        renderAllItems();
      });
      document.querySelectorAll('#allItemsCats [data-all-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          allItemsCat = btn.dataset.allCat || 'all';
          document.querySelectorAll('#allItemsCats [data-all-cat]').forEach((b) => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          renderAllItems();
        });
      });
    }

    const all = getProducts();
    let list = [...all];
    if (allItemsCat !== 'all') {
      list = list.filter((p) => (p.category || []).includes(allItemsCat));
    }
    if (allItemsQuery) {
      list = list.filter((p) => {
        const hay = `${p.nameEn || ''} ${p.nameAr || ''} ${p.sku || ''} ${(p.category || []).join(' ')}`.toLowerCase();
        return hay.includes(allItemsQuery);
      });
    }

    if (allItemsSort === 'az') list.sort((a, b) => (a.nameEn || '').localeCompare(b.nameEn || ''));
    else if (allItemsSort === 'za') list.sort((a, b) => (b.nameEn || '').localeCompare(a.nameEn || ''));
    else if (allItemsSort === 'new') list.sort((a, b) => (b.category?.includes('new') ? 1 : 0) - (a.category?.includes('new') ? 1 : 0));

    grid.className = `sq-grid cols-${gridCols}`;
    document.querySelectorAll('.sq-vbtn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.cols) === gridCols);
    });

    const sup = document.getElementById('allItemsSup');
    const cnt = document.getElementById('allItemsCount');
    if (sup) sup.textContent = String(list.length);
    if (cnt) cnt.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'}`;

    grid.innerHTML = list.length
      ? list.map(productCardHTML).join('')
      : `<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:3rem;"><strong>No matching items found</strong><p style="color:var(--text-muted);font-size:0.86rem;margin:0.4rem 0 1rem;">Try clearing your search or choosing another category.</p><button type="button" class="btn btn-primary btn-sm" id="allItemsResetBtn">Reset Filters</button></div>`;

    document.getElementById('allItemsResetBtn')?.addEventListener('click', () => {
      allItemsCat = 'all';
      allItemsQuery = '';
      const s = document.getElementById('allItemsSearch');
      if (s) s.value = '';
      document.querySelectorAll('#allItemsCats [data-all-cat]').forEach((b) => {
        const on = b.dataset.allCat === 'all';
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderAllItems();
    });
  }

  function renderWishlist() {
    const grid = document.getElementById('wishlistGrid');
    if (!grid) return;
    const list = getProducts().filter((p) => wishlist.includes(p.id));
    grid.innerHTML = list.length
      ? list.map(productCardHTML).join('')
      : `<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:3rem;"><strong>No saved crewnecks yet</strong><p style="color:var(--text-muted);font-size:0.86rem;margin:0.4rem 0 1rem;">Tap the heart icon on any piece to save it here.</p><button type="button" class="btn btn-primary btn-sm" data-mega-filter="all">Explore Drop</button></div>`;
  }

  // ---------- Cart & Drawer ----------
  function updateBadges() {
    const { qty } = cartTotals();
    const bc = document.getElementById('topBagCount');
    const wc = document.getElementById('sideWishCount');
    if (bc) {
      bc.textContent = String(qty);
      bc.dataset.zero = qty > 0 ? 'false' : 'true';
    }
    if (wc) {
      wc.textContent = String(wishlist.length);
      wc.dataset.zero = wishlist.length > 0 ? 'false' : 'true';
    }
  }

  function addToCart(productId, size, colorName) {
    const p = getProducts().find((x) => x.id === productId);
    if (!p) return;
    const chosenColor = colorName || getColorList(p)[0];
    const existing = cart.find((it) => !it.custom && it.id === productId && it.size === size && (it.colorName || chosenColor) === chosenColor);
    if (existing) existing.qty = (existing.qty || 1) + 1;
    else cart.push({
      custom: false,
      id: p.id,
      sku: p.sku || 'CR',
      name: p.nameEn,
      colorName: chosenColor,
      price: Number(p.price || 950),
      size,
      qty: 1,
      img: (p.colorImages && p.colorImages[chosenColor]) || p.frontImg,
    });
    writeJSON('cr_cart_v2', cart);
    updateBadges();
    renderCart();
    toast(`Added ${p.nameEn} (${size})`);
    openCart();
  }

  function upsertCustomCartItem(item, editIdx) {
    if (typeof editIdx === 'number' && editIdx >= 0 && cart[editIdx]) cart[editIdx] = item;
    else cart.push(item);
    writeJSON('cr_cart_v2', cart);
    updateBadges();
    renderCart();
  }

  function renderCart() {
    const body = document.getElementById('cartBody');
    const t = cartTotals();
    updateBadges();

    // Bundle Progress Bar (2 -> 3 -> 4)
    const barTxt = document.getElementById('shipBarText');
    const barFill = document.getElementById('shipBarFill');
    const upsell = document.getElementById('cartUpsellBox');
    if (barTxt && barFill) {
      if (t.qty === 0) {
        barTxt.textContent = '2-Pack LE 1,740 + FREE Shipping · COD · Inspect on Delivery';
        barFill.style.width = '0%';
      } else if (t.qty === 1) {
        barTxt.textContent = 'Add 1 more piece for DUO 2-Pack (LE 1,740 + FREE Ship)!';
        barFill.style.width = '50%';
      } else if (t.qty === 2) {
        barTxt.textContent = '🎉 DUO unlocked! FREE Shipping + LE 160 OFF active';
        barFill.style.width = '100%';
      } else if (t.qty === 3) {
        barTxt.textContent = '🎉 TRIO unlocked! FREE Shipping + LE 350 OFF active';
        barFill.style.width = '100%';
      } else {
        barTxt.textContent = `🎉 ${t.packLabel} active! FREE Shipping + ${money(t.discount)} OFF`;
        barFill.style.width = '100%';
      }
    }
    if (upsell) {
      if (t.qty === 1 || t.qty === 2 || t.qty === 3) {
        const msg = t.qty === 1 ? 'Add 1 more → LE 1,740 + Free Ship' : (t.qty === 2 ? 'Add 1 more → LE 350 OFF + Free Ship' : 'Add 1 more → LE 600 OFF!');
        upsell.style.display = 'flex';
        upsell.innerHTML = `<span>${msg}</span><button type="button" data-tier-jump="${t.qty + 1}">Upgrade</button>`;
      } else {
        upsell.style.display = 'none';
      }
    }

    if (body) {
      if (!cart.length) {
        body.innerHTML = `<div style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);"><strong style="display:block;color:var(--ink);margin-bottom:0.35rem;">Your bag is empty</strong><span style="font-size:0.84rem;">Add a 420 GSM crewneck or build a bundle to save up to LE 600.</span></div>`;
      } else {
        body.innerHTML = cart.map((it, i) => `
          <div class="cart-item">
            <img src="${esc(it.previewFront || it.img || 'assets/products/cr-39-front.webp')}" alt="${esc(it.name)}" />
            <div>
              <strong>${esc(it.name)}</strong>
              <div class="ci-meta">Size ${esc(it.size)}${it.custom ? ` · ${esc(it.colorName || 'Custom')}` : ''}</div>
              <div class="ci-price">${money((Number(it.price) || 950) * (Number(it.qty) || 1))}</div>
              <div class="ci-actions">
                <div class="qty-pill">
                  <button type="button" data-ci-dec="${i}">−</button>
                  <span>${it.qty || 1}</span>
                  <button type="button" data-ci-inc="${i}">+</button>
                </div>
                <div style="display:flex;gap:0.6rem;font-size:0.74rem;">
                  ${it.custom ? `<button type="button" data-ci-edit="${i}" style="text-decoration:underline;">Edit</button>` : ''}
                  <button type="button" data-ci-rm="${i}" style="color:var(--sale);font-weight:600;">Remove</button>
                </div>
              </div>
            </div>
          </div>`).join('');
      }
    }

    const cs = document.getElementById('cartSub');
    const cdr = document.getElementById('cartDiscRow');
    const cd = document.getElementById('cartDisc');
    const ct = document.getElementById('cartTotal');
    const cb = document.getElementById('checkoutBtn');
    if (cs) cs.textContent = money(t.subtotal);
    if (cdr && cd) {
      cdr.style.display = t.discount > 0 ? 'flex' : 'none';
      cd.textContent = `- ${money(t.discount)}`;
    }
    if (ct) ct.textContent = money(t.total);
    if (cb) cb.disabled = cart.length === 0;
  }

  function openCart() {
    renderCart();
    document.getElementById('cartDrawer')?.classList.add('open');
  }
  function closeOverlay(id) {
    document.getElementById(id)?.classList.remove('open');
  }

  // ---------- Bundle Builder (2 / 3 / 4) ----------
  function renderBundleBuilder() {
    const tiers = getBundleTiers();
    const tInfo = tiers[bundleTier];
    const retail = Number(getCfg().retailPrice || 950);

    document.querySelectorAll('.tier-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.tier) === bundleTier);
    });
    if (bundlePicks.length > bundleTier) bundlePicks = bundlePicks.slice(0, bundleTier);

    const picker = document.getElementById('bundlePickerGrid');
    if (picker) {
      picker.innerHTML = getProducts().filter((p) => totalStock(p) > 0).map((p) => `
        <div class="bp-item">
          <img src="${esc(p.frontImg)}" alt="${esc(p.nameEn)}" />
          <strong>${esc(p.nameEn)}</strong>
          <div class="bp-sz-row">
            ${SIZES.map((sz) => {
              const q = Number(p.stock?.[sz] ?? 0);
              return `<button type="button" class="bp-sz" data-bp-add="${esc(p.id)}" data-sz="${sz}" ${q <= 0 ? 'disabled' : ''}>${sz}</button>`;
            }).join('')}
          </div>
        </div>`).join('');
    }

    const slots = document.getElementById('bundleSlots');
    if (slots) {
      const html = [];
      for (let i = 0; i < bundleTier; i++) {
        const pick = bundlePicks[i];
        if (pick) {
          const p = getProducts().find((x) => x.id === pick.id);
          html.push(`
            <div class="bundle-slot">
              <img src="${esc(p?.frontImg || '')}" alt="" />
              <div style="flex:1;min-width:0;"><strong>${esc(p?.nameEn || pick.id)}</strong><span>Size ${esc(pick.size)} · ${money(p?.price || retail)}</span></div>
              <button type="button" data-bp-rm="${i}" style="color:var(--sale);font-size:0.75rem;font-weight:700;">✕</button>
            </div>`);
        } else {
          html.push(`<div class="bundle-slot empty">Slot ${i + 1} — Pick a design &amp; size</div>`);
        }
      }
      slots.innerHTML = html.join('');
    }

    const pill = document.getElementById('bundleCountPill');
    const reg = document.getElementById('bunRegular');
    const sav = document.getElementById('bunSave');
    const fin = document.getElementById('bunFinal');
    const addBtn = document.getElementById('addBundleBtn');
    const ready = bundlePicks.length === bundleTier;
    const regAmt = bundlePicks.length * retail;

    if (pill) pill.textContent = `${bundlePicks.length} / ${bundleTier}`;
    if (reg) reg.textContent = money(regAmt);
    if (sav) sav.textContent = ready ? `- ${money(tInfo.save)}` : `- ${money(0)}`;
    if (fin) fin.textContent = ready ? money(tInfo.price) : money(regAmt);
    if (addBtn) {
      addBtn.disabled = !ready;
      addBtn.textContent = ready
        ? `Add ${bundleTier}-Pack · ${money(tInfo.price)}${tInfo.freeShip ? ' + FREE Ship' : ''}`
        : `Select ${bundleTier - bundlePicks.length} More`;
    }
  }

  document.getElementById('addBundleBtn')?.addEventListener('click', () => {
    if (bundlePicks.length !== bundleTier) return;
    bundlePicks.forEach((pk) => {
      const p = getProducts().find((x) => x.id === pk.id);
      if (!p) return;
      const ex = cart.find((it) => !it.custom && it.id === pk.id && it.size === pk.size);
      if (ex) ex.qty += 1;
      else cart.push({ custom: false, id: p.id, sku: p.sku || 'CR', name: p.nameEn, price: Number(p.price || 950), size: pk.size, qty: 1, img: p.frontImg });
    });
    bundlePicks = [];
    writeJSON('cr_cart_v2', cart);
    toast(`${bundleTier}-Pack bundle added to bag!`);
    renderBundleBuilder();
    openCart();
  });

  // ---------- Size Finder & Official Chart (M–XXL) ----------
  function recommendedSize(h) {
    const height = Number(h) || 175;
    if (height >= 185) return 'XXL';
    if (height >= 180) return 'XL';
    if (height >= 170) return 'L';
    return 'M';
  }

  function renderSizeTables(recSz) {
    const rows = getSizeChart().map((r) => `
      <tr class="${recSz && r.size === recSz ? 'rec' : ''}">
        <td>${esc(r.size)}</td>
        <td>${esc(r.length)}</td>
        <td>${esc(r.width)}</td>
        <td>${esc(r.heightRange || r.height)}</td>
      </tr>`).join('');
    const b1 = document.getElementById('sizeTableBody');
    const b2 = document.getElementById('sgModalBody');
    if (b1) b1.innerHTML = rows;
    if (b2) b2.innerHTML = rows;
  }

  function updateFitFinder() {
    const hEl = document.getElementById('heightRange');
    const h = Number(hEl?.value || 175);
    const rec = recommendedSize(h);
    const hv = document.getElementById('heightVal');
    const cs = document.getElementById('calcSize');
    const cn = document.getElementById('calcNote');
    if (hv) hv.textContent = `${h} cm`;
    if (cs) cs.textContent = rec;
    if (cn) cn.textContent = `Matched for height ${h} cm`;
    renderSizeTables(rec);
  }
  document.getElementById('heightRange')?.addEventListener('input', updateFitFinder);

  function openSizeGuideModal() {
    renderSizeTables(recommendedSize(co.height, co.weight));
    document.getElementById('sizeGuideModal')?.classList.add('open');
  }
  document.getElementById('sgOpenCalcBtn')?.addEventListener('click', () => {
    closeOverlay('sizeGuideModal');
    switchView('fit');
  });

  // ---------- Search Modal ----------
  document.getElementById('openSearchBtn')?.addEventListener('click', () => {
    document.getElementById('searchModal')?.classList.add('open');
    renderSearchResults('');
    setTimeout(() => document.getElementById('searchInput')?.focus(), 80);
  });
  function renderSearchResults(q) {
    const box = document.getElementById('searchResults');
    if (!box) return;
    const term = q.trim().toLowerCase();
    const list = getProducts().filter((p) => !term || `${p.nameEn} ${p.sku} ${p.descEn}`.toLowerCase().includes(term));
    box.innerHTML = list.map((p) => `
      <button type="button" class="sr-card" data-open-pdp="${esc(p.id)}">
        <img src="${esc(p.frontImg)}" alt="" />
        <div><strong>${esc(p.nameEn)}</strong><span>${money(p.price)}</span></div>
      </button>`).join('') || `<div style="grid-column:1/-1;font-size:0.84rem;color:var(--text-muted);">No matching crewnecks found.</div>`;
  }
  document.getElementById('searchInput')?.addEventListener('input', (e) => renderSearchResults(e.target.value));

  // ---------- Track Order & Return Request ----------
  document.getElementById('trackForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = (document.getElementById('trackInput')?.value || '').trim().toUpperCase();
    const res = document.getElementById('trackResult');
    if (!res) return;
    const orders = readJSON('cr_orders', []);
    const found = orders.find((o) => String(o.code || '').toUpperCase() === code);
    if (!found) {
      res.innerHTML = `<div style="padding:0.8rem;border-radius:10px;background:var(--sale-soft);color:var(--sale);font-size:0.82rem;">Order <strong>${esc(code)}</strong> not found on this device. Message WhatsApp <strong>01027078745</strong> for instant status.</div>`;
      return;
    }
    res.innerHTML = `
      <div style="padding:0.9rem;border-radius:12px;background:var(--bg-soft);border:1px solid var(--border);font-size:0.83rem;display:flex;flex-direction:column;gap:0.35rem;">
        <div style="display:flex;justify-content:space-between;"><strong>${esc(found.code)}</strong><span class="status-pill green">${esc(found.status || 'Confirmed')}</span></div>
        <div>${esc(found.name)} · ${esc(found.governorate || '')}</div>
        <div>${esc((found.items || []).map((x) => `${x.name} (${x.size}) ×${x.qty}`).join(', '))}</div>
        <div style="font-family:var(--font-mono);font-weight:700;">Total: ${money(found.total)} · ${esc(found.payMethod === 'cod' ? 'Cash on Delivery' : 'Prepaid')}</div>
      </div>`;
  });

  document.getElementById('returnForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    toast('Return/Exchange request noted — team will contact you on WhatsApp.');
    e.target.reset();
  });

  document.getElementById('footerWaitlistForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('footerWaitlistInput');
    const msg = document.getElementById('footerWaitlistMsg');
    if (inp && inp.value.trim()) {
      const list = readJSON('cr_waitlist_v1', []);
      list.push({ contact: inp.value.trim(), ts: Date.now() });
      writeJSON('cr_waitlist_v1', list);
      if (msg) msg.textContent = 'You are on the early drop list ✓';
      inp.value = '';
    }
  });

  // ---------- 2-Way Egypt Geocoding & Clean Street / Building Parser ----------
  function detectGovId(text) {
    const t = String(text || '').toLowerCase();
    const map = [
      ['cairo', ['cairo', 'القاهرة', 'nasr city', 'maadi', 'heliopolis', 'zamalek', 'tagamo', 'new cairo', 'مدينة نصر', 'المعادي', 'مصر الجديدة', 'التجمع', 'شبرا', 'المقطم', 'العباسية']],
      ['giza', ['giza', 'الجيزة', 'dokki', 'mohandessin', 'october', 'sheikh zayed', 'zayed', 'haram', 'faisal', 'الدقي', 'المهندسين', 'الشيخ زايد', 'أكتوبر', 'الهرم', 'فيصل']],
      ['qalyubia', ['qalyubia', 'banha', 'shubra el kheima', 'obour', 'القليوبية', 'بنها', 'العبور']],
      ['alex', ['alexandria', 'alex', 'smouha', 'gleem', 'stanley', 'miami', 'الإسكندرية', 'اسكندرية', 'سموحة']],
      ['dakahlia', ['dakahlia', 'mansoura', 'الدقهلية', 'المنصورة']],
      ['sharqia', ['sharqia', 'zagazig', '10th of ramadan', 'الشرقية', 'الزقازيق', 'العاشر']],
      ['gharbia', ['gharbia', 'tanta', 'mahalla', 'الغربية', 'طنطا', 'المحلة']],
      ['menoufia', ['menoufia', 'shibin', 'sadat', 'المنوفية', 'شبين']],
      ['beheira', ['beheira', 'damanhour', 'البحيرة', 'دمنهور']],
      ['kafrelsheikh', ['kafr el sheikh', 'كفر الشيخ']],
      ['damietta', ['damietta', 'دمياط']],
      ['portsaid', ['port said', 'بورسعيد']],
      ['ismailia', ['ismailia', 'الإسماعيلية', 'الاسماعيلية']],
      ['suez', ['suez', 'السويس']],
      ['fayoum', ['fayoum', 'faiyum', 'الفيوم']],
      ['benisuef', ['beni suef', 'بني سويف']],
      ['minya', ['minya', 'المنيا']],
      ['asyut', ['asyut', 'assiut', 'أسيوط', 'اسيوط']],
      ['sohag', ['sohag', 'سوهاج']],
      ['qena', ['qena', 'قنا']],
      ['luxor', ['luxor', 'الأقصر', 'الاقصر']],
      ['aswan', ['aswan', 'أسوان', 'اسوان']],
      ['redsea', ['red sea', 'hurghada', 'el gouna', 'البحر الأحمر', 'الغردقة']],
      ['matrouh', ['matrouh', 'sahel', 'مطروح']],
      ['southsinai', ['south sinai', 'sharm', 'dahab', 'جنوب سيناء', 'شرم الشيخ', 'دهب']],
      ['northsinai', ['north sinai', 'arish', 'شمال سيناء', 'العريش']],
      ['newvalley', ['new valley', 'kharga', 'الوادي الجديد']],
    ];
    for (const [id, keys] of map) {
      if (keys.some((k) => t.includes(k))) return id;
    }
    return null;
  }

  function parseRoadAndBuilding(addr, displayName) {
    let rawRoad = String(addr?.road || addr?.pedestrian || addr?.street || '').trim();
    let bldg = String(addr?.house_number || '').trim();

    // If OSM included house number inside road string, split cleanly
    if (rawRoad) {
      const mStart = rawRoad.match(/^(\d{1,5}[A-Za-z]?)\s+(.+)$/);
      const mEnd = rawRoad.match(/^(.+?)[,\s]+(\d{1,5}[A-Za-z]?)$/);
      if (!bldg && mStart) {
        bldg = mStart[1];
        rawRoad = mStart[2].trim();
      } else if (!bldg && mEnd && !/^\d/.test(mEnd[1].trim())) {
        rawRoad = mEnd[1].trim();
        bldg = mEnd[2];
      } else if (bldg) {
        // Strip duplicate building # from road
        rawRoad = rawRoad.replace(new RegExp(`(^|\\s)${bldg}(\\s|$)`, 'g'), ' ').trim();
      }
    }
    if (!bldg && displayName) {
      const bm = String(displayName).match(/(?:bldg|building|عمارة|رقم|#)\s*[:.]?\s*(\d{1,5}[A-Za-z]?)/i);
      if (bm) bldg = bm[1];
    }
    return { street: rawRoad, building: bldg };
  }

  function loadLeaflet(cb) {
    if (window.L) { leafletLoaded = true; cb(); return; }
    if (leafletLoaded) return;
    leafletLoaded = true;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(css);
    const js = document.createElement('script');
    js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    js.onload = () => cb();
    js.onerror = () => {
      co.geoMsg = 'Map tiles unavailable offline — enter address fields manually below.';
      const el = document.getElementById('coGeoMsg');
      if (el) el.textContent = co.geoMsg;
    };
    document.head.appendChild(js);
  }

  function mountCheckoutMap() {
    const box = document.getElementById('coMap');
    if (!box) return;
    loadLeaflet(() => {
      if (!window.L || !document.getElementById('coMap')) return;
      if (coMap) { try { coMap.remove(); } catch {} coMap = null; }
      coMap = window.L.map('coMap', { zoomControl: true }).setView([co.lat, co.lng], 13);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
      }).addTo(coMap);
      coMarker = window.L.marker([co.lat, co.lng], { draggable: true }).addTo(coMap);

      const onPin = (lat, lng) => {
        co.lat = Number(lat.toFixed(6));
        co.lng = Number(lng.toFixed(6));
        coMarker.setLatLng([co.lat, co.lng]);
        reverseGeocode(co.lat, co.lng);
      };
      coMap.on('click', (e) => onPin(e.latlng.lat, e.latlng.lng));
      coMarker.on('dragend', () => {
        const ll = coMarker.getLatLng();
        onPin(ll.lat, ll.lng);
      });
      setTimeout(() => coMap?.invalidateSize(), 180);
    });
  }

  async function reverseGeocode(lat, lng) {
    const msgEl = document.getElementById('coGeoMsg');
    if (msgEl) msgEl.textContent = 'Analyzing pin location...';
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&accept-language=en&lat=${lat}&lon=${lng}`;
      const r = await fetch(url);
      const data = await r.json();
      const addr = data.address || {};
      const parsed = parseRoadAndBuilding(addr, data.display_name);
      const areaVal = addr.suburb || addr.neighbourhood || addr.city_district || addr.town || addr.village || '';
      const govId = detectGovId(`${addr.state || ''} ${addr.city || ''} ${addr.county || ''} ${data.display_name || ''}`);

      if (govId) co.govId = govId;
      if (areaVal) co.area = areaVal;
      if (parsed.street) co.street = parsed.street;
      if (parsed.building) co.building = parsed.building;

      syncCheckoutAddressInputs();
      co.geoMsg = `Pinned: ${[parsed.street, parsed.building ? '#' + parsed.building : '', areaVal, getGov(co.govId).nameEn].filter(Boolean).join(', ')}`;
      if (msgEl) msgEl.textContent = co.geoMsg;
      updateCheckoutSummary();
    } catch {
      co.geoMsg = `Coords saved (${lat.toFixed(4)}, ${lng.toFixed(4)}) — confirm Street & Building below.`;
      if (msgEl) msgEl.textContent = co.geoMsg;
    }
  }

  function scheduleForwardGeocode() {
    clearTimeout(forwardGeoTimer);
    forwardGeoTimer = setTimeout(async () => {
      const govName = getGov(co.govId).nameEn;
      const parts = [co.building, co.street, co.area, govName, 'Egypt'].filter((s) => s && String(s).trim().length > 1);
      if (parts.length < 3) return;
      const msgEl = document.getElementById('coGeoMsg');
      if (msgEl) msgEl.textContent = 'Syncing map pin with typed address...';
      try {
        const q = encodeURIComponent(parts.join(', '));
        const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=eg&limit=1&q=${q}`);
        const arr = await r.json();
        if (arr && arr[0]) {
          co.lat = Number(Number(arr[0].lat).toFixed(6));
          co.lng = Number(Number(arr[0].lon).toFixed(6));
          if (coMap && coMarker) {
            coMap.setView([co.lat, co.lng], 16, { animate: true });
            coMarker.setLatLng([co.lat, co.lng]);
          }
          co.geoMsg = `Map synced to ${[co.street, co.area, govName].filter(Boolean).join(', ')}`;
          const lnk = document.getElementById('coMapsExtLink');
          if (lnk) lnk.href = `https://www.google.com/maps?q=${co.lat},${co.lng}`;
        } else {
          co.geoMsg = 'Could not pinpoint exact building — drag pin manually if needed.';
        }
        if (msgEl) msgEl.textContent = co.geoMsg;
      } catch {
        if (msgEl) msgEl.textContent = 'Auto-map sync unavailable right now — coordinates remain editable.';
      }
    }, 700);
  }

  function syncCheckoutAddressInputs() {
    const s = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    s('coGov', co.govId);
    s('coArea', co.area);
    s('coStreet', co.street);
    s('coBuilding', co.building);
    const lnk = document.getElementById('coMapsExtLink');
    if (lnk) lnk.href = `https://www.google.com/maps?q=${co.lat},${co.lng}`;
  }

  function checkoutPricing() {
    const t = cartTotals();
    const gov = getGov(co.govId);
    const shipFee = t.freeShip ? 0 : Number(gov.fee || getCfg().defaultShippingFee || 85);
    const grandTotal = t.total + shipFee;
    return { ...t, gov, shipFee, grandTotal };
  }

  function updateCheckoutSummary() {
    const p = checkoutPricing();
    const el = document.getElementById('coSummaryBox');
    if (!el) return;
    el.innerHTML = `
      <strong style="font-size:0.9rem;">Order Summary (${p.qty} ${p.qty === 1 ? 'item' : 'items'})</strong>
      <div style="display:flex;flex-direction:column;gap:0.55rem;max-height:220px;overflow-y:auto;">
        ${cart.map((it) => `
          <div style="display:flex;gap:0.6rem;align-items:center;font-size:0.78rem;">
            <img src="${esc(it.previewFront || it.img || '')}" alt="" style="width:42px;height:48px;object-fit:contain;background:#e9ebee;border-radius:6px;padding:2px;" />
            <div style="flex:1;min-width:0;"><strong style="display:block;">${esc(it.name)}</strong><span style="color:var(--text-dim);">Size ${esc(it.size)} × ${it.qty || 1}</span></div>
            <span style="font-family:var(--font-mono);font-weight:700;">${money((it.price || 950) * (it.qty || 1))}</span>
          </div>`).join('')}
      </div>
      <div class="totals-box">
        <div class="total-row"><span>Subtotal</span><span>${money(p.subtotal)}</span></div>
        ${p.discount > 0 ? `<div class="total-row"><span>Bundle Savings (${esc(p.packLabel)})</span><span class="save-green">- ${money(p.discount)}</span></div>` : ''}
        <div class="total-row"><span>Shipping (${esc(p.gov.nameEn)})</span><span>${p.shipFee === 0 ? '<b class="save-green">FREE</b>' : money(p.shipFee)}</span></div>
        <div class="total-row grand"><span>Total Payable</span><span>${money(p.grandTotal)}</span></div>
      </div>
      <div style="padding:0.6rem;border-radius:10px;background:#fff;border:1px solid var(--border);font-size:0.73rem;color:var(--text-muted);line-height:1.45;">
        <strong>No Deposit Required.</strong> Pay full ${money(p.grandTotal)} on delivery (or prepay via InstaPay / Vodafone Cash 01027078745).
      </div>`;
  }

  function openCheckout() {
    if (!cart.length) { toast('Add at least one crewneck first'); return; }
    closeOverlay('cartDrawer');
    co.step = 1;
    co.placedOrder = null;
    document.getElementById('checkoutModal')?.classList.add('open');
    renderCheckout();
  }

  function renderCheckout() {
    const root = document.getElementById('checkoutBody');
    if (!root) return;
    const cfg = getCfg();
    const govs = cfg.governorates || [];

    if (co.step === 3 && co.placedOrder) {
      const ord = co.placedOrder;
      const waText = encodeURIComponent(
        `Hi CREATIVE®, I placed order ${ord.code}\nName: ${ord.name}\nPhone: ${ord.phone}\nGov: ${ord.governorate}\nAddress: ${ord.street}, Bldg ${ord.building}, ${ord.area}\nTotal: ${money(ord.total)} (${ord.payMethod === 'cod' ? 'COD' : 'Prepaid'})`
      );
      root.innerHTML = `
        <div style="padding:2.2rem clamp(1rem,3vw,2.4rem);text-align:center;max-width:600px;margin:0 auto;display:flex;flex-direction:column;gap:1rem;">
          <div style="width:52px;height:52px;border-radius:50%;background:var(--green-soft);color:var(--green);display:inline-flex;align-items:center;justify-content:center;margin:0 auto;font-size:1.5rem;font-weight:800;">✓</div>
          <span class="v-kicker">ORDER CONFIRMED · ${esc(ord.code)}</span>
          <h2 style="font-size:1.7rem;font-weight:800;">Thank you, ${esc(ord.name)}!</h2>
          <p style="font-size:0.88rem;color:var(--text-muted);line-height:1.55;">
            Your order is logged and ready for dispatch to <strong>${esc(ord.governorate)}</strong> (${esc(ord.area)}).
            ${ord.payMethod === 'cod' ? `Please prepare <strong>${money(ord.total)}</strong> Cash on Delivery.` : `Please complete your transfer to <strong>${esc(cfg.vodafoneCashNumber)}</strong> and share receipt on WhatsApp.`}
          </p>
          <div style="padding:0.9rem;border-radius:14px;background:var(--bg-soft);border:1px solid var(--border);text-align:left;font-size:0.82rem;display:flex;flex-direction:column;gap:0.35rem;">
            <div><strong>Code:</strong> <span style="font-family:var(--font-mono);">${esc(ord.code)}</span></div>
            <div><strong>Address:</strong> ${esc(ord.street)}, Bldg ${esc(ord.building)}${ord.floor ? `, Fl ${esc(ord.floor)}` : ''}${ord.apartment ? `, Apt ${esc(ord.apartment)}` : ''} — ${esc(ord.area)}, ${esc(ord.governorate)}</div>
            <div><strong>Items:</strong> ${esc(ord.items.map((x) => `${x.name} (${x.size}) ×${x.qty}`).join(' · '))}</div>
            <div><strong>Total:</strong> <span style="font-family:var(--font-mono);font-weight:800;">${money(ord.total)}</span></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;justify-content:center;margin-top:0.3rem;">
            <a href="https://wa.me/${esc(cfg.whatsappNumber || '201027078745')}?text=${waText}" target="_blank" rel="noopener" class="btn btn-primary">Send Confirmation on WhatsApp</a>
            <button type="button" class="btn btn-glass" data-close="checkoutModal">Continue Shopping</button>
          </div>
        </div>`;
      return;
    }

    const fitRec = recommendedSize(co.height, co.weight);
    root.innerHTML = `
      <div class="co-shell">
        <div class="co-main">
          <div>
            <div class="co-step-row">
              <span class="${co.step === 1 ? 'active' : ''}">1. DELIVERY &amp; LOCATION</span>
              <span>→</span>
              <span class="${co.step === 2 ? 'active' : ''}">2. FIT &amp; PAYMENT</span>
            </div>
            <h2 style="font-size:1.35rem;font-weight:800;margin-top:0.25rem;">${co.step === 1 ? 'Shipping Details (All 27 Governorates)' : 'Confirm Fit &amp; Payment (No Deposit)'}</h2>
          </div>

          ${co.step === 1 ? `
            <div class="form-grid">
              <div class="field"><label>Full Name *</label><input id="coName" class="glass-input" value="${esc(co.name)}" placeholder="Mohamed Ahmed" /></div>
              <div class="field"><label>Phone / WhatsApp *</label><input id="coPhone" class="glass-input" type="tel" value="${esc(co.phone)}" placeholder="010XXXXXXXX" /></div>
            </div>

            <div class="form-grid">
              <div class="field">
                <label>Governorate (27 areas) *</label>
                <select id="coGov" class="glass-input">
                  ${govs.map((g) => `<option value="${esc(g.id)}" ${g.id === co.govId ? 'selected' : ''}>${esc(g.nameEn)} — ${esc(g.nameAr)} (${money(g.fee)})</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>District / Area *</label><input id="coArea" class="glass-input" value="${esc(co.area)}" placeholder="e.g. Nasr City / Maadi" /></div>
            </div>

            <div class="form-grid">
              <div class="field"><label>Street Name *</label><input id="coStreet" class="glass-input" value="${esc(co.street)}" placeholder="e.g. Abbas El Akkad St" /></div>
              <div class="field"><label>Building # *</label><input id="coBuilding" class="glass-input" value="${esc(co.building)}" placeholder="e.g. 14" /></div>
            </div>

            <div class="form-grid">
              <div class="field"><label>Floor / Apt</label><input id="coFloor" class="glass-input" value="${esc(co.floor)}" placeholder="Floor 3, Apt 12" /></div>
              <div class="field"><label>Landmark (optional)</label><input id="coLandmark" class="glass-input" value="${esc(co.landmark)}" placeholder="Next to ..." /></div>
            </div>

            <div class="co-loc-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                <strong style="font-size:0.78rem;">2-Way Auto-Location Map</strong>
                <div style="display:flex;gap:0.4rem;">
                  <button type="button" class="btn btn-glass btn-sm" id="coGpsBtn" style="min-height:30px;padding:0 0.65rem;">Use GPS</button>
                  <a id="coMapsExtLink" href="https://www.google.com/maps?q=${co.lat},${co.lng}" target="_blank" rel="noopener" class="btn btn-glass btn-sm" style="min-height:30px;padding:0 0.65rem;">Open Maps ↗</a>
                </div>
              </div>
              <div id="coMap" class="map-box"></div>
              <div class="co-status-msg" id="coGeoMsg">${esc(co.geoMsg)}</div>
            </div>

            <button type="button" class="btn btn-primary btn-full" id="coNextBtn">Continue to Fit &amp; Payment →</button>
          ` : `
            <div style="padding:0.9rem;border-radius:12px;background:var(--bg-soft);border:1px solid var(--border);display:flex;flex-direction:column;gap:0.65rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.84rem;">Quick Fit Check (M–XXL)</strong>
                <span class="status-pill slate">Rec: ${fitRec}</span>
              </div>
              <div class="form-grid">
                <div class="field"><label>Height (cm)</label><input id="coHeight" type="number" min="140" max="220" class="glass-input" value="${co.height}" /></div>
                <div class="field"><label>Weight (kg)</label><input id="coWeight" type="number" min="40" max="150" class="glass-input" value="${co.weight}" /></div>
              </div>
            </div>

            <div>
              <strong style="display:block;font-size:0.84rem;margin-bottom:0.45rem;">Payment Method — Zero Deposit</strong>
              <div class="co-pay-opts">
                <button type="button" class="co-pay-card ${co.payMethod === 'cod' ? 'active' : ''}" data-pay="cod">
                  <strong>Cash on Delivery (COD)</strong>
                  <span>Pay full amount when it arrives at your door</span>
                </button>
                <button type="button" class="co-pay-card ${co.payMethod !== 'cod' ? 'active' : ''}" data-pay="instapay">
                  <strong>InstaPay / Vodafone Cash</strong>
                  <span>Full prepaid to 01027078745 (optional)</span>
                </button>
              </div>
            </div>

            ${co.payMethod !== 'cod' ? `
              <div class="co-prepaid-box">
                <div><strong>Send full order total to:</strong> <span style="font-family:var(--font-mono);font-size:0.95rem;">${esc(cfg.vodafoneCashNumber || '01027078745')}</span></div>
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                  <button type="button" class="btn btn-glass btn-sm" id="coCopyNumBtn">Copy 01027078745</button>
                  <a href="${esc(cfg.instapayPayUrl || 'https://ipn.eg/')}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">Open InstaPay ↗</a>
                </div>
                <div class="field"><label>Transfer Sender / Ref (optional)</label><input id="coPayRef" class="glass-input" value="${esc(co.paymentRef)}" placeholder="Last 4 digits or sender name" /></div>
              </div>
            ` : ''}

            <div class="field"><label>Delivery Note (optional)</label><textarea id="coNotes" class="glass-input" placeholder="Call 15 min before arrival...">${esc(co.notes)}</textarea></div>

            <div style="display:flex;gap:0.6rem;">
              <button type="button" class="btn btn-glass" id="coBackBtn">← Back</button>
              <button type="button" class="btn btn-primary" style="flex:1;" id="coPlaceBtn">Place Order · ${money(checkoutPricing().grandTotal)}</button>
            </div>
          `}
        </div>
        <aside class="co-summary" id="coSummaryBox"></aside>
      </div>`;

    updateCheckoutSummary();

    if (co.step === 1) {
      mountCheckoutMap();
      const bind = (id, key, geo) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          co[key] = el.value;
          if (key === 'govId') updateCheckoutSummary();
          if (geo) scheduleForwardGeocode();
        });
        el.addEventListener('change', () => {
          co[key] = el.value;
          if (key === 'govId') updateCheckoutSummary();
          if (geo) scheduleForwardGeocode();
        });
      };
      bind('coName', 'name');
      bind('coPhone', 'phone');
      bind('coGov', 'govId', true);
      bind('coArea', 'area', true);
      bind('coStreet', 'street', true);
      bind('coBuilding', 'building', true);
      bind('coFloor', 'floor');
      bind('coLandmark', 'landmark');

      document.getElementById('coGpsBtn')?.addEventListener('click', () => {
        if (!navigator.geolocation) { toast('GPS not available in this browser'); return; }
        const msgEl = document.getElementById('coGeoMsg');
        if (msgEl) msgEl.textContent = 'Requesting GPS...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            co.lat = pos.coords.latitude;
            co.lng = pos.coords.longitude;
            if (coMap && coMarker) { coMap.setView([co.lat, co.lng], 16); coMarker.setLatLng([co.lat, co.lng]); }
            reverseGeocode(co.lat, co.lng);
          },
          () => { if (msgEl) msgEl.textContent = 'GPS permission denied — tap directly on the map or type address.'; }
        );
      });

      document.getElementById('coNextBtn')?.addEventListener('click', () => {
        if (!co.name.trim() || !co.phone.trim() || !co.area.trim() || !co.street.trim() || !co.building.trim()) {
          toast('Please fill Name, Phone, Area, Street & Building #');
          return;
        }
        co.step = 2;
        renderCheckout();
      });
    } else {
      document.getElementById('coHeight')?.addEventListener('input', (e) => { co.height = Number(e.target.value) || 176; });
      document.getElementById('coWeight')?.addEventListener('input', (e) => { co.weight = Number(e.target.value) || 74; });
      document.getElementById('coPayRef')?.addEventListener('input', (e) => { co.paymentRef = e.target.value; });
      document.getElementById('coNotes')?.addEventListener('input', (e) => { co.notes = e.target.value; });
      document.getElementById('coCopyNumBtn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(cfg.vodafoneCashNumber || '01027078745');
        toast('Copied 01027078745 ✓');
      });
      root.querySelectorAll('[data-pay]').forEach((btn) => {
        btn.addEventListener('click', () => { co.payMethod = btn.dataset.pay; renderCheckout(); });
      });
      document.getElementById('coBackBtn')?.addEventListener('click', () => { co.step = 1; renderCheckout(); });
      document.getElementById('coPlaceBtn')?.addEventListener('click', placeOrder);
    }
  }

  function placeOrder() {
    const p = checkoutPricing();
    const code = 'CR-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString();
    const costPerUnit = Number(getCfg().costPerUnit || 600);
    const orderObj = {
      code,
      source: 'storefront',
      status: 'Confirmed',
      createdAt,
      name: co.name.trim(),
      phone: co.phone.trim(),
      govId: p.gov.id,
      governorate: p.gov.nameEn,
      governorateAr: p.gov.nameAr,
      area: co.area.trim(),
      street: co.street.trim(),
      building: co.building.trim(),
      floor: co.floor.trim(),
      apartment: '',
      landmark: co.landmark.trim(),
      lat: co.lat,
      lng: co.lng,
      mapUrl: `https://www.google.com/maps?q=${co.lat},${co.lng}`,
      height: co.height,
      weight: co.weight,
      payMethod: co.payMethod,
      paymentRef: co.paymentRef.trim(),
      depositAmount: 0,
      depositStatus: co.payMethod === 'cod' ? 'NONE' : 'FULL_PREPAID_CLAIMED',
      notes: co.notes.trim(),
      subtotal: p.subtotal,
      discount: p.discount,
      packLabel: p.packLabel,
      shippingFee: p.shipFee,
      total: p.grandTotal,
      codAmount: co.payMethod === 'cod' ? p.grandTotal : 0,
      costEstimate: p.qty * costPerUnit,
      profitEstimate: p.total - (p.qty * costPerUnit),
      items: cart.map((it) => ({
        id: it.id,
        sku: it.sku || 'CR',
        name: it.name,
        size: it.size,
        qty: Number(it.qty) || 1,
        price: Number(it.price) || 950,
        custom: !!it.custom,
        colorName: it.colorName || 'Washed Black',
        img: it.previewFront || it.img || '',
      })),
    };

    const existing = readJSON('cr_orders', []);
    existing.unshift(orderObj);
    writeJSON('cr_orders', existing);

    if (window.CREATIVE_ORDERS_API && typeof window.CREATIVE_ORDERS_API.submitOrderToFirestore === 'function') {
      window.CREATIVE_ORDERS_API.submitOrderToFirestore(orderObj).catch(() => {});
    }

    cart = [];
    writeJSON('cr_cart_v2', cart);
    updateBadges();
    renderCart();

    co.placedOrder = orderObj;
    co.step = 3;
    renderCheckout();
    toast(`Order ${code} confirmed ✓`);
  }

  // ---------- Delegated Global Click Events ----------
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close]');
    if (closeBtn) { closeOverlay(closeBtn.dataset.close); return; }

    const nav = e.target.closest('[data-nav]');
    if (nav) { e.preventDefault(); switchView(nav.dataset.nav); return; }

    const mf = e.target.closest('[data-mega-filter]');
    if (mf) {
      activeFilter = mf.dataset.megaFilter;
      switchView('overview');
      renderCatalog();
      setTimeout(() => document.getElementById('collectionSection')?.scrollIntoView({ behavior: 'smooth' }), 60);
      return;
    }

    const tj = e.target.closest('[data-tier-jump]');
    if (tj) {
      bundleTier = Number(tj.dataset.tierJump) || 2;
      if (bundleTier < 2) bundleTier = 2;
      if (bundleTier > 4) bundleTier = 4;
      switchView('bundle');
      return;
    }

    const pill = e.target.closest('#vFilterPills .v-pill');
    if (pill) { activeFilter = pill.dataset.filter; renderCatalog(); return; }

    const wish = e.target.closest('[data-wish]');
    if (wish) { e.stopPropagation(); toggleWish(wish.dataset.wish); return; }

    const dot = e.target.closest('.v-cdot');
    if (dot) {
      e.stopPropagation();
      const media = dot.closest('.v-card-media');
      const img = media?.querySelector('.v-card-img');
      if (img) {
        const nextSrc = dot.dataset.angle === 'back' && img.dataset.back ? img.dataset.back : img.dataset.front;
        img.src = nextSrc;
      }
      media?.querySelectorAll('.v-cdot').forEach((d) => d.classList.toggle('active', d === dot));
      return;
    }

    const qaToggle = e.target.closest('[data-qa-toggle]');
    if (qaToggle) {
      e.stopPropagation();
      const media = qaToggle.closest('.sq-media');
      document.querySelectorAll('.sq-media.qa-open').forEach((m) => { if (m !== media) m.classList.remove('qa-open'); });
      media?.classList.toggle('qa-open');
      return;
    }

    const qaAdd = e.target.closest('[data-qa-add]');
    if (qaAdd) {
      e.stopPropagation();
      qaAdd.closest('.sq-media')?.classList.remove('qa-open');
      addToCart(qaAdd.dataset.qaAdd, qaAdd.dataset.sz);
      return;
    }

    const vbtn = e.target.closest('.sq-vbtn');
    if (vbtn) {
      gridCols = Number(vbtn.dataset.cols) || 3;
      renderCatalog();
      if (currentView === 'all') renderAllItems();
      return;
    }

    const fpsz = e.target.closest('.sq-fpsz');
    if (fpsz) {
      fpsz.classList.toggle('active');
      return;
    }

    const openPdp = e.target.closest('[data-open-pdp]');
    if (openPdp) {
      closeOverlay('searchModal');
      openProductWithTransition(openPdp.dataset.openPdp);
      return;
    }

    // Cart controls
    const dec = e.target.closest('[data-ci-dec]');
    if (dec) {
      const i = Number(dec.dataset.ciDec);
      if (cart[i]) { cart[i].qty = (cart[i].qty || 1) - 1; if (cart[i].qty <= 0) cart.splice(i, 1); writeJSON('cr_cart_v2', cart); renderCart(); }
      return;
    }
    const inc = e.target.closest('[data-ci-inc]');
    if (inc) {
      const i = Number(inc.dataset.ciInc);
      const it = cart[i];
      if (it) {
        if (!it.custom) {
          const prod = getProducts().find((x) => x.id === it.id);
          const avail = Number(prod?.stock?.[it.size] ?? 99);
          if ((it.qty || 1) >= avail) { toast(`Only ${avail} left in size ${it.size}`); return; }
        }
        it.qty = (it.qty || 1) + 1;
        writeJSON('cr_cart_v2', cart);
        renderCart();
      }
      return;
    }
    const rm = e.target.closest('[data-ci-rm]');
    if (rm) {
      const i = Number(rm.dataset.ciRm);
      cart.splice(i, 1); writeJSON('cr_cart_v2', cart); renderCart(); return;
    }
    // Bundle Builder controls
    const tierBtn = e.target.closest('.tier-btn');
    if (tierBtn) { bundleTier = Number(tierBtn.dataset.tier); renderBundleBuilder(); return; }
    const bpAdd = e.target.closest('[data-bp-add]');
    if (bpAdd) {
      if (bundlePicks.length >= bundleTier) { toast(`All ${bundleTier} slots filled`); return; }
      bundlePicks.push({ id: bpAdd.dataset.bpAdd, size: bpAdd.dataset.sz });
      renderBundleBuilder();
      return;
    }
    const bpRm = e.target.closest('[data-bp-rm]');
    if (bpRm) { bundlePicks.splice(Number(bpRm.dataset.bpRm), 1); renderBundleBuilder(); return; }

    // Dismiss open quick-add bars when clicking elsewhere
    if (!e.target.closest('.sq-media')) {
      document.querySelectorAll('.sq-media.qa-open').forEach((m) => m.classList.remove('qa-open'));
    }
  });

  // Left Filter Drawer events
  document.getElementById('openFilterBtn')?.addEventListener('click', () => {
    const r = document.querySelector(`input[name="fpCat"][value="${activeFilter}"]`);
    if (r) r.checked = true;
    document.getElementById('filterDrawer')?.classList.add('open');
  });
  document.getElementById('fpApplyBtn')?.addEventListener('click', () => {
    const checkedCat = document.querySelector('input[name="fpCat"]:checked');
    if (checkedCat) activeFilter = checkedCat.value;
    filterInStock = !!document.getElementById('fpInStock')?.checked;
    filterOutStock = !!document.getElementById('fpOutStock')?.checked;
    filterSizes = Array.from(document.querySelectorAll('.sq-fpsz.active')).map((b) => b.dataset.fpsz);
    const mnRaw = document.getElementById('fpMinPrice')?.value;
    const mxRaw = document.getElementById('fpMaxPrice')?.value;
    filterMinPrice = mnRaw ? Number(mnRaw) : null;
    filterMaxPrice = mxRaw ? Number(mxRaw) : null;
    closeOverlay('filterDrawer');
    renderCatalog();
  });
  document.getElementById('fpClearBtn')?.addEventListener('click', () => {
    clearAllFilters();
    closeOverlay('filterDrawer');
  });

  // Mobile & Footer search triggers
  const openSearchModal = () => {
    document.getElementById('searchModal')?.classList.add('open');
    renderSearchResults('');
    setTimeout(() => document.getElementById('searchInput')?.focus(), 80);
  };
  document.getElementById('mobSearchBtn')?.addEventListener('click', openSearchModal);
  document.getElementById('footerSearchBtn')?.addEventListener('click', openSearchModal);

  document.getElementById('vSortSelect')?.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderCatalog();
  });
  document.getElementById('topBagBtn')?.addEventListener('click', openCart);
  document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);

  // Cross-tab live sync if Owner updates products/config in another tab
  window.addEventListener('storage', (ev) => {
    if (ev.key === 'cr_catalog_v3' || ev.key === 'cr_store_config_v2') {
      location.reload();
    }
  });

  // Hero SHOP NOW smooth scroll + On Model carousel navigation
  document.getElementById('sqHeroShopBtn')?.addEventListener('click', () => {
    document.getElementById('collectionSection')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });
  document.getElementById('modelPrevBtn')?.addEventListener('click', () => {
    document.getElementById('sqModelTrack')?.scrollBy({ left: -340, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });
  document.getElementById('modelNextBtn')?.addEventListener('click', () => {
    document.getElementById('sqModelTrack')?.scrollBy({ left: 340, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  // 4-Font Graffiti Animated Header Wordmark ("CREATIVE" stamps through 4 street fonts)
  const wordmarkEl = document.getElementById('rotatingWordmark');
  if (wordmarkEl && !prefersReducedMotion()) {
    let wfIdx = 0;
    const wfClasses = ['wf-0', 'wf-1', 'wf-2', 'wf-3'];
    setInterval(() => {
      wordmarkEl.classList.remove('stamp-in');
      wordmarkEl.classList.add('swapping');
      setTimeout(() => {
        wordmarkEl.classList.remove(...wfClasses);
        wfIdx = (wfIdx + 1) % wfClasses.length;
        wordmarkEl.classList.add(wfClasses[wfIdx]);
        wordmarkEl.classList.remove('swapping');
        void wordmarkEl.offsetWidth;
        wordmarkEl.classList.add('stamp-in');
      }, 150);
    }, 1350);
  }

  // ---------- Boot ----------
  renderHome();
  renderCart();
  updateFitFinder();

  // Hash deep-link support
  const hash = location.hash.replace(/^#/, '');
  if (hash.startsWith('product/')) {
    switchView('product', hash.slice(8));
  } else if (['all', 'bundle', 'wishlist', 'fit', 'support'].includes(hash)) {
    switchView(hash);
  }
})();
