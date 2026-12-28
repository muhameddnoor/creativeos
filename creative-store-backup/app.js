/* ============================================================
   CREATIVE® — Quantix-Style Dark Glass App Store Engine
   Multi-view SPA · Cart · Bundle · Wishlist · Checkout · EN/AR
   ============================================================ */

(() => {
  // Always apply latest Admin overrides even if products.js was cached
  try {
    const _cfg = localStorage.getItem('cr_store_config_v1');
    if (_cfg) { const _p = JSON.parse(_cfg); if (_p && typeof _p === 'object') Object.assign(window.CREATIVE_CONFIG, _p); }
    const _cat = localStorage.getItem('cr_catalog_v1');
    if (_cat) { const _list = JSON.parse(_cat); if (Array.isArray(_list) && _list.length) window.CREATIVE_PRODUCTS = _list.filter((x) => x && x.active !== false); }
  } catch (_) {}

  let CFG = window.CREATIVE_CONFIG;
  let PRODUCTS = window.CREATIVE_PRODUCTS;
  const SIZE_CHART = window.CREATIVE_SIZE_CHART;
  const REVIEWS = window.CREATIVE_REVIEWS;

  const I18N = {
    en: {
      brand_sub: 'Independent Streetwear', grp_overview: 'Overview', grp_shop: 'Collection',
      grp_activity: 'Shopping', grp_more: 'Community & Help',
      nav_overview: 'Drop Hub', nav_catalog: 'Crewnecks', nav_customize: 'Customize', nav_bundle: 'Bundle Deals',
      nav_saved: 'Saved', nav_bag: 'Your Bag', nav_fit: 'Fit & Care',
      nav_community: '58.6K Club', nav_support: 'Track & Returns',
      bc_root: 'Store', search_ph_short: 'Search...',
      ov_meta: 'Drop status: Live · 420 GSM Heavy Fleece', cd_short: 'Early Access',
      feat_meta: '✦ Spotlight Picks · Dual-View Graphics', btn_view_catalog: 'View Full Catalog →',
      mode_gallery: 'Gallery', mode_grid: 'Grid', mode_table: 'Table',
      sort_lbl: 'Sort', sort_featured: 'Featured', sort_new: 'New In', sort_low: 'Last Units',
      btn_customize_cta: '✦ Customize', btn_shop_all: 'Shop All 9 →', tbl_meta: '◷ Live Inventory · Fixed Price LE 950',
      tbl_title: 'Full Drop Collection', btn_all: 'All', btn_pack_short: '2-Pack · 1,750',
      th_piece: 'Crewneck', th_price: 'Price', th_print: 'Print Spec', th_stock: 'Status', th_action: 'Action',
      cat_meta: 'Boxy Oversized · All LE 950',
      filt_all: 'All', filt_fb: 'Front & Back', filt_graphic: 'Graphic', filt_minimal: 'Minimal', filt_archive: 'Archive',
      bun_meta: 'Auto-discount applied in bag',
      tier2_t: '2 Crewnecks Pack', tier2_s: 'LE 1,750 · Save LE 150',
      tier3_t: '3 Crewnecks Pack', tier3_s: 'LE 2,500 · Save LE 350 + Free Ship',
      bundle_selected: 'Pack Slots', lbl_regular: 'Regular value', lbl_savings: 'Bundle savings', lbl_pack_total: 'Pack Total',
      wish_meta: 'Saved locally on this device · No login needed',
      fit_meta: 'Boxy dropped-shoulder sizing', fit_calc_title: 'Interactive Size Finder',
      lbl_height: 'Height', lbl_weight: 'Weight', lbl_rec_size: 'RECOMMENDED FIT',
      th_size: 'Size', th_chest: 'Chest (cm)', th_length: 'Length (cm)', th_shoulder: 'Shoulder', th_sleeve: 'Sleeve',
      care_title: 'Care Instructions', care_sub: 'Keep the washed-black fleece deep and puff/screen graphics crisp.',
      care1_t: 'Wash Cold Inside-Out (30°C)', care1_p: 'Protect chrome, puff, and sleeve ink.',
      care2_t: 'No Tumble Dry / No Bleach', care2_p: 'Air dry flat in shade to keep the boxy drape.',
      care3_t: 'Iron On Reverse Only', care3_p: 'Never place direct heat on graphic prints.',
      care4_t: 'Wash With Dark Colors', care4_p: 'Use mild liquid detergent to hold charcoal tone.',
      com_meta: '@creativestore_eg · Verified Buyer Feedback', btn_follow_ig: 'Follow On Instagram →',
      vip_title: 'Enter Drops 24h Early', vip_desc: 'No spam — only restocks, limited runs, and early links before Instagram.',
      vip_ph: 'Email or WhatsApp number...', vip_btn: 'Join',
      sup_meta: '2–4 day Egypt shipping · 10-day exchange · 2-day refund',
      track_title: 'Track Your Order', track_desc: 'Enter your order code (try CR-2026 or the code from your checkout receipt).',
      btn_check: 'Check', ret_title: 'Exchange / Return Request',
      lbl_order_id: 'Order Code', lbl_phone: 'Phone / WhatsApp', lbl_req_type: 'Request Type',
      opt_swap: 'Size Exchange', opt_refund: 'Refund', opt_defect: 'Damaged / Wrong Item',
      lbl_notes: 'Details', btn_submit_req: 'Submit Request',
      cart_title: 'Your Bag', lbl_subtotal: 'Subtotal', lbl_bundle_disc: 'Bundle Discount', lbl_total: 'Total',
      btn_checkout: 'Proceed To Checkout', search_title: 'Search Crewnecks',
      in_stock: 'In Stock', low_stock: 'Low Stock', sold_out: 'Sold Out',
      add_bag: 'Add To Bag', notify_me: 'Notify Me', front: 'Front', back: 'Back',
      bp_bag: 'BAG', bp_all_pieces: 'ALL CREWNECKS', bp_new_in: 'NEW IN',
      bp_filter: 'FILTER', bp_sort: 'SORT', bp_availability: 'AVAILABILITY',
      bp_size_lbl: 'SIZE', bp_reset: 'RESET', btn_pack_bp: '2-PACK · 1,750',
      bp_stay_title: 'STAY IN THE KNOW', bp_stay_sub: 'GET 24H EARLY ACCESS TO RESTOCKS & LIMITED CREWNECK DROPS.',
      bp_email_ph: 'ENTER EMAIL OR WHATSAPP', bp_legal: 'NO SPAM. ONLY DROPS, RESTOCKS & EARLY LINKS.',
      bp_size_guide: 'SIZE GUIDE', bp_back: 'BACK',

    },
    ar: {
      brand_sub: 'ستريت وير مستقل', grp_overview: 'نظرة عامة', grp_shop: 'المجموعة',
      grp_activity: 'التسوّق', grp_more: 'المجتمع والدعم',
      nav_overview: 'الرئيسية', nav_catalog: 'الكرونيكات', nav_customize: 'صمّم بنفسك', nav_bundle: 'عروض الباكدج',
      nav_saved: 'المحفوظات', nav_bag: 'السلة', nav_fit: 'المقاسات والعناية',
      nav_community: 'مجتمع 58.6K', nav_support: 'التتبع والاستبدال',
      bc_root: 'المتجر', search_ph_short: 'بحث...',
      ov_meta: 'حالة الدروب: متاح الآن · قطن ثقيل 420 GSM', cd_short: 'دخول مبكر',
      feat_meta: '✦ أبرز القطع · تصميم أمام وخلف', btn_view_catalog: 'تصفح كل الكتالوج ←',
      mode_gallery: 'معرض', mode_grid: 'شبكة', mode_table: 'جدول',
      sort_lbl: 'الترتيب', sort_featured: 'المميزة', sort_new: 'وصل حديثاً', sort_low: 'آخر قطع',
      btn_customize_cta: '✦ صمّم بنفسك', btn_shop_all: 'تسوّق الكل (9) ←', tbl_meta: '◷ المخزون المباشر · سعر موحّد 950 ج.م',
      tbl_title: 'كل قطع الدروب', btn_all: 'الكل', btn_pack_short: 'باكدج 2 · 1,750',
      th_piece: 'الكرونيك', th_price: 'السعر', th_print: 'التنفيذ', th_stock: 'الحالة', th_action: 'إجراء',
      cat_meta: 'بوكسي أوفرسايز · كل القطع 950 ج.م',
      filt_all: 'الكل', filt_fb: 'أمام وخلف', filt_graphic: 'جرافيك', filt_minimal: 'مينيمال', filt_archive: 'الأرشيف',
      bun_meta: 'الخصم بيتطبق تلقائياً في السلة',
      tier2_t: 'باكدج 2 كرونيك', tier2_s: '1,750 ج.م · وفّر 150 ج.م',
      tier3_t: 'باكدج 3 كرونيك', tier3_s: '2,500 ج.م · وفّر 350 + شحن مجاني',
      bundle_selected: 'اختيارات الباكدج', lbl_regular: 'السعر قبل الخصم', lbl_savings: 'خصم الباكدج', lbl_pack_total: 'الإجمالي',
      wish_meta: 'محفوظة على جهازك بدون تسجيل دخول',
      fit_meta: 'قصّة بوكسي مريحة بأكتاف ساقطة', fit_calc_title: 'حاسبة المقاس الذكية',
      lbl_height: 'الطول', lbl_weight: 'الوزن', lbl_rec_size: 'المقاس المناسب',
      th_size: 'المقاس', th_chest: 'الصدر (سم)', th_length: 'الطول (سم)', th_shoulder: 'الكتف', th_sleeve: 'الكم',
      care_title: 'تعليمات الغسيل والعناية', care_sub: 'حافظ على عمق اللون الأسود المغسول وجودة الطباعة البارزة.',
      care1_t: 'غسيل بارد بالمقلوب (30°C)', care1_p: 'حماية طباعة الكروم والظهر والأكمام.',
      care2_t: 'ممنوع المجفف أو المبيّض', care2_p: 'التجفيف في الظل مفرود للحفاظ على الفورمة.',
      care3_t: 'الكيّ من الظهر فقط', care3_p: 'لا تضع المكواة مباشرة على أي طباعة.',
      care4_t: 'الغسيل مع ألوان داكنة', care4_p: 'سائل غسيل خفيف لثبات درجة الأسود.',
      com_meta: '@creativestore_eg · آراء حقيقية', btn_follow_ig: 'تابعنا على إنستجرام ←',
      vip_title: 'ادخل الدروب قبل الجميع بـ 24 ساعة', vip_desc: 'بدون إزعاج — فقط ريستوك ودروبات جديدة قبل الإنستجرام.',
      vip_ph: 'الإيميل أو رقم الواتساب...', vip_btn: 'اشتراك',
      sup_meta: 'توصيل 2–4 أيام · استبدال 10 أيام · استرجاع يومين',
      track_title: 'تتبع طلبك', track_desc: 'اكتب كود الطلب (جرّب CR-2026 أو الكود من طلبك الجديد).',
      btn_check: 'تحقق', ret_title: 'طلب استبدال / استرجاع',
      lbl_order_id: 'كود الطلب', lbl_phone: 'الموبايل / واتساب', lbl_req_type: 'نوع الطلب',
      opt_swap: 'تغيير مقاس', opt_refund: 'استرجاع', opt_defect: 'قطعة فيها مشكلة',
      lbl_notes: 'التفاصيل', btn_submit_req: 'إرسال الطلب',
      cart_title: 'سلة التسوق', lbl_subtotal: 'المجموع الفرعي', lbl_bundle_disc: 'خصم الباكدج', lbl_total: 'الإجمالي',
      btn_checkout: 'إتمام الطلب', search_title: 'ابحث عن كرونيك',
      in_stock: 'متاح', low_stock: 'آخر قطع', sold_out: 'خلصت',
      add_bag: 'أضف للسلة', notify_me: 'نبّهني', front: 'أمام', back: 'خلف',
      bp_bag: 'السلة', bp_all_pieces: 'كل الكرونيكات', bp_new_in: 'وصل حديثاً',
      bp_filter: 'فلتر', bp_sort: 'ترتيب', bp_availability: 'التوفر',
      bp_size_lbl: 'المقاس', bp_reset: 'مسح', btn_pack_bp: 'باكدج 2 · 1,750',
      bp_stay_title: 'خليك دايماً أول واحد', bp_stay_sub: 'دخول مبكر قبل 24 ساعة للريستوك والدروبات الجديدة قبل الإنستجرام.',
      bp_email_ph: 'الإيميل أو رقم الواتساب', bp_legal: 'بدون إزعاج — دروبات وريستوك فقط.',
      bp_size_guide: 'دليل المقاسات', bp_back: 'رجوع',

    },
  };

  const state = {
    lang: 'en',
    view: 'overview',
    filter: 'all',
    ovMode: 'gallery',
    catMode: 'grid',
    catSort: 'featured',
    availFilter: 'all',
    sizeFilter: 'all',
    activeProdId: null,
    pdpSize: null,
    pdpImgIdx: 0,
    pdpTab: 'details',
    lastScrollY: 0,
    selectedSizes: {},
    cardView: {},
    cart: JSON.parse(localStorage.getItem('cr_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('cr_wish') || '[]'),
    orders: JSON.parse(localStorage.getItem('cr_orders') || '[]'),
    bundleTier: 2,
    bundlePicks: [],
    payMethod: 'cod',
    govId: 'cairo',
  };

  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
  const pName = (p) => (state.lang === 'ar' ? p.nameAr : p.nameEn);
  const pDesc = (p) => (state.lang === 'ar' ? p.descAr : p.descEn);
  const fmt = (n) => (state.lang === 'ar' ? `${Number(n).toLocaleString('en-US')} ج.م` : `LE ${Number(n).toLocaleString('en-US')}`);
  const getSizes = (p) => (p.stock && p.stock.XXL !== undefined && !(p.stock.S > 0)) ? ['M', 'L', 'XL', 'XXL'] : (p.stock && p.stock.XXL !== undefined ? ['S', 'M', 'L', 'XL', 'XXL'] : ['S', 'M', 'L', 'XL']);
  const stockCount = (p) => Object.values(p.stock).reduce((a, b) => a + (Number(b) || 0), 0);
  const firstSize = (p) => ['M', 'L', 'S', 'XL', 'XXL'].find((s) => (p.stock[s] || 0) > 0) || null;
  const getProd = (id) => PRODUCTS.find((p) => p.id === id);

  function save() {
    localStorage.setItem('cr_cart', JSON.stringify(state.cart));
    localStorage.setItem('cr_wish', JSON.stringify(state.wishlist));
    localStorage.setItem('cr_orders', JSON.stringify(state.orders));
  }

  function toast(msg) {
    const w = document.getElementById('toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 220ms'; setTimeout(() => el.remove(), 240); }, 2300);
  }

  function statusInfo(p) {
    const cnt = stockCount(p);
    if (cnt === 0) return { cls: 'red', txt: `- ${t('sold_out')}` };
    if (cnt <= 6) return { cls: 'amber', txt: `${cnt} ${state.lang === 'ar' ? 'متبقي' : 'left'}` };
    return { cls: 'green', txt: `+ ${cnt} ${t('in_stock')}` };
  }

  function cartTotals() {
    const qty = state.cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = state.cart.reduce((s, i) => s + (i.custom ? Number(i.price || 950) : (getProd(i.id)?.price || 0)) * i.qty, 0);
    let rem = qty, disc = 0;
    const g3 = Math.floor(rem / 3); disc += g3 * CFG.bundleDeals[3].save; rem -= g3 * 3;
    const g2 = Math.floor(rem / 2); disc += g2 * CFG.bundleDeals[2].save;
    const total = Math.max(0, subtotal - disc);
    return { qty, subtotal, disc, total, freeShip: total >= CFG.freeShippingThreshold || qty >= 3 };
  }

  // ---------- View Routing + Hash History ----------
  function switchView(name, opts = {}) {
    if (name === 'catalog') name = 'overview';
    state.view = name;
    document.querySelectorAll('.view-panel').forEach((v) => v.classList.toggle('active', v.id === `view-${name}`));
    const navLabels = {
      overview: t('nav_overview'), product: state.activeProdId ? (getProd(state.activeProdId)?.sku || '') : '',
      bundle: t('nav_bundle'), wishlist: t('nav_saved'),
      fit: t('nav_fit'), community: t('nav_community'), support: t('nav_support'),
    };
    const bc = document.getElementById('bcCurrent');
    if (bc) bc.textContent = navLabels[name] || name;
    document.getElementById('appShell').classList.remove('mobile-open');

    if (!opts.keepHash) {
      const targetHash = name === 'product' && state.activeProdId ? `#product/${state.activeProdId}` : `#${name}`;
      if (location.hash !== targetHash) history.replaceState(null, '', targetHash);
    }

    if (opts.restoreScroll) {
      window.scrollTo({ top: state.lastScrollY || 0, behavior: 'auto' });
    } else if (!opts.noScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openProductPage(id, opts = {}) {
    const p = getProd(id);
    if (!p) return;
    if (state.view === 'overview') state.lastScrollY = window.scrollY || 0;
    state.activeProdId = p.id;
    state.pdpSize = null; // Broken Planet style: prompt SELECT A SIZE until user taps one
    state.pdpImgIdx = 0;
    state.pdpTab = 'details';
    closeOv('searchModal');
    closeOv('productModal');
    renderPDP();
    switchView('product', opts);
  }

  // ---------- Rotating Pink Announcement Bar ----------
  const depPct = Math.round((CFG.depositPercent || 0.25) * 100);
  const b2Price = Number(CFG.bundleDeals?.[2]?.price || 1750).toLocaleString('en-US');
  const b2Save = Number(CFG.bundleDeals?.[2]?.save || 150).toLocaleString('en-US');
  const fsLimit = Number(CFG.freeShippingThreshold || 1800).toLocaleString('en-US');
  const ANNOUNCEMENTS = {
    en: [
      `FREE SHIPPING OVER LE ${fsLimit}`,
      `2-PACK LE ${b2Price} · SAVE LE ${b2Save}`,
      `${depPct}% INSTAPAY & VF CASH DEPOSIT`,
      '10-DAY EXCHANGE · 2-DAY REFUND',
    ],
    ar: [
      `شحن مجاني فوق ${fsLimit} ج.م`,
      `باكدج 2 بـ ${b2Price} ج.م · وفّر ${b2Save} ج.م`,
      `مقدم ${depPct}% انستاباي وفودافون كاش`,
      'استبدال 10 أيام · استرجاع يومين',
    ],
  };
  let announceIdx = 0;
  let announceTimer = null;
  function updateAnnouncement(fade = false) {
    const list = ANNOUNCEMENTS[state.lang] || ANNOUNCEMENTS.en;
    const msg = list[announceIdx % list.length];
    ['bpAnnounceDesktop', 'bpAnnounceMobile'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (fade) {
        el.style.opacity = '0';
        setTimeout(() => { el.textContent = msg; el.style.opacity = '1'; }, 240);
      } else {
        el.textContent = msg;
      }
    });
  }
  function startAnnouncementLoop() {
    if (announceTimer) clearInterval(announceTimer);
    updateAnnouncement(false);
    announceTimer = setInterval(() => {
      announceIdx += 1;
      updateAnnouncement(true);
    }, 3600);
  }

  // ---------- English-Only Apply ----------
  function applyLang() {
    state.lang = 'en';
    const isAr = false;
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (I18N[state.lang][el.dataset.i18n]) el.textContent = I18N[state.lang][el.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      if (I18N[state.lang][el.dataset.i18nPh]) el.placeholder = I18N[state.lang][el.dataset.i18nPh];
    });

    const setHTML = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    setHTML('bunTitle', isAr ? 'اعمل <span class="muted">باكدجك</span>' : 'Build Your <span class="muted">Pack</span>');
    setHTML('wishTitle', isAr ? 'القطع <span class="muted">المحفوظة</span>' : 'Saved <span class="muted">Crewnecks</span>');
    setHTML('fitTitle', isAr ? 'المقاسات <span class="muted">والعناية</span>' : 'Size Chart <span class="muted">&amp; Care</span>');
    setHTML('comTitle', isAr ? 'مجتمع <span class="muted">58.6K+</span>' : '58.6K+ <span class="muted">Community</span>');
    setHTML('supTitle', isAr ? 'التتبع <span class="muted">والاستبدال</span>' : 'Track <span class="muted">&amp; Returns</span>');

    updateAnnouncement(false);
    updateHeroAndMobileBar();
    renderBPHome();
    if (state.view === 'product' && state.activeProdId) renderPDP();
    renderBundle();
    renderWishlist();
    updateSizeCalc();
    renderReviews();
    renderCart();
    switchView(state.view, { noScroll: true, keepHash: true });
  }

  function updateHeroAndMobileBar() {
    const isAr = state.lang === 'ar';
    const b2 = Number(CFG.bundleDeals?.[2]?.price || 1750).toLocaleString('en-US');
    const single = 950;
    const dep = Math.round((CFG.depositPercent || 0.25) * 100);
    const setT = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    const setH = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

    setT('crHeroEyebrow', isAr ? 'UNLIMITED · قطن ثقيل 420 GSM' : 'UNLIMITED · 420 GSM BOXY');
    setT('crHeroTitle', isAr ? 'كرونيكات ستريت وير بجودة عالية' : 'Heavyweight Drops Built to Last');
    setH('crHeroOffer', isAr
      ? `القطعة <strong>${single} ج.م</strong> · قطعتين <strong>${b2} ج.م</strong> + شحن مجاني`
      : `Single <strong>LE ${single}</strong> · 2-Pack <strong>LE ${b2}</strong> + Free Shipping`);
    setT('crHeroShopBtn', 'Shop Now');
    setT('crBadge1', '100% Cotton');
    setT('crBadge2', 'Inspect on Delivery');
    setT('crBadge3', `${dep}% Deposit`);

    setT('mobileShopLbl', 'Shop');
    setT('mobileBagLbl', 'Bag');

    const b2Save = Number(CFG.bundleDeals?.[2]?.save || 150).toLocaleString('en-US');
    const fsLimit = Number(CFG.freeShippingThreshold || 1800).toLocaleString('en-US');
    setT('lgOff1Title', `2-Pack Bundle · LE ${b2}`);
    setT('lgOff1Sub', `Save LE ${b2Save} automatically`);
    setT('lgOff2Title', 'Free Egypt Shipping');
    setT('lgOff2Sub', `Orders over LE ${fsLimit}`);
    setT('lgOff3Title', 'Inspect on Delivery');
    setT('lgOff3Sub', 'Check fabric & fit before paying');
    setT('lgOff4Title', '10-Day Exchange');
    setT('lgOff4Sub', 'Fast & easy size exchange');
  }

  let revealObserver = null;
  function observeRevealCards() {
    const cards = document.querySelectorAll('#bpCatalogSections .bp-card');
    if (!cards.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.forEach((c) => c.classList.add('is-visible'));
      return;
    }
    if (!('IntersectionObserver' in window)) {
      cards.forEach((c) => c.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -30px 0px', threshold: 0.06 });
    }
    cards.forEach((c, idx) => {
      c.classList.add('cr-reveal');
      c.style.transitionDelay = `${Math.min(idx % 4, 3) * 45}ms`;
      revealObserver.observe(c);
    });
  }

  // ---------- Broken Planet Borderless Homepage Engine ----------
  function bpMatchesFilter(p) {
    if (state.filter === 'new' && !p.isNew) return false;
    if (state.filter !== 'all' && state.filter !== 'new' && !p.category.includes(state.filter)) return false;
    if (state.availFilter === 'instock' && stockCount(p) === 0) return false;
    if (state.availFilter === 'low' && (stockCount(p) === 0 || stockCount(p) > 6)) return false;
    if (state.sizeFilter !== 'all' && (p.stock[state.sizeFilter] || 0) <= 0) return false;
    return true;
  }

  function bpSortList(arr) {
    const list = arr.slice();
    if (state.catSort === 'new') {
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.featured - b.featured);
    } else if (state.catSort === 'low-stock') {
      list.sort((a, b) => {
        const ca = stockCount(a), cb = stockCount(b);
        if (ca === 0 && cb > 0) return 1;
        if (cb === 0 && ca > 0) return -1;
        return ca - cb;
      });
    } else {
      list.sort((a, b) => a.featured - b.featured);
    }
    return list;
  }

  function bpCardHTML(p) {
    const qty = stockCount(p);
    const isOut = qty === 0;
    const isLow = qty > 0 && qty <= 6;
    const isAr = state.lang === 'ar';
    const saveAmt = p.compareAt && p.compareAt > p.price ? p.compareAt - p.price : 0;
    return `
      <article class="bp-card ${p.backImg ? 'has-back' : ''} ${isOut ? 'sold-out' : ''}" data-open-prod="${p.id}">
        <div class="bp-card-media">
          <img class="bp-img-main" src="${p.frontImg}" alt="${pName(p)}" loading="lazy" />
          ${p.backImg ? `<img class="bp-img-alt" src="${p.backImg}" alt="${pName(p)} back" loading="lazy" />` : ''}
          ${isOut ? `<span class="bp-soldout-pill">${isAr ? 'خلصت' : 'SOLD OUT'}</span>` : ''}
        </div>
        <div class="bp-card-info">
          <h3 class="bp-card-title">${pName(p)}</h3>
          <div class="bp-card-price">
            <span>${fmt(p.price)}</span>
            ${saveAmt ? `<span class="old">${fmt(p.compareAt)}</span>` : ''}
          </div>
          ${saveAmt ? `<span class="lg-card-savings">${isAr ? `وفّر ${fmt(saveAmt)}` : `Save ${fmt(saveAmt)}`}</span>` : ''}
          ${isLow ? `<span class="lg-card-urgency">${isAr ? `باقي ${qty} قطع فقط` : `Only ${qty} left`}</span>` : ''}
          ${!isOut ? `<span class="lg-card-cta">${isAr ? 'اطلب دلوقتي' : 'Buy Now'}</span>` : ''}
        </div>
      </article>
    `;
  }

  function renderBPHome() {
    const root = document.getElementById('bpCatalogSections');
    if (!root) return;
    const isAr = state.lang === 'ar';

    // Sync pill active state & sort dropdown
    document.querySelectorAll('#bpPillsRow .bp-pill[data-filter]').forEach((b) => {
      b.classList.toggle('active', b.dataset.filter === state.filter);
    });
    const sortSel = document.getElementById('bpSortSelect');
    if (sortSel) sortSel.value = state.catSort;
    document.querySelectorAll('[data-avail]').forEach((b) => b.classList.toggle('active', b.dataset.avail === state.availFilter));
    document.querySelectorAll('[data-fsize]').forEach((b) => b.classList.toggle('active', b.dataset.fsize === state.sizeFilter));

    const filtered = bpSortList(PRODUCTS.filter(bpMatchesFilter));
    const countEl = document.getElementById('bpCountLabel');
    if (countEl) {
      countEl.textContent = isAr
        ? `${filtered.length} منتجات`
        : `${filtered.length} ${filtered.length === 1 ? 'PRODUCT' : 'PRODUCTS'}`;
    }

    if (!filtered.length) {
      root.innerHTML = `<div class="bp-empty-state">
        <p>${isAr ? 'مفيش قطع مطابقة للفلتر ده.' : 'NO CREWNECKS MATCH THESE FILTERS.'}</p>
        <button type="button" class="bp-pill active" id="bpEmptyReset">${isAr ? 'عرض كل القطع' : 'SHOW ALL PIECES'}</button>
      </div>`;
      const btn = document.getElementById('bpEmptyReset');
      if (btn) btn.onclick = () => {
        state.filter = 'all'; state.availFilter = 'all'; state.sizeFilter = 'all'; state.catSort = 'featured';
        renderBPHome();
      };
      return;
    }

    const isDefaultAll = state.filter === 'all' && state.availFilter === 'all' && state.sizeFilter === 'all' && state.catSort === 'featured';
    if (isDefaultAll) {
      const sections = [
        { titleEn: 'NEW IN', titleAr: 'وصل حديثاً', items: filtered.filter((p) => p.isNew) },
        { titleEn: 'GRAPHIC & BACK PRINT', titleAr: 'جرافيك وطباعة خلفية', items: filtered.filter((p) => !p.isNew && stockCount(p) > 0 && p.category.includes('graphic')) },
        { titleEn: 'MINIMAL', titleAr: 'مينيمال', items: filtered.filter((p) => !p.isNew && stockCount(p) > 0 && !p.category.includes('graphic')) },
        { titleEn: 'ARCHIVE', titleAr: 'الأرشيف', items: filtered.filter((p) => stockCount(p) === 0) },
      ].filter((sec) => sec.items.length > 0);

      root.innerHTML = sections.map((sec) => `
        <section class="bp-section">
          <div class="bp-sec-head">
            <h2 class="bp-sec-title">${isAr ? sec.titleAr : sec.titleEn}</h2>
            <span class="bp-sec-count">${sec.items.length}</span>
          </div>
          <div class="bp-grid">${sec.items.map(bpCardHTML).join('')}</div>
        </section>
      `).join('');
    } else {
      const labelMap = {
        all: isAr ? 'كل الكرونيكات' : 'ALL CREWNECKS',
        new: isAr ? 'وصل حديثاً' : 'NEW IN',
        'front-back': isAr ? 'أمام وخلف' : 'FRONT & BACK',
        graphic: isAr ? 'جرافيك' : 'GRAPHIC',
        minimal: isAr ? 'مينيمال' : 'MINIMAL',
        archive: isAr ? 'الأرشيف' : 'ARCHIVE',
      };
      root.innerHTML = `
        <section class="bp-section">
          <div class="bp-sec-head">
            <h2 class="bp-sec-title">${labelMap[state.filter] || labelMap.all}</h2>
            <span class="bp-sec-count">${filtered.length}</span>
          </div>
          <div class="bp-grid">${filtered.map(bpCardHTML).join('')}</div>
        </section>
      `;
    }
    observeRevealCards();
  }

  // ---------- Broken Planet Full-Page Product Detail Page (PDP) ----------
  const STAR_SWATCH_SVG = (fill, stroke) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.9 6.2 6.8.8-5.05 4.7 1.35 6.7L12 17.4 6 20.8l1.35-6.7L2.3 9.4l6.8-.8L12 2.4z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  function buildPdpImages(p) {
    const imgs = [{ src: p.frontImg, label: t('front'), zoom: false }];
    if (p.backImg) imgs.push({ src: p.backImg, label: t('back'), zoom: false });
    // Detail close-up thumbnail (shows crisp graphic texture zoom!)
    imgs.push({ src: p.backImg || p.frontImg, label: state.lang === 'ar' ? 'تفاصيل' : 'Detail', zoom: true });
    return imgs;
  }

  function renderPDP() {
    const root = document.getElementById('bpProductRoot');
    const p = getProd(state.activeProdId);
    if (!root || !p) return;

    const isAr = state.lang === 'ar';
    const isOut = stockCount(p) === 0;
    const saved = state.wishlist.includes(p.id);
    const images = buildPdpImages(p);
    const activeIdx = Math.min(state.pdpImgIdx, images.length - 1);
    const curImg = images[activeIdx];
    const sz = state.pdpSize && p.stock[state.pdpSize] > 0 ? state.pdpSize : null;
    const depAmt = Math.round(p.price * (CFG.depositPercent || 0.25));

    const ctaText = sz
      ? (isAr ? `أضف للسلة · ${sz} · ${fmt(p.price)}` : `ADD TO BAG · ${sz} · ${fmt(p.price)}`)
      : (isAr ? 'اختر المقاس أولاً' : 'SELECT A SIZE');

    // Related products for COMPLETE THE LOOK (3 in-stock pieces other than current)
    const related = PRODUCTS.filter((x) => x.id !== p.id && stockCount(x) > 0).slice(0, 3);

    root.innerHTML = `
      <div class="pdp-shell">
        <!-- LEFT: Sticky Full-Height Gallery + Vertical Thumbnail Strip -->
        <div class="pdp-gallery-col">
          <div class="pdp-stage ${curImg.zoom ? 'zoom-detail' : ''}">
            <button type="button" class="pdp-stage-nav prev" id="pdpPrevImg" aria-label="Previous image">‹</button>
            <img src="${curImg.src}" alt="${pName(p)}" />
            <button type="button" class="pdp-stage-nav next" id="pdpNextImg" aria-label="Next image">›</button>
            <div class="pdp-dots">
              ${images.map((_, i) => `<button type="button" class="pdp-dot ${i === activeIdx ? 'active' : ''}" data-pdp-img="${i}" aria-label="Image ${i + 1}"></button>`).join('')}
            </div>
          </div>

          <div class="pdp-thumbs-rail">
            <button type="button" class="pdp-thumb-arrow" id="pdpThumbUp" aria-label="Previous view">
              <svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
            </button>
            <div class="pdp-thumbs-list">
              ${images.map((im, i) => `
                <button type="button" class="pdp-thumb ${i === activeIdx ? 'active' : ''} ${im.zoom ? 'zoom-thumb' : ''}" data-pdp-img="${i}" title="${im.label}">
                  <img src="${im.src}" alt="${im.label}" />
                </button>
              `).join('')}
            </div>
            <button type="button" class="pdp-thumb-arrow" id="pdpThumbDown" aria-label="Next view">
              <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
            </button>
          </div>
        </div>

        <!-- RIGHT: Scrollable Broken Planet Buy Box -->
        <div class="pdp-info-col">
          <button type="button" class="pdp-back-btn" id="pdpBackBtn">${isAr ? '→ رجوع' : '‹ BACK'}</button>

          <div class="pdp-title-row">
            <h1 class="pdp-title">${pName(p)}</h1>
            <div class="pdp-price-wrap">
              <span class="pdp-price">${fmt(p.price)}</span>
              ${p.compareAt ? `<span class="pdp-price-old">${fmt(p.compareAt)}</span>` : ''}
            </div>
          </div>

          <!-- Star Color Swatch Row (Broken Planet Signature!) -->
          <div class="pdp-color-block">
            <div class="pdp-label-line">
              <span>${isAr ? 'اللون:' : 'COLOR:'} <strong>${isAr ? (p.colorAr || 'أسود مغسول (WASHED BLACK)') : (p.colorEn || 'WASHED BLACK')}</strong></span>
            </div>
            <div class="pdp-stars-row">
              <span class="pdp-star-swatch" title="Washed Black">${STAR_SWATCH_SVG('#14161c', '#0f172a')}</span>
            </div>
          </div>

          <!-- Rectangular Size Selector + Diagonal Sold-Out Strikethrough -->
          <div class="pdp-color-block" id="pdpSizeBlock">
            <div class="pdp-label-line">
              <span>${isAr ? 'المقاس' : 'SIZE'}</span>
              <button type="button" class="pdp-size-guide-btn" id="pdpOpenSizeGuide">${t('bp_size_guide')}</button>
            </div>
            <div class="pdp-size-grid">
              ${getSizes(p).map((s) => `
                <button type="button" class="pdp-size-btn ${sz === s ? 'active' : ''}" ${!p.stock[s] ? 'disabled' : ''} data-pdp-sz="${s}">${s}</button>
              `).join('')}
            </div>
            ${sz && p.stock[sz] <= 3 ? `<div class="pdp-stock-line">${isAr ? `⚠ متبقي ${p.stock[sz]} قطع فقط في مقاس ${sz}` : `⚠ ONLY ${p.stock[sz]} LEFT IN SIZE ${sz}`}</div>` : ''}
          </div>

          <!-- Model / Fit Card -->
          <div class="pdp-model-box">
            <span class="lbl">${isAr ? 'المقاس والخامة' : 'FIT & WEIGHT'}</span>
            <p>${isAr
              ? `${p.gsm} قطن ثقيل · ${p.fitAr} · مناسب من 170 إلى 185 سم (الموديل 180 سم / 74 كجم ويرتدي مقاس M).`
              : `${p.gsm} HEAVY FLEECE · ${p.fitEn.toUpperCase()} · MODEL IS 180 CM / 74 KG, WEARING SIZE M.`}</p>
          </div>

          <!-- Primary Rectangular White CTA -->
          ${isOut
            ? `<form id="pdpNotifyForm" style="display:flex;flex-direction:column;gap:0.55rem;">
                <input class="glass-input" style="border-radius:0;height:44px;" required placeholder="${isAr ? 'الإيميل أو رقم الواتساب لإشعار الريستوك...' : 'EMAIL OR WHATSAPP FOR RESTOCK ALERT...'}" />
                <div class="pdp-cta-row">
                  <button type="submit" class="pdp-cta-btn">${t('notify_me')}</button>
                  <button type="button" class="pdp-wish-btn ${saved ? 'saved' : ''}" id="pdpWishBtn" aria-label="Save">${HEART_SVG}</button>
                </div>
              </form>`
            : `<div class="pdp-cta-row">
                <button type="button" class="pdp-cta-btn" id="pdpAddBtn">${ctaText}</button>
                <button type="button" class="pdp-wish-btn ${saved ? 'saved' : ''}" id="pdpWishBtn" aria-label="Save">${HEART_SVG}</button>
              </div>`
          }

          <!-- Egyptian 25% Deposit / BNPL-Style Row -->
          <div class="pdp-deposit-line">
            <span class="pdp-mint-badge">INSTAPAY / VF CASH</span>
            <span>${isAr ? `مقدم 25% (${fmt(depAmt)}) · والباقي كاش عند الاستلام` : `25% deposit (${fmt(depAmt)}) · Rest cash on delivery`}</span>
          </div>

          <p class="pdp-shipping-note">
            ${isAr
              ? 'شحن مجاني فوق 1,800 ج.م أو الدفع الكامل · استبدال خلال 10 أيام · استرجاع خلال يومين · التوصيل 2–4 أيام.'
              : 'FREE EGYPT SHIPPING OVER LE 1,800 OR 100% PREPAID · 10-DAY EXCHANGE · 2-DAY REFUND · DISPATCHED IN 2–4 DAYS.'}
          </p>

          <!-- 2-Tab Switcher (Details | Shipping & Returns) -->
          <div class="pdp-tabs">
            <button type="button" class="pdp-tab-btn ${state.pdpTab === 'details' ? 'active' : ''}" data-pdp-tab="details">${isAr ? 'التفاصيل' : 'Details'}</button>
            <button type="button" class="pdp-tab-btn ${state.pdpTab === 'shipping' ? 'active' : ''}" data-pdp-tab="shipping">${isAr ? 'الشحن والاستبدال' : 'Shipping & Returns'}</button>
          </div>
          <div class="pdp-tab-body">
            ${state.pdpTab === 'details'
              ? `<strong class="lead">${isAr ? 'متاح للشحن الفوري · كمية محدودة.' : 'READY TO SHIP · LIMITED DROP.'}</strong>
                 <ul>
                   <li>${p.gsm} ${isAr ? 'قطن فليس ثقيل أسود مغسول' : 'HEAVYWEIGHT WASHED-BLACK COTTON FLEECE'}</li>
                   <li>${isAr ? p.printAr : p.printEn.toUpperCase()}</li>
                   <li>${isAr ? p.fitAr : p.fitEn.toUpperCase()}</li>
                   <li>${isAr ? 'أكتاف ساقطة مريحة (Boxy Drop-Shoulder)' : 'DROPPED-SHOULDER BOXY SILHOUETTE'}</li>
                   <li>${isAr ? 'غسيل بارد بالمقلوب (30°C) للحفاظ على الطباعة' : 'COLD WASH INSIDE-OUT (30°C) TO PROTECT PRINTS'}</li>
                 </ul>
                 <p>${pDesc(p)}</p>`
              : `<strong class="lead">${isAr ? 'الشحن داخل مصر (2–4 أيام عمل)' : 'EGYPT DELIVERY (2–4 WORKING DAYS)'}</strong>
                 <ul>
                   <li>${isAr ? 'القاهرة والجيزة: 75 ج.م' : 'CAIRO & GIZA: LE 75'}</li>
                   <li>${isAr ? 'الإسكندرية: 85 ج.م' : 'ALEXANDRIA: LE 85'}</li>
                   <li>${isAr ? 'الدلتا ومدن القناة: 95 ج.م' : 'DELTA & CANAL CITIES: LE 95'}</li>
                   <li>${isAr ? 'الصعيد والبحر الأحمر: 115–120 ج.م' : 'UPPER EGYPT & RED SEA: LE 115–120'}</li>
                   <li>${isAr ? 'استبدال المقاس خلال 10 أيام واسترجاع خلال يومين عبر واتساب 01027078745' : '10-DAY SIZE EXCHANGE & 2-DAY REFUND VIA WHATSAPP 01027078745'}</li>
                 </ul>`
            }
          </div>

          <!-- COMPLETE THE LOOK (3 cards side-by-side) -->
          <div class="pdp-ctl-section">
            <h3 class="pdp-ctl-heading">${isAr ? 'كمّل الإطلالة (خصم الباكدج -150 ج)' : 'COMPLETE THE LOOK'}</h3>
            <div class="pdp-ctl-grid">
              ${related.map((rp) => {
                const availSizes = getSizes(rp).filter((s) => (rp.stock[s] || 0) > 0);
                return `
                  <div class="pdp-ctl-card">
                    <div class="pdp-ctl-img" data-open-prod="${rp.id}">
                      <img src="${rp.frontImg}" alt="${pName(rp)}" loading="lazy" />
                    </div>
                    <div class="pdp-ctl-title" data-open-prod="${rp.id}">${pName(rp)}</div>
                    <div class="pdp-ctl-price">${fmt(rp.price)}</div>
                    <select class="pdp-ctl-select" id="ctlSz-${rp.id}" aria-label="Select size">
                      ${availSizes.map((s) => `<option value="${s}">${isAr ? `مقاس ${s}` : `SIZE ${s}`}</option>`).join('')}
                    </select>
                    <button type="button" class="pdp-ctl-add" data-ctl-add="${rp.id}">${isAr ? 'أضف للسلة' : 'ADD TO BAG'}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire PDP events
    document.getElementById('pdpBackBtn').onclick = () => switchView('overview', { restoreScroll: true });

    const setImg = (i) => {
      state.pdpImgIdx = (i + images.length) % images.length;
      renderPDP();
    };
    root.querySelectorAll('[data-pdp-img]').forEach((b) => { b.onclick = () => setImg(Number(b.dataset.pdpImg)); });
    document.getElementById('pdpThumbUp').onclick = () => setImg(activeIdx - 1);
    document.getElementById('pdpThumbDown').onclick = () => setImg(activeIdx + 1);
    document.getElementById('pdpPrevImg').onclick = () => setImg(activeIdx - 1);
    document.getElementById('pdpNextImg').onclick = () => setImg(activeIdx + 1);

    root.querySelectorAll('[data-pdp-sz]').forEach((b) => {
      b.onclick = () => {
        state.pdpSize = b.dataset.pdpSz;
        state.selectedSizes[p.id] = state.pdpSize;
        renderPDP();
      };
    });

    root.querySelectorAll('[data-pdp-tab]').forEach((b) => {
      b.onclick = () => { state.pdpTab = b.dataset.pdpTab; renderPDP(); };
    });

    document.getElementById('pdpOpenSizeGuide').onclick = openSizeGuideModal;

    const wishBtn = document.getElementById('pdpWishBtn');
    if (wishBtn) {
      wishBtn.onclick = () => {
        const i = state.wishlist.indexOf(p.id);
        if (i >= 0) { state.wishlist.splice(i, 1); toast(isAr ? 'تمت الإزالة' : 'Removed from Saved'); }
        else { state.wishlist.push(p.id); toast(isAr ? 'تم الحفظ على جهازك' : 'Saved on this device'); }
        save(); renderWishlist(); renderPDP();
      };
    }

    const addBtn = document.getElementById('pdpAddBtn');
    if (addBtn) {
      addBtn.onclick = () => {
        if (!sz) {
          addBtn.classList.remove('shake'); void addBtn.offsetWidth; addBtn.classList.add('shake');
          toast(isAr ? 'اختر المقاس الأول!' : 'Please select a size first');
          return;
        }
        addCart(p.id, sz, true);
      };
    }

    const nf = document.getElementById('pdpNotifyForm');
    if (nf) {
      nf.onsubmit = (e) => {
        e.preventDefault();
        toast(isAr ? 'هننبّهك أول ما تتوفر!' : 'Saved for restock alert!');
        nf.reset();
      };
    }

    root.querySelectorAll('[data-ctl-add]').forEach((b) => {
      b.onclick = () => {
        const rid = b.dataset.ctlAdd;
        const rsz = document.getElementById(`ctlSz-${rid}`)?.value || firstSize(getProd(rid));
        addCart(rid, rsz, true);
      };
    });
  }

  function openSizeGuideModal() {
    const body = document.getElementById('sgModalBody');
    if (body) {
      body.innerHTML = SIZE_CHART.map((r) => `
        <tr><td><strong>${r.size}</strong></td><td>${r.chest}</td><td>${r.length}</td><td>${r.shoulder}</td><td>${r.sleeve}</td></tr>
      `).join('');
    }
    const hint = document.getElementById('sgHint');
    if (hint) {
      hint.textContent = state.lang === 'ar'
        ? 'قصّة بوكسي بأكتاف ساقطة. خد مقاس أصغر لو بتحب اللبس مظبوط أكتر.'
        : 'Boxy drop-shoulder cut. Size down for a closer fit.';
    }
    openOv('sizeGuideModal');
  }

  // ---------- Ticker Strip (kept null-safe for compat) ----------
  function renderTicker() {
    const track = document.getElementById('tickerTrack');
    if (!track) return;
    const html = PRODUCTS.slice(0, 7).map((p) => {
      const st = statusInfo(p);
      return `
        <button type="button" class="ticker-item" data-open-prod="${p.id}">
          <img src="${p.frontImg}" alt="" />
          <strong>${p.sku}</strong>
          <span class="price">${fmt(p.price)}</span>
          <span class="status-pill ${st.cls}" style="padding:0.12rem 0.45rem;font-size:0.62rem;">${st.txt}</span>
        </button>
        <span class="ticker-div"></span>
      `;
    }).join('');
    track.innerHTML = html + html;
  }

  // ---------- Shared SVG Icons & Stock Micro-Status ----------
  const HEART_SVG = '<svg viewBox="0 0 24 24"><path d="M12 20.4l-1.45-1.32C5.4 14.4 2 11.32 2 7.5 2 4.5 4.42 2.1 7.45 2.1c1.74 0 3.41.81 4.55 2.09A6.06 6.06 0 0116.55 2.1C19.58 2.1 22 4.5 22 7.5c0 3.82-3.4 6.9-8.55 11.58L12 20.4z"/></svg>';
  const EXPAND_SVG = '<svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';

  function resolveSelectedSize(p) {
    const cur = state.selectedSizes[p.id];
    const sel = cur && p.stock[cur] > 0 ? cur : firstSize(p);
    if (sel) state.selectedSizes[p.id] = sel;
    return sel;
  }

  function badgeText(p) {
    return state.lang === 'ar' ? (p.badgeAr || t('in_stock')) : (p.badgeEn || t('in_stock'));
  }

  function badgeClass(p) {
    if (stockCount(p) === 0 || p.badgeType === 'out') return 'red';
    if (p.badgeType === 'warn' || stockCount(p) <= 6) return 'amber';
    return 'green';
  }

  function stockMicroHTML(p, sz) {
    const total = stockCount(p);
    const isAr = state.lang === 'ar';
    if (total === 0) {
      return `<div class="stock-micro out"><span class="dot"></span>${isAr ? 'الأرشيف · سجّل لإشعار إعادة التوفر' : 'Archive · Join restock alerts'}</div>`;
    }
    const szQty = sz ? (p.stock[sz] || 0) : total;
    if (szQty <= 3) {
      return `<div class="stock-micro warn"><span class="dot"></span>${isAr ? `متبقي ${szQty} فقط في مقاس ${sz}` : `Only ${szQty} left in ${sz}`}</div>`;
    }
    return `<div class="stock-micro"><span class="dot"></span>${isAr ? `جاهز للشحن · ${total} قطعة متاحة` : `Ready to ship · ${total} pcs available`}</div>`;
  }

  function renderTableRows(list) {
    return list.map((p, idx) => {
      const st = statusInfo(p);
      const isOut = stockCount(p) === 0;
      return `
        <tr data-open-prod="${p.id}">
          <td style="font-family:var(--font-mono);color:var(--text-dim);">#${idx + 1}</td>
          <td>
            <div class="tbl-product">
              <img src="${p.frontImg}" alt="${pName(p)}" class="tbl-thumb" loading="lazy" />
              <div><strong>${pName(p)}</strong><span>${p.sku} · ${p.gsm}</span></div>
            </div>
          </td>
          <td style="font-family:var(--font-mono);font-weight:600;color:#fff;">${fmt(p.price)}</td>
          <td style="color:var(--text-muted);font-size:0.8rem;">${state.lang === 'ar' ? p.printAr : p.printEn}</td>
          <td><span class="status-pill ${st.cls}">${st.txt}</span></td>
          <td>
            ${isOut
              ? `<button type="button" class="btn btn-glass btn-sm" data-open-prod="${p.id}">${t('notify_me')}</button>`
              : `<button type="button" class="btn btn-indigo btn-sm" data-quick-add="${p.id}">+ ${t('add_bag')}</button>`
            }
          </td>
        </tr>
      `;
    }).join('');
  }

  // ---------- 3 Signature Showcase Cards (Spotlight Top 3) ----------
  function renderFeatureCards() {
    const grid = document.getElementById('featureCardsGrid');
    if (!grid) return;
    const picks = PRODUCTS.slice(0, 3);
    grid.innerHTML = picks.map((p) => {
      const isOut = stockCount(p) === 0;
      const saved = state.wishlist.includes(p.id);
      const view = state.cardView[p.id] || 'front';
      const showBack = Boolean(p.backImg && view === 'back');
      const sel = resolveSelectedSize(p);
      return `
        <article class="feature-card ${isOut ? 'sold-out' : ''}">
          <div class="fc-stage ${p.backImg ? 'has-back' : ''} ${showBack ? 'show-back' : ''}" data-open-prod="${p.id}">
            <div class="prod-badges">
              <span class="status-pill ${badgeClass(p)}">${badgeText(p)}</span>
              ${p.backImg ? `<span class="badge-2view">${state.lang === 'ar' ? 'أمام / خلف' : '2-VIEW'}</span>` : ''}
            </div>
            <div class="prod-top-actions">
              <button type="button" class="wish-btn ${saved ? 'saved' : ''}" data-wish="${p.id}" aria-label="Save">${HEART_SVG}</button>
              <button type="button" class="qv-btn" data-open-prod="${p.id}" aria-label="Quick view">${EXPAND_SVG}</button>
            </div>
            <div class="fc-stage-floor"></div>
            <img class="img-main" src="${p.frontImg}" alt="${pName(p)}" />
            ${p.backImg ? `<img class="img-alt" src="${p.backImg}" alt="${pName(p)} back" loading="lazy" />` : ''}
            ${p.backImg ? `
              <div class="angle-switch">
                <button type="button" class="angle-btn ${view === 'front' ? 'active' : ''}" data-angle="${p.id}:front">${t('front')}</button>
                <button type="button" class="angle-btn ${view === 'back' ? 'active' : ''}" data-angle="${p.id}:back">${t('back')}</button>
              </div>
            ` : ''}
          </div>
          <div class="fc-meta">
            <div class="fc-info-row">
              <div style="min-width:0;">
                <span class="fc-sku">${p.sku} · ${p.gsm}</span>
                <div class="fc-name" data-open-prod="${p.id}">${pName(p)}</div>
                <div class="fc-print">${state.lang === 'ar' ? p.printAr : p.printEn}</div>
              </div>
              <div class="fc-price-box">
                <div class="fc-price">${fmt(p.price)}</div>
                ${p.compareAt ? `<span class="fc-price-old">${fmt(p.compareAt)}</span>` : ''}
              </div>
            </div>
            <div class="fc-actions-foot">
              ${stockMicroHTML(p, sel)}
              <div class="size-row">
                ${getSizes(p).map((s) => `<button type="button" class="size-chip ${sel === s ? 'active' : ''}" ${!p.stock[s] ? 'disabled' : ''} data-sz="${p.id}:${s}">${s}</button>`).join('')}
              </div>
              ${isOut
                ? `<button type="button" class="btn btn-glass btn-sm btn-full" data-open-prod="${p.id}">${t('notify_me')}</button>`
                : `<button type="button" class="btn btn-primary btn-sm btn-full" data-add="${p.id}">+ ${t('add_bag')}</button>`
              }
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ---------- Overview Full Collection (Gallery default + Table toggle) ----------
  function renderOverviewCollection() {
    const galleryEl = document.getElementById('overviewGalleryGrid');
    if (!galleryEl) return;
    const tableWrap = document.getElementById('overviewTableWrap');
    const tbody = document.getElementById('overviewTableBody');
    const countChip = document.getElementById('ovCountChip');
    if (countChip) countChip.textContent = state.lang === 'ar' ? `${PRODUCTS.length} قطع` : `${PRODUCTS.length} pcs`;
    document.querySelectorAll('[data-ov-mode]').forEach((b) => b.classList.toggle('active', b.dataset.ovMode === state.ovMode));
    galleryEl.style.display = state.ovMode === 'gallery' ? 'grid' : 'none';
    tableWrap.style.display = state.ovMode === 'table' ? 'block' : 'none';
    galleryEl.innerHTML = PRODUCTS.map(prodCardHTML).join('');
    tbody.innerHTML = renderTableRows(PRODUCTS);
  }

  function renderOverviewTable() {
    renderOverviewCollection();
  }

  // ---------- Product Card HTML (shared by Drop Hub Gallery, Catalog & Wishlist) ----------
  function prodCardHTML(p) {
    const isOut = stockCount(p) === 0;
    const saved = state.wishlist.includes(p.id);
    const view = state.cardView[p.id] || 'front';
    const showBack = Boolean(p.backImg && view === 'back');
    const sel = resolveSelectedSize(p);

    return `
      <article class="prod-card ${isOut ? 'sold-out' : ''}">
        <div class="prod-media ${p.backImg ? 'has-back' : ''} ${showBack ? 'show-back' : ''}" data-open-prod="${p.id}">
          <div class="prod-badges">
            <span class="status-pill ${badgeClass(p)}">${badgeText(p)}</span>
            ${p.backImg ? `<span class="badge-2view">${state.lang === 'ar' ? 'أمام / خلف' : '2-VIEW'}</span>` : ''}
          </div>
          <div class="prod-top-actions">
            <button type="button" class="wish-btn ${saved ? 'saved' : ''}" data-wish="${p.id}" aria-label="Save">${HEART_SVG}</button>
            <button type="button" class="qv-btn" data-open-prod="${p.id}" aria-label="Quick view">${EXPAND_SVG}</button>
          </div>
          <img class="img-main" src="${p.frontImg}" alt="${pName(p)}" loading="lazy" />
          ${p.backImg ? `<img class="img-alt" src="${p.backImg}" alt="${pName(p)} back" loading="lazy" />` : ''}
          ${p.backImg ? `
            <div class="angle-switch">
              <button type="button" class="angle-btn ${view === 'front' ? 'active' : ''}" data-angle="${p.id}:front">${t('front')}</button>
              <button type="button" class="angle-btn ${view === 'back' ? 'active' : ''}" data-angle="${p.id}:back">${t('back')}</button>
            </div>
          ` : ''}
        </div>
        <div class="prod-head">
          <div class="prod-head-info" data-open-prod="${p.id}">
            <span class="sku">${p.sku} · ${p.gsm}</span>
            <h4>${pName(p)}</h4>
          </div>
          <div class="prod-price">${fmt(p.price)}${p.compareAt ? `<span class="old">${fmt(p.compareAt)}</span>` : ''}</div>
        </div>
        <div class="prod-foot">
          ${stockMicroHTML(p, sel)}
          <div class="size-row">
            ${getSizes(p).map((s) => `<button type="button" class="size-chip ${sel === s ? 'active' : ''}" ${!p.stock[s] ? 'disabled' : ''} data-sz="${p.id}:${s}">${s}</button>`).join('')}
          </div>
          ${isOut
            ? `<button type="button" class="btn btn-glass btn-sm btn-full" data-open-prod="${p.id}">${t('notify_me')}</button>`
            : `<button type="button" class="btn btn-primary btn-sm btn-full" data-add="${p.id}">+ ${t('add_bag')}</button>`
          }
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;
    const tableWrap = document.getElementById('catalogTableWrap');
    const tbody = document.getElementById('catalogTableBody');
    const countChip = document.getElementById('catCountChip');
    const sortSel = document.getElementById('catSortSelect');
    if (sortSel) sortSel.value = state.catSort;

    let list = (state.filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category.includes(state.filter))).slice();
    if (state.catSort === 'new') {
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.featured - b.featured);
    } else if (state.catSort === 'low-stock') {
      list.sort((a, b) => {
        const ca = stockCount(a), cb = stockCount(b);
        if (ca === 0 && cb > 0) return 1;
        if (cb === 0 && ca > 0) return -1;
        return ca - cb;
      });
    } else {
      list.sort((a, b) => a.featured - b.featured);
    }

    if (countChip) {
      countChip.textContent = state.lang === 'ar' ? `${list.length} قطع` : `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
    }
    document.querySelectorAll('[data-cat-mode]').forEach((b) => b.classList.toggle('active', b.dataset.catMode === state.catMode));
    grid.style.display = state.catMode === 'grid' ? 'grid' : 'none';
    tableWrap.style.display = state.catMode === 'table' ? 'block' : 'none';
    grid.innerHTML = list.map(prodCardHTML).join('');
    tbody.innerHTML = renderTableRows(list);
  }

  function renderWishlist() {
    const grid = document.getElementById('wishlistGrid');
    document.getElementById('sideWishCount').textContent = state.wishlist.length;
    if (!state.wishlist.length) {
      grid.innerHTML = `<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:2.8rem;color:var(--text-muted);">
        <p style="margin-bottom:0.9rem;">${state.lang === 'ar' ? 'لسه مفيش كرونيكات محفوظة.' : 'No saved crewnecks yet. Tap the heart icon on any piece.'}</p>
        <button type="button" class="btn btn-indigo btn-sm" data-nav="catalog">${state.lang === 'ar' ? 'تصفح الكرونيكات' : 'Browse Crewnecks'}</button>
      </div>`;
      return;
    }
    grid.innerHTML = state.wishlist.map((id) => getProd(id)).filter(Boolean).map(prodCardHTML).join('');
  }

  // ---------- Bundle Builder ----------
  function renderBundle() {
    const picker = document.getElementById('bundlePickerGrid');
    const slots = document.getElementById('bundleSlots');
    const btn = document.getElementById('addBundleBtn');
    picker.innerHTML = PRODUCTS.map((p) => {
      const picked = state.bundlePicks.some((x) => x.id === p.id);
      return `<button type="button" class="bp-item ${picked ? 'picked' : ''}" ${stockCount(p) === 0 ? 'disabled' : ''} data-bp="${p.id}">
        <img src="${p.frontImg}" alt="${pName(p)}" /><span>${pName(p)}</span>
      </button>`;
    }).join('');

    const html = [];
    for (let i = 0; i < state.bundleTier; i++) {
      const pk = state.bundlePicks[i];
      if (pk) {
        const p = getProd(pk.id);
        html.push(`<div class="bundle-slot filled">
          <img src="${p.frontImg}" alt="${pName(p)}" />
          <div style="flex:1;min-width:0;"><strong style="font-size:0.82rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${pName(p)}</strong><span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-dim);">${p.sku}</span></div>
          <select class="glass-input" style="width:66px;min-height:32px;padding:0.2rem 0.45rem;font-family:var(--font-mono);font-size:0.74rem;" data-bp-sz="${i}">
            ${getSizes(p).filter((s) => (p.stock[s] || 0) > 0).map((s) => `<option value="${s}" ${pk.size === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button type="button" style="color:var(--text-muted);font-size:1.1rem;padding:0 4px;" data-bp-rem="${i}">×</button>
        </div>`);
      } else {
        html.push(`<div class="bundle-slot"><span style="font-size:0.75rem;color:var(--text-dim);">${state.lang === 'ar' ? `اختار القطعة ${i + 1}` : `Slot ${i + 1} — Pick a crewneck`}</span></div>`);
      }
    }
    slots.innerHTML = html.join('');

    const n = state.bundlePicks.length;
    const deal = CFG.bundleDeals[state.bundleTier];
    const ready = n === state.bundleTier;
    document.getElementById('bundleCountPill').textContent = `${n} / ${state.bundleTier}`;
    document.getElementById('bunRegular').textContent = fmt(n * 950);
    document.getElementById('bunSave').textContent = `- ${fmt(ready ? deal.save : 0)}`;
    document.getElementById('bunFinal').textContent = fmt(ready ? deal.price : n * 950);
    btn.disabled = !ready;
    btn.textContent = ready
      ? (state.lang === 'ar' ? `أضف الباكدج · ${fmt(deal.price)}` : `Add Pack · ${fmt(deal.price)}`)
      : (state.lang === 'ar' ? `اختار ${state.bundleTier - n} أخرى` : `Select ${state.bundleTier - n} More`);
  }

  // ---------- Size Finder & Reviews ----------
  function updateSizeCalc() {
    const h = Number(document.getElementById('heightRange').value);
    const w = Number(document.getElementById('weightRange').value);
    document.getElementById('heightVal').textContent = `${h} cm`;
    document.getElementById('weightVal').textContent = `${w} kg`;
    let sz = 'M';
    if (w < 66 && h < 174) sz = 'S';
    else if (w <= 79 && h <= 182) sz = 'M';
    else if (w <= 92 && h <= 190) sz = 'L';
    else sz = 'XL';
    document.getElementById('calcSize').textContent = sz;
    document.getElementById('calcNote').textContent = state.lang === 'ar' ? `مناسب لطول ${h} سم / وزن ${w} كجم` : `Matched for ${h} cm / ${w} kg`;
    document.getElementById('sizeTableBody').innerHTML = SIZE_CHART.map((r) => `
      <tr class="${r.size === sz ? 'hl' : ''}"><td><strong>${r.size}</strong></td><td>${r.chest}</td><td>${r.length}</td><td>${r.shoulder}</td><td>${r.sleeve}</td></tr>
    `).join('');
  }

  function renderReviews() {
    document.getElementById('reviewsGrid').innerHTML = REVIEWS.map((r) => `
      <article class="panel-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
        <div>
          <span style="color:#f5f6fa;letter-spacing:0.15em;font-size:0.78rem;">★★★★★</span>
          <p style="font-size:0.88rem;line-height:1.6;margin-top:0.65rem;color:var(--text-bright);">“${state.lang === 'ar' ? r.ar : r.en}”</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding-top:0.75rem;border-top:1px solid var(--border);">
          <div><strong style="font-size:0.82rem;display:block;">${r.name}</strong><span style="font-size:0.68rem;color:var(--text-dim);">${state.lang === 'ar' ? r.cityAr : r.cityEn}</span></div>
          <span class="status-pill slate">${r.item}</span>
        </div>
      </article>
    `).join('');
  }

  // ---------- Cart ----------
  function addCart(id, size, open = true) {
    const p = getProd(id);
    if (!p || !size || p.stock[size] <= 0) return;
    const ex = state.cart.find((i) => i.id === id && i.size === size);
    if (ex) ex.qty += 1; else state.cart.push({ id, size, qty: 1 });
    save();
    renderCart();
    toast(state.lang === 'ar' ? `تمت إضافة ${pName(p)} (${size})` : `Added ${pName(p)} (${size})`);
    if (open) openOv('cartDrawer');
  }

  function renderCart() {
    const totals = cartTotals();
    const sc = document.getElementById('sideCartCount'); if (sc) sc.textContent = totals.qty;
    document.getElementById('topBagCount').textContent = totals.qty;
    const mbc = document.getElementById('mobileBagCount'); if (mbc) mbc.textContent = totals.qty;
    const pct = Math.min(100, Math.round((totals.total / CFG.freeShippingThreshold) * 100));
    document.getElementById('shipBarFill').style.width = `${pct}%`;
    document.getElementById('shipBarText').textContent = totals.freeShip
      ? (state.lang === 'ar' ? '✓ شحن مجاني مفعّل' : '✓ Free Egypt Shipping Unlocked')
      : (state.lang === 'ar' ? `أضف ${fmt(CFG.freeShippingThreshold - totals.total)} للشحن المجاني` : `Add ${fmt(CFG.freeShippingThreshold - totals.total)} for Free Shipping`);

    const body = document.getElementById('cartBody');
    body.innerHTML = state.cart.length ? state.cart.map((it, idx) => {
      if (it.custom) {
        return `<div class="cart-row">
          <img src="${it.previewFront || 'assets/brand/blank-front.webp'}" alt="${it.name}" />
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;">
            <div><strong style="font-size:0.84rem;display:block;">${it.name}</strong><span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-dim);">${it.colorName} · ${it.size} · ${fmt(it.price)}</span></div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.35rem;gap:0.4rem;">
              <div class="qty-box"><button type="button" data-qty="${idx}:-1">−</button><span>${it.qty}</span><button type="button" data-qty="${idx}:1">+</button></div>
              <div style="display:flex;gap:0.55rem;align-items:center;">
                <button type="button" style="font-size:0.72rem;color:var(--pill-slate-fg);" data-edit-custom="${idx}">${state.lang === 'ar' ? 'تعديل' : 'Edit'}</button>
                <button type="button" style="font-size:0.72rem;color:var(--text-dim);" data-rm-cart="${idx}">${state.lang === 'ar' ? 'حذف' : 'Remove'}</button>
              </div>
            </div>
          </div>
        </div>`;
      }
      const p = getProd(it.id);
      if (!p) return '';
      return `<div class="cart-row">
        <img src="${p.frontImg}" alt="${pName(p)}" />
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;">
          <div><strong style="font-size:0.84rem;display:block;">${pName(p)}</strong><span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-dim);">${p.sku} · ${it.size} · ${fmt(p.price)}</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.35rem;">
            <div class="qty-box"><button type="button" data-qty="${idx}:-1">−</button><span>${it.qty}</span><button type="button" data-qty="${idx}:1">+</button></div>
            <button type="button" style="font-size:0.72rem;color:var(--text-dim);" data-rm-cart="${idx}">${state.lang === 'ar' ? 'حذف' : 'Remove'}</button>
          </div>
        </div>
      </div>`;
    }).join('') : `<div style="text-align:center;padding:2.5rem 1rem;color:var(--text-dim);">${state.lang === 'ar' ? 'السلة فاضية حالياً.' : 'Your bag is empty.'}</div>`;

    document.getElementById('cartSub').textContent = fmt(totals.subtotal);
    document.getElementById('cartDiscRow').style.display = totals.disc > 0 ? 'flex' : 'none';
    document.getElementById('cartDisc').textContent = `- ${fmt(totals.disc)}`;
    document.getElementById('cartTotal').textContent = fmt(totals.total);
    document.getElementById('checkoutBtn').disabled = !state.cart.length;
  }

  // ---------- Product Detail Modal ----------
  function openProdModal(id) {
    const p = getProd(id);
    if (!p) return;
    const isOut = stockCount(p) === 0;
    let img = (state.cardView[p.id] === 'back' && p.backImg) ? p.backImg : p.frontImg;
    let sz = resolveSelectedSize(p);

    const syncAll = () => { renderFeatureCards(); renderOverviewCollection(); renderCatalog(); renderWishlist(); };

    const draw = () => {
      const isAr = state.lang === 'ar';
      const saved = state.wishlist.includes(p.id);
      document.getElementById('productModalBody').innerHTML = `
        <div class="pm-grid">
          <div class="pm-media">
            <div class="pm-media-top">
              <span class="status-pill ${badgeClass(p)}">${badgeText(p)}</span>
              ${p.backImg ? `<span class="badge-2view">${isAr ? 'أمام / خلف' : '2-VIEW'}</span>` : ''}
            </div>
            <img src="${img}" alt="${pName(p)}" />
            ${p.backImg ? `<div class="angle-switch" style="position:relative;bottom:auto;inset-inline-start:auto;transform:none;">
              <button type="button" class="angle-btn ${img === p.frontImg ? 'active' : ''}" data-pm-v="front">${t('front')}</button>
              <button type="button" class="angle-btn ${img === p.backImg ? 'active' : ''}" data-pm-v="back">${t('back')}</button>
            </div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.95rem;padding-top:0.15rem;">
            <div>
              <span style="font-family:var(--font-mono);font-size:0.66rem;color:var(--text-dim);letter-spacing:0.06em;">${p.sku} · ${p.gsm}</span>
              <h2 style="font-size:1.45rem;margin-top:0.25rem;line-height:1.22;">${pName(p)}</h2>
              <div class="pm-price-row">
                <span class="cur">${fmt(p.price)}</span>
                ${p.compareAt ? `<span class="old">${fmt(p.compareAt)}</span>` : ''}
              </div>
            </div>
            <p style="font-size:0.86rem;color:var(--text-muted);line-height:1.62;">${pDesc(p)}</p>
            <div class="pm-specs-grid">
              <div class="pm-spec-box"><span>${isAr ? 'وزن القماش' : 'Weight'}</span><strong>${p.gsm}</strong></div>
              <div class="pm-spec-box"><span>${isAr ? 'القصّة' : 'Fit'}</span><strong>${isAr ? p.fitAr : p.fitEn}</strong></div>
              <div class="pm-spec-box wide"><span>${isAr ? 'التنفيذ والطباعة' : 'Print Spec'}</span><strong>${isAr ? p.printAr : p.printEn}</strong></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:0.48rem;">
              <div class="pm-size-head">
                <label>${isAr ? 'اختر المقاس' : 'Select Size'}</label>
                <button type="button" class="pm-size-link" id="pmFitGuide">${isAr ? 'اعرف مقاسك ←' : 'Find my size →'}</button>
              </div>
              <div class="size-row">
                ${getSizes(p).map((s) => `<button type="button" class="size-chip ${sz === s ? 'active' : ''}" ${!p.stock[s] ? 'disabled' : ''} data-pm-sz="${s}">${s}</button>`).join('')}
              </div>
              ${stockMicroHTML(p, sz)}
            </div>
            ${isOut
              ? `<form id="notifyForm" style="display:flex;flex-direction:column;gap:0.55rem;"><input class="glass-input" required placeholder="${isAr ? 'الإيميل أو رقم الواتساب...' : 'Email or WhatsApp...'}" /><div class="pm-actions-row"><button type="submit" class="btn btn-primary btn-full">${t('notify_me')}</button><button type="button" class="pm-wish-btn ${saved ? 'saved' : ''}" id="pmWish" aria-label="Save">${HEART_SVG}</button></div></form>`
              : `<div class="pm-actions-row"><button type="button" class="btn btn-primary" id="pmAdd">+ ${t('add_bag')} · ${fmt(p.price)}</button><button type="button" class="pm-wish-btn ${saved ? 'saved' : ''}" id="pmWish" aria-label="Save">${HEART_SVG}</button></div>`
            }
          </div>
        </div>`;
      const root = document.getElementById('productModalBody');
      root.querySelectorAll('[data-pm-v]').forEach((b) => { b.onclick = () => { const v = b.dataset.pmV; img = v === 'back' ? p.backImg : p.frontImg; state.cardView[p.id] = v; draw(); syncAll(); }; });
      root.querySelectorAll('[data-pm-sz]').forEach((b) => { b.onclick = () => { sz = b.dataset.pmSz; state.selectedSizes[p.id] = sz; draw(); syncAll(); }; });
      const fg = document.getElementById('pmFitGuide');
      if (fg) fg.onclick = () => { closeOv('productModal'); switchView('fit'); };
      const wb = document.getElementById('pmWish');
      if (wb) wb.onclick = () => {
        const i = state.wishlist.indexOf(p.id);
        if (i >= 0) { state.wishlist.splice(i, 1); toast(isAr ? 'تمت الإزالة' : 'Removed from Saved'); }
        else { state.wishlist.push(p.id); toast(isAr ? 'تم الحفظ على جهازك' : 'Saved on this device'); }
        save(); draw(); syncAll();
      };
      const add = document.getElementById('pmAdd');
      if (add) add.onclick = () => { closeOv('productModal'); addCart(p.id, sz, true); };
      const nf = document.getElementById('notifyForm');
      if (nf) nf.onsubmit = (e) => { e.preventDefault(); closeOv('productModal'); toast(isAr ? 'هننبّهك أول ما تتوفر!' : 'Saved for restock alert!'); };
    };
    draw();
    openOv('productModal');
  }

  // ---------- Search ----------
  function renderSearch(q = '') {
    const query = q.trim().toLowerCase();
    const list = query ? PRODUCTS.filter((p) => `${p.nameEn} ${p.nameAr} ${p.sku}`.toLowerCase().includes(query)) : PRODUCTS.slice(0, 6);
    document.getElementById('searchResults').innerHTML = list.map((p) => `
      <button type="button" class="bundle-slot filled" style="text-align:start;cursor:pointer;" data-open-prod="${p.id}" data-close="searchModal">
        <img src="${p.frontImg}" alt="" /><div style="min-width:0;"><strong style="font-size:0.8rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${pName(p)}</strong><span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-muted);">${fmt(p.price)}</span></div>
      </button>`).join('');
  }

  // ---------- Helpers for Smart Checkout ----------
  function recommendedBoxySize(h, w) {
    if (w < 66 && h < 174) return 'S';
    if (w <= 79 && h <= 182) return 'M';
    if (w <= 92 && h <= 190) return 'L';
    return 'XL';
  }

  function parseCoordsFromInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    // Matches @lat,lng | ?q=lat,lng | ll=lat,lng | /lat,lng | plain lat, lng
    const patterns = [
      /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,
      /[?&](?:q|ll|destination|center)=(-?\d{1,2}\.\d+)(?:%2C|,)\s*(-?\d{1,3}\.\d+)/i,
      /\/(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,
      /^(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)$/,
    ];
    for (const rx of patterns) {
      const m = s.match(rx);
      if (m) {
        const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) return { lat, lng };
      }
    }
    return null;
  }

  function detectGovId(text = '') {
    const s = text.toLowerCase();
    if (/alex|إسكندري|اسكندري/.test(s)) return 'alex';
    if (/giza|جيزة|جيزه|6th of october|october|sheikh zayed|زايد|أكتوبر/.test(s)) return 'giza';
    if (/ismailia|suez|port said|إسماعيل|السويس|بورسعيد/.test(s)) return 'canal';
    if (/red sea|hurghada|sharm|sinai|البحر الأحمر|الغردقة|شرم|سيناء/.test(s)) return 'redsea';
    if (/aswan|luxor|asyut|sohag|minya|qena|beni suef|fayoum|أسوان|الأقصر|أسيوط|سوهاج|المنيا|قنا|الفيوم/.test(s)) return 'upper';
    if (/mansoura|dakahlia|tanta|gharbia|zagazig|sharqia|menoufia|beheira|kafr|damietta|منصورة|طنطا|الزقازيق|الدقهلية|الغربية|الشرقية|المنوفية|البحيرة|دمياط/.test(s)) return 'delta';
    return 'cairo';
  }

  function copyText(val, label) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(String(val)).then(() => toast(label)).catch(() => toast(String(val)));
    } else {
      const ta = document.createElement('textarea');
      ta.value = String(val); document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      toast(label);
    }
  }

  // ---------- Smart 3-Part Checkout ----------
  let coMap = null;
  let coMarker = null;

  function openCheckout() {
    closeOv('cartDrawer');
    const isArInit = state.lang === 'ar';
    const co = {
      name: '', phone: '',
      mapLinkInput: '',
      lat: 30.0444, lng: 31.2357, // Cairo default pin
      hasPin: false,
      analyzing: false,
      analyzedAddress: '',
      area: '',
      street: '',
      building: '',
      floor: '',
      apt: '',
      landmark: '',
      height: 176,
      weight: 74,
      fitConfirmed: false,
      addrConfirmed: false,
      payPlan: 'deposit25', // 'deposit25' | 'full100'
      payMethod: 'instapay', // 'instapay' | 'vfcash'
      senderRef: '',
      receiptData: '',
      receiptName: '',
    };

    const captureInputs = () => {
      const getV = (id) => document.getElementById(id)?.value;
      if (getV('coName') !== undefined) co.name = getV('coName');
      if (getV('coPhone') !== undefined) co.phone = getV('coPhone');
      if (getV('coMapLink') !== undefined) co.mapLinkInput = getV('coMapLink');
      if (getV('coArea') !== undefined) co.area = getV('coArea');
      if (getV('coStreet') !== undefined) co.street = getV('coStreet');
      if (getV('coBuilding') !== undefined) co.building = getV('coBuilding');
      if (getV('coFloor') !== undefined) co.floor = getV('coFloor');
      if (getV('coApt') !== undefined) co.apt = getV('coApt');
      if (getV('coLandmark') !== undefined) co.landmark = getV('coLandmark');
      if (getV('coHeight') !== undefined) co.height = Number(getV('coHeight')) || 176;
      if (getV('coWeight') !== undefined) co.weight = Number(getV('coWeight')) || 74;
      if (getV('coRef') !== undefined) co.senderRef = getV('coRef');
      const fitChk = document.getElementById('coFitChk'); if (fitChk) co.fitConfirmed = fitChk.checked;
      const addrChk = document.getElementById('coAddrChk'); if (addrChk) co.addrConfirmed = addrChk.checked;
    };

    const destroyMap = () => {
      if (coMap) { try { coMap.remove(); } catch (_) {} coMap = null; coMarker = null; }
    };

    const reverseGeocode = async (lat, lng) => {
      captureInputs();
      co.lat = lat; co.lng = lng; co.hasPin = true; co.analyzing = true;
      const stEl = document.getElementById('coMapStatus');
      if (stEl) stEl.innerHTML = state.lang === 'ar' ? '⏳ جاري تحليل الموقع وتحديد العنوان...' : '⏳ Analyzing pin location...';
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=${state.lang === 'ar' ? 'ar' : 'en'}`);
        const data = await res.json();
        const a = data.address || {};
        const road = [a.road, a.house_number].filter(Boolean).join(' ');
        const district = a.suburb || a.neighbourhood || a.city_district || a.town || a.village || '';
        const govText = `${a.state || ''} ${a.city || ''} ${data.display_name || ''}`;
        state.govId = detectGovId(govText);
        co.street = road || (data.display_name || '').split(',').slice(0, 2).join(', ');
        co.area = district || a.city || '';
        co.analyzedAddress = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        toast(state.lang === 'ar' ? 'تم تحليل العنوان تلقائياً ✓' : 'Address analyzed from pin ✓');
      } catch (_) {
        co.analyzedAddress = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        toast(state.lang === 'ar' ? 'تم حفظ الإحداثيات — أكمل الشارع والعمارة' : 'Pin saved — enter street & building');
      }
      co.analyzing = false;
      draw();
    };

    let leafletLoading = false;
    const ensureLeaflet = () => new Promise((resolve) => {
      if (typeof window.L !== 'undefined') { resolve(true); return; }
      if (!document.getElementById('leaflet-css')) {
        const l = document.createElement('link');
        l.id = 'leaflet-css'; l.rel = 'stylesheet';
        l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(l);
      }
      if (!document.getElementById('leaflet-js')) {
        const s = document.createElement('script');
        s.id = 'leaflet-js';
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      } else if (!leafletLoading) {
        leafletLoading = true;
        setTimeout(() => resolve(typeof window.L !== 'undefined'), 1500);
      }
    });

    const initMap = () => {
      destroyMap();
      const box = document.getElementById('coMapBox');
      if (!box) return;
      ensureLeaflet().then((ok) => {
        if (!ok || typeof window.L === 'undefined' || !document.getElementById('coMapBox')) return;
        if (coMap) return;
        coMap = L.map(box, { zoomControl: true }).setView([co.lat, co.lng], co.hasPin ? 16 : 11);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(coMap);
        coMarker = L.marker([co.lat, co.lng], { draggable: true }).addTo(coMap);
        coMarker.on('dragend', () => {
          const pos = coMarker.getLatLng();
          reverseGeocode(pos.lat, pos.lng);
        });
        coMap.on('click', (ev) => {
          coMarker.setLatLng(ev.latlng);
          reverseGeocode(ev.latlng.lat, ev.latlng.lng);
        });
        setTimeout(() => { if (coMap) coMap.invalidateSize(); }, 200);
      });
    };

    const draw = () => {
      const isAr = state.lang === 'ar';
      const totals = cartTotals();
      const gov = CFG.governorates.find((g) => g.id === state.govId) || CFG.governorates[0];
      const ship = (totals.freeShip || co.payPlan === 'full100') ? 0 : gov.fee;
      const grand = totals.total + ship;
      const depositAmt = co.payPlan === 'full100' ? grand : Math.round(grand * (CFG.depositPercent || 0.25));
      const remainingAmt = Math.max(0, grand - depositAmt);
      const mapUrl = `https://www.google.com/maps?q=${co.lat.toFixed(6)},${co.lng.toFixed(6)}`;

      const recSize = recommendedBoxySize(co.height, co.weight);
      const mismatches = state.cart.filter((it) => it.size !== recSize);
      const vfUssd = `tel:*9*7*${CFG.vodafoneCashNumber}*${depositAmt}%23`;
      const esc = (v) => String(v || '').replace(/"/g, '&quot;');

      document.getElementById('checkoutBody').innerHTML = `
        <form id="coForm" class="co-shell">
          <div>
            <span style="font-size:0.66rem;color:var(--text-dim);font-family:var(--font-mono);">CREATIVE® · VERIFIED CHECKOUT</span>
            <h3 style="font-size:1.3rem;">${isAr ? 'تأكيد اللوكيشن والمقاس والدفع (25%)' : 'Location, Fit Check & 25% Deposit'}</h3>
          </div>

          <!-- BLOCK 1: CONTACT + INTERACTIVE LOCATION ANALYZER -->
          <div class="co-block">
            <div class="co-block-head">
              <strong>${isAr ? '1. بياناتك ولوكيشن الاستلام من البيت' : '1. Contact & Home Delivery Pin'}</strong>
              <span class="hint">${isAr ? 'اسحب الدبوس أو استخدم GPS' : 'Use GPS, paste map link, or drag pin'}</span>
            </div>
            <div class="form-grid">
              <div class="field"><label>${isAr ? 'الاسم بالكامل' : 'Full Name'}</label><input class="glass-input" id="coName" required value="${esc(co.name)}" placeholder="${isAr ? 'أحمد محمد' : 'Ahmed...'}" /></div>
              <div class="field"><label>${isAr ? 'رقم الموبايل / واتساب' : 'Phone / WhatsApp'}</label><input class="glass-input" id="coPhone" required value="${esc(co.phone)}" placeholder="010XXXXXXXX" /></div>
            </div>

            <div class="loc-actions">
              <button type="button" class="btn btn-indigo btn-sm" id="coGpsBtn">${isAr ? '📍 تحديد موقعي الحالي (GPS)' : '📍 Use My GPS Location'}</button>
              <input class="glass-input" id="coMapLink" value="${esc(co.mapLinkInput)}" placeholder="${isAr ? 'أو الصق لينك Google Maps / إحداثيات...' : 'Or paste Google Maps link / lat,lng...'}" />
              <button type="button" class="btn btn-glass btn-sm" id="coParseMapBtn">${isAr ? 'تحليل اللينك' : 'Analyze'}</button>
            </div>

            <div id="coMapBox" class="map-box" aria-label="Home delivery map"></div>
            <div class="map-status" id="coMapStatus">
              <span>${co.hasPin ? (isAr ? `✓ تم تحديد الدبوس (${co.lat.toFixed(4)}, ${co.lng.toFixed(4)})` : `✓ Pin locked (${co.lat.toFixed(4)}, ${co.lng.toFixed(4)})`) : (isAr ? 'اضغط على الخريطة أو اسحب الدبوس فوق بيتك' : 'Tap map or drag pin onto your building')}</span>
              <a href="${mapUrl}" target="_blank" rel="noopener">${isAr ? 'فتح على Google Maps ↗' : 'Open Maps ↗'}</a>
            </div>

            ${co.analyzedAddress ? `<div class="analyzed-card"><strong>${isAr ? 'العنوان المحلّل تلقائياً:' : 'Analyzed Address:'}</strong> ${co.analyzedAddress}</div>` : ''}

            <div class="form-grid">
              <div class="field"><label>${isAr ? 'المحافظة (تُحدد تلقائياً)' : 'Governorate'}</label>
                <select class="glass-input" id="coGov">${CFG.governorates.map((g) => `<option value="${g.id}" ${g.id === state.govId ? 'selected' : ''}>${isAr ? g.nameAr : g.nameEn} (${fmt(g.fee)})</option>`).join('')}</select>
              </div>
              <div class="field"><label>${isAr ? 'المنطقة / الحي' : 'District / Area'}</label><input class="glass-input" id="coArea" required value="${esc(co.area)}" placeholder="${isAr ? 'مدينة نصر، المعادي...' : 'Nasr City, Maadi...'}" /></div>
            </div>
            <div class="field"><label>${isAr ? 'اسم الشارع (يُملأ تلقائياً)' : 'Street Name'}</label><input class="glass-input" id="coStreet" required value="${esc(co.street)}" placeholder="${isAr ? 'شارع عباس العقاد...' : 'Street name...'}" /></div>
            <div class="addr-grid-3">
              <div class="field"><label>${isAr ? 'رقم العمارة *' : 'Building # *'}</label><input class="glass-input" id="coBuilding" required value="${esc(co.building)}" placeholder="${isAr ? 'مثال: 14' : 'e.g. 14'}" /></div>
              <div class="field"><label>${isAr ? 'الدور *' : 'Floor *'}</label><input class="glass-input" id="coFloor" required value="${esc(co.floor)}" placeholder="${isAr ? 'مثال: 4' : 'e.g. 4'}" /></div>
              <div class="field"><label>${isAr ? 'رقم الشقة *' : 'Apt # *'}</label><input class="glass-input" id="coApt" required value="${esc(co.apt)}" placeholder="${isAr ? 'مثال: 8' : 'e.g. 8'}" /></div>
            </div>
            <div class="field"><label>${isAr ? 'علامة مميزة (اختياري)' : 'Landmark (Optional)'}</label><input class="glass-input" id="coLandmark" value="${esc(co.landmark)}" placeholder="${isAr ? 'بجوار صيدلية / سوبرماركت...' : 'Next to pharmacy / landmark...'}" /></div>
            <label class="confirm-check">
              <input type="checkbox" id="coAddrChk" required ${co.addrConfirmed ? 'checked' : ''} />
              <span>${isAr ? 'أؤكد أن اللوكيشن ورقم العمارة والدور والشقة صحيحين تماماً للاستلام من البيت.' : 'I confirm my map pin, building number, floor, and apartment are accurate.'}</span>
            </label>
          </div>

          <!-- BLOCK 2: HEIGHT & WEIGHT VERIFICATION -->
          <div class="co-block">
            <div class="co-block-head">
              <strong>${isAr ? '2. تأكيد الطول والوزن قبل الشحن' : '2. Verify Height & Weight'}</strong>
              <span class="hint">${isAr ? 'لتفادي أخطاء المقاس والاستبدال' : 'Prevents wrong-size returns'}</span>
            </div>
            <div class="form-grid">
              <div class="field"><label>${isAr ? 'الطول (سم) *' : 'Height (cm) *'}</label><input type="number" min="140" max="220" class="glass-input" id="coHeight" required value="${co.height}" /></div>
              <div class="field"><label>${isAr ? 'الوزن (كجم) *' : 'Weight (kg) *'}</label><input type="number" min="40" max="150" class="glass-input" id="coWeight" required value="${co.weight}" /></div>
            </div>
            <div class="fit-verify-card ${mismatches.length ? 'warn' : 'ok'}">
              <div>
                <span class="status-pill ${mismatches.length ? 'amber' : 'green'}">${mismatches.length ? (isAr ? `⚠ المقاس المقترح: ${recSize}` : `⚠ Recommended: ${recSize}`) : (isAr ? `✓ مقاس ${recSize} مطابق لطولك ووزنك` : `✓ Size ${recSize} matches your fit`)}</span>
                <span style="display:block;font-size:0.74rem;color:var(--text-muted);margin-top:0.35rem;">
                  ${mismatches.length
                    ? (isAr ? `في السلة مقاسات مختلفة (${mismatches.map((i) => i.size).join(', ')}) — تقدر تغيّرها بضغطة واحدة.` : `Bag has (${mismatches.map((i) => i.size).join(', ')}) vs boxy fit ${recSize}.`)
                    : (isAr ? 'كل الكرونيكات في سلتك متطابقة مع القصّة البوكسي المناسبة ليك.' : 'Every crewneck in your bag matches your boxy fit profile.')}
                </span>
              </div>
              ${mismatches.length ? `<button type="button" class="btn btn-glass btn-sm" id="coFixSizeBtn">${isAr ? `تعديل الكل لـ ${recSize}` : `Switch All → ${recSize}`}</button>` : ''}
            </div>
            <label class="confirm-check">
              <input type="checkbox" id="coFitChk" required ${co.fitConfirmed ? 'checked' : ''} />
              <span>${isAr ? `أؤكد أن الطول (${co.height} سم) والوزن (${co.weight} كجم) والمقاسات في السلة صحيحة.` : `I confirm my height (${co.height} cm), weight (${co.weight} kg), and selected sizes.`}</span>
            </label>
          </div>

          <!-- BLOCK 3: 25% AUTOMATIC DEPOSIT + INSTAPAY / VODAFONE CASH -->
          <div class="co-block">
            <div class="co-block-head">
              <strong>${isAr ? '3. الدفع (25% مقدم أوتوماتيك أو كامل)' : '3. Payment (Auto 25% Deposit or Full)'}</strong>
              <span class="status-pill slate">01027078745</span>
            </div>

            <div class="plan-toggle">
              <button type="button" class="plan-card ${co.payPlan === 'deposit25' ? 'active' : ''}" data-plan="deposit25">
                <strong>${isAr ? 'مقدم 25% لتأكيد الطلب' : '25% Deposit Now'}</strong>
                <span>${isAr ? 'والباقي كاش عند الاستلام' : 'Rest paid cash on delivery'}</span>
              </button>
              <button type="button" class="plan-card ${co.payPlan === 'full100' ? 'active' : ''}" data-plan="full100">
                <strong>${isAr ? 'دفع كامل 100% أونلاين' : '100% Full Prepaid'}</strong>
                <span style="color:var(--pill-green-fg);">${isAr ? 'شحن مجاني بالكامل!' : 'FREE EGYPT SHIPPING!'}</span>
              </button>
            </div>

            <div class="deposit-summary">
              <div class="dep-kpi accent">
                <span>${isAr ? (co.payPlan === 'full100' ? 'المطلوب دفعه الآن (100%)' : 'المطلوب تحويله الآن (25%)') : (co.payPlan === 'full100' ? 'Pay Now (100%)' : 'Auto 25% Deposit Due Now')}</span>
                <strong>${fmt(depositAmt)}</strong>
              </div>
              <div class="dep-kpi">
                <span>${isAr ? 'المتبقي عند الاستلام (كاش)' : 'Remaining Cash on Delivery'}</span>
                <strong>${fmt(remainingAmt)}</strong>
              </div>
            </div>

            <div class="plan-toggle">
              <button type="button" class="plan-card ${co.payMethod === 'instapay' ? 'active' : ''}" data-method="instapay">
                <strong>InstaPay</strong>
                <span>${CFG.instapayPhone}</span>
              </button>
              <button type="button" class="plan-card ${co.payMethod === 'vfcash' ? 'active' : ''}" data-method="vfcash">
                <strong>Vodafone Cash</strong>
                <span>${CFG.vodafoneCashNumber}</span>
              </button>
            </div>

            <div class="pay-link-box">
              <div class="copy-row">
                <div><span style="font-size:0.66rem;color:var(--text-dim);display:block;">${co.payMethod === 'instapay' ? 'InstaPay Number' : 'Vodafone Cash Wallet'}</span><code>${CFG.vodafoneCashNumber}</code></div>
                <button type="button" class="btn btn-glass btn-sm" id="coCopyNum">${isAr ? 'نسخ الرقم' : 'Copy #'}</button>
              </div>
              <div class="copy-row">
                <div><span style="font-size:0.66rem;color:var(--text-dim);display:block;">${isAr ? 'المبلغ المطلوب تحويله' : 'Exact Transfer Amount'}</span><code>${depositAmt} EGP</code></div>
                <button type="button" class="btn btn-glass btn-sm" id="coCopyAmt">${isAr ? 'نسخ المبلغ' : 'Copy Amt'}</button>
              </div>
              <div class="pay-cta-row">
                ${co.payMethod === 'vfcash'
                  ? `<a href="${vfUssd}" class="btn btn-primary btn-sm">${isAr ? `تحويل فودافون كاش (${depositAmt} ج)` : `Dial VF Cash (${depositAmt} EGP)`}</a>`
                  : `<a href="${CFG.instapayPayUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${isAr ? 'فتح InstaPay للتحويل ↗' : 'Open InstaPay Link ↗'}</a>`
                }
                <a href="https://wa.me/${CFG.whatsappNumber}?text=${encodeURIComponent(`CREATIVE® Transfer (${co.payMethod.toUpperCase()}) - Amount: ${depositAmt} EGP`)}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">${isAr ? 'إرسال السكرين شوت واتساب ↗' : 'Send Receipt on WA ↗'}</a>
              </div>
              <div class="form-grid" style="margin-top:0.2rem;">
                <div class="field"><label>${isAr ? 'رقمك المحوّل منه / مرجع العملية' : 'Sender # / Transaction Ref'}</label><input class="glass-input" id="coRef" value="${esc(co.senderRef)}" placeholder="010... / Ref" /></div>
                <div class="field">
                  <label>${isAr ? 'إرفاق سكرين شوت التحويل (اختياري)' : 'Upload Receipt (Optional)'}</label>
                  <input type="file" id="coReceiptFile" accept="image/*" class="glass-input" style="padding:0.42rem 0.65rem;font-size:0.74rem;" />
                </div>
              </div>
              ${co.receiptData ? `<div class="receipt-preview"><img src="${co.receiptData}" alt="Receipt" /><span>✓ ${co.receiptName}</span></div>` : ''}
            </div>
          </div>

          <div class="totals-box">
            <div class="total-row"><span>${isAr ? 'المنتجات' : 'Items'} (${totals.qty})</span><span>${fmt(totals.subtotal)}</span></div>
            ${totals.disc > 0 ? `<div class="total-row"><span>${t('lbl_bundle_disc')}</span><span style="color:var(--pill-green-fg);">- ${fmt(totals.disc)}</span></div>` : ''}
            <div class="total-row"><span>${isAr ? 'الشحن' : 'Shipping'}</span><span>${ship === 0 ? 'FREE' : fmt(ship)}</span></div>
            <div class="total-row grand"><span>${t('lbl_total')}</span><span>${fmt(grand)}</span></div>
          </div>

          <button type="submit" class="btn btn-primary btn-full">${isAr ? `تأكيد الطلب (مقدم ${fmt(depositAmt)}) ←` : `Confirm Order (Deposit ${fmt(depositAmt)}) →`}</button>
        </form>`;

      // Wire interactive events inside checkout
      initMap();

      document.getElementById('coGov').onchange = (e) => { captureInputs(); state.govId = e.target.value; draw(); };
      document.getElementById('coHeight').onchange = () => { captureInputs(); draw(); };
      document.getElementById('coWeight').onchange = () => { captureInputs(); draw(); };

      document.getElementById('coGpsBtn').onclick = () => {
        if (!navigator.geolocation) { toast(isAr ? 'المتصفح لا يدعم GPS' : 'GPS not supported'); return; }
        toast(isAr ? 'جاري تحديد موقعك...' : 'Locating you...');
        navigator.geolocation.getCurrentPosition(
          (pos) => reverseGeocode(pos.coords.latitude, pos.coords.longitude),
          () => toast(isAr ? 'اسمح بصلاحية الموقع أو الصق لينك Maps' : 'Allow location access or paste a Maps link'),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      };

      document.getElementById('coParseMapBtn').onclick = () => {
        captureInputs();
        const coords = parseCoordsFromInput(co.mapLinkInput);
        if (!coords) {
          toast(isAr ? 'الصق لينك كامل فيه الإحداثيات أو اسحب الدبوس عالخريطة' : 'Paste a Maps URL with coordinates or drag the pin');
          return;
        }
        reverseGeocode(coords.lat, coords.lng);
      };

      const fixBtn = document.getElementById('coFixSizeBtn');
      if (fixBtn) fixBtn.onclick = () => {
        captureInputs();
        state.cart.forEach((it) => {
          if (it.custom) { it.size = recSize; return; }
          const p = getProd(it.id);
          if (p && p.stock[recSize] > 0) it.size = recSize;
        });
        save(); renderCart(); draw();
        toast(isAr ? `تم تعديل المقاسات إلى ${recSize} ✓` : `Updated bag sizes to ${recSize} ✓`);
      };

      document.querySelectorAll('[data-plan]').forEach((b) => {
        b.onclick = () => { captureInputs(); co.payPlan = b.dataset.plan; draw(); };
      });
      document.querySelectorAll('[data-method]').forEach((b) => {
        b.onclick = () => { captureInputs(); co.payMethod = b.dataset.method; draw(); };
      });

      document.getElementById('coCopyNum').onclick = () => copyText(CFG.vodafoneCashNumber, isAr ? 'تم نسخ 01027078745 ✓' : 'Copied 01027078745 ✓');
      document.getElementById('coCopyAmt').onclick = () => copyText(String(depositAmt), isAr ? `تم نسخ المبلغ (${depositAmt} ج) ✓` : `Copied ${depositAmt} EGP ✓`);

      document.getElementById('coReceiptFile').onchange = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        captureInputs();
        const rd = new FileReader();
        rd.onload = () => { co.receiptData = rd.result; co.receiptName = f.name; draw(); };
        rd.readAsDataURL(f);
      };

      document.getElementById('coForm').onsubmit = (e) => {
        e.preventDefault();
        captureInputs();
        const code = 'CR-' + Math.floor(1000 + Math.random() * 9000);
        const cartItems = state.cart.map((i) => {
          if (i.custom) {
            return {
              sku: 'CUST',
              name: i.name || 'Custom Piece',
              color: i.colorName || 'Black',
              size: i.size || 'L',
              qty: i.qty || 1,
              unitPrice: Number(i.price) || 950,
              custom: true,
            };
          }
          const prod = getProd(i.id);
          return {
            sku: prod?.sku || prod?.id || i.id,
            name: prod?.nameEn || i.id,
            color: prod?.colorEn || 'Black',
            size: i.size || 'L',
            qty: i.qty || 1,
            unitPrice: Number(prod?.price) || 950,
            custom: false,
          };
        });
        const summary = state.cart.map((i) => i.custom
          ? `[CUSTOM] ${i.name} (${i.colorName}, ${i.size}) x${i.qty}${i.designNote ? ' [' + i.designNote + ']' : ''}`
          : `${getProd(i.id)?.nameEn || i.id} (${i.size}) x${i.qty}`
        ).join(', ');
        const fullAddr = `${co.area}, ${co.street}, Bldg ${co.building}, Floor ${co.floor}, Apt ${co.apt}${co.landmark ? ' (' + co.landmark + ')' : ''}`;
        const orderRecord = {
          code, name: co.name, phone: co.phone, address: fullAddr, mapUrl,
          governorate: isAr ? gov.nameAr : gov.nameEn,
          height: co.height, weight: co.weight,
          payPlan: co.payPlan, payMethod: co.payMethod,
          depositAmt, remainingAmt, total: grand, items: summary,
          cartItems,
          senderRef: co.senderRef || '',
          status: isAr ? 'تم استلام الطلب · بانتظار تأكيد التحويل' : 'Received · Verifying Transfer',
        };
        state.orders.unshift(orderRecord);
        state.cart = []; save(); renderCart(); destroyMap();

        if (window.CREATIVE_ORDERS_API && typeof window.CREATIVE_ORDERS_API.submitOrderToFirestore === 'function') {
          window.CREATIVE_ORDERS_API.submitOrderToFirestore(orderRecord).then((res) => {
            const noteEl = document.getElementById('coCloudStatus');
            if (!noteEl) return;
            if (res && res.ok) {
              noteEl.textContent = isAr
                ? '✓ تم إرسال طلبك مباشرة لفريق المتابعة'
                : '✓ Order synced live to our operations team';
              noteEl.style.color = '#4ade80';
            } else {
              noteEl.textContent = isAr
                ? 'تم حفظ طلبك محلياً — أكّد على واتساب لإتمام التجهيز'
                : 'Saved locally — confirm on WhatsApp to finalize';
            }
          }).catch(() => {});
        }

        const waMsg = encodeURIComponent(
          `CREATIVE® Order ${code}\n` +
          `Name: ${co.name}\nPhone: ${co.phone}\n` +
          `Items: ${summary}\n` +
          `Fit Check: ${co.height}cm / ${co.weight}kg\n` +
          `Address: ${fullAddr}\n` +
          `Home Pin: ${mapUrl}\n` +
          `Payment: ${co.payMethod.toUpperCase()} (${co.payPlan === 'full100' ? '100% Prepaid' : '25% Deposit'})\n` +
          `Deposit Paid: LE ${depositAmt} | Cash on Delivery: LE ${remainingAmt}\n` +
          `Total: LE ${grand}${co.senderRef ? '\nSender/Ref: ' + co.senderRef : ''}`
        );

        document.getElementById('checkoutBody').innerHTML = `
          <div style="padding:2.2rem 1.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.85rem;">
            <span class="status-pill green">${code}</span>
            <h3>${isAr ? 'تم تسجيل طلبك بنجاح!' : 'Order Logged & Ready!'}</h3>
            <p id="coCloudStatus" style="font-size:0.78rem;color:var(--text-dim);margin:0;">
              ${isAr ? 'جاري تسجيل الطلب...' : 'Syncing order...'}
            </p>
            <p style="font-size:0.84rem;color:var(--text-muted);max-width:44ch;">
              ${isAr
                ? `ابعت رسالة التأكيد (مع صورة تحويل ${fmt(depositAmt)} واللوكيشن) على واتساب 01027078745 عشان نجهّز الأوردر فوراً.`
                : `Send your order summary + ${fmt(depositAmt)} transfer receipt to WhatsApp 01027078745 for instant dispatch.`}
            </p>
            <div class="deposit-summary" style="width:100%;max-width:400px;">
              <div class="dep-kpi accent"><span>${isAr ? 'المدفوع/المطلوب الآن' : 'Deposit Due'}</span><strong>${fmt(depositAmt)}</strong></div>
              <div class="dep-kpi"><span>${isAr ? 'عند الاستلام' : 'COD Balance'}</span><strong>${fmt(remainingAmt)}</strong></div>
            </div>
            <a href="https://wa.me/${CFG.whatsappNumber}?text=${waMsg}" target="_blank" rel="noopener" class="btn btn-primary btn-full">${isAr ? 'إرسال الطلب + اللوكيشن + التحويل واتساب ↗' : 'Confirm Order + Map Pin on WhatsApp →'}</a>
            <button type="button" class="btn btn-glass btn-full" data-close="checkoutModal">${isAr ? 'تم' : 'Done'}</button>
          </div>`;
      };
    };

    draw();
    openOv('checkoutModal');
  }

  // ---------- Countdown ----------
  function startCountdown() {
    let target = new Date(CFG.nextDropDate).getTime();
    if (isNaN(target) || target <= Date.now()) target = Date.now() + 9 * 86400000 + 14 * 3600000;
    const tick = () => {
      let diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000); diff -= d * 86400000;
      const h = Math.floor(diff / 3600000); diff -= h * 3600000;
      const m = Math.floor(diff / 60000); diff -= m * 60000;
      const s = Math.floor(diff / 1000);
      const cdi = document.getElementById('cdInline'); if (cdi) cdi.textContent = `${String(d).padStart(2, '0')}d : ${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`;
    };
    tick(); setInterval(tick, 1000);
  }

  function openOv(id) { const el = document.getElementById(id); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); }
  function closeOv(id) { const el = document.getElementById(id); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }

  // ---------- Events ----------
  document.addEventListener('click', (e) => {
    const close = e.target.closest('[data-close]');
    if (close) { closeOv(close.dataset.close); }

    const nav = e.target.closest('[data-nav]');
    if (nav) { e.preventDefault(); switchView(nav.dataset.nav); return; }

    const qa = e.target.closest('[data-quick-add]');
    if (qa) { e.stopPropagation(); const p = getProd(qa.dataset.quickAdd); addCart(p.id, firstSize(p), true); return; }

    const add = e.target.closest('[data-add]');
    if (add) { const id = add.dataset.add; addCart(id, state.selectedSizes[id] || firstSize(getProd(id)), true); return; }

    const ang = e.target.closest('[data-angle]');
    if (ang) { e.stopPropagation(); const [id, v] = ang.dataset.angle.split(':'); state.cardView[id] = v; renderFeatureCards(); renderOverviewCollection(); renderCatalog(); renderWishlist(); return; }
    if (e.target.closest('.angle-switch')) { e.stopPropagation(); return; }

    const sz = e.target.closest('[data-sz]');
    if (sz) { e.stopPropagation(); const [id, s] = sz.dataset.sz.split(':'); state.selectedSizes[id] = s; renderFeatureCards(); renderOverviewCollection(); renderCatalog(); renderWishlist(); return; }

    const w = e.target.closest('[data-wish]');
    if (w) {
      e.stopPropagation();
      const id = w.dataset.wish;
      const i = state.wishlist.indexOf(id);
      if (i >= 0) { state.wishlist.splice(i, 1); toast(state.lang === 'ar' ? 'تمت الإزالة' : 'Removed from Saved'); }
      else { state.wishlist.push(id); toast(state.lang === 'ar' ? 'تم الحفظ على جهازك' : 'Saved on this device'); }
      save(); renderFeatureCards(); renderOverviewCollection(); renderCatalog(); renderWishlist(); return;
    }

    const op = e.target.closest('[data-open-prod]');
    if (op) { openProductPage(op.dataset.openProd); return; }

    const f = e.target.closest('[data-filter]');
    if (f) { state.filter = f.dataset.filter; renderBPHome(); return; }

    const ovm = e.target.closest('[data-ov-mode]');
    if (ovm) { state.ovMode = ovm.dataset.ovMode; renderOverviewCollection(); return; }

    const cam = e.target.closest('[data-cat-mode]');
    if (cam) { state.catMode = cam.dataset.catMode; renderCatalog(); return; }

    const tier = e.target.closest('[data-tier]');
    if (tier) { state.bundleTier = Number(tier.dataset.tier); state.bundlePicks = state.bundlePicks.slice(0, state.bundleTier); document.querySelectorAll('[data-tier]').forEach((b) => b.classList.toggle('active', b === tier)); renderBundle(); return; }

    const bp = e.target.closest('[data-bp]');
    if (bp) {
      if (state.bundlePicks.length >= state.bundleTier) { toast(state.lang === 'ar' ? 'الباكدج اكتمل!' : 'Pack full!'); return; }
      const p = getProd(bp.dataset.bp); state.bundlePicks.push({ id: p.id, size: firstSize(p) }); renderBundle(); return;
    }

    const bpr = e.target.closest('[data-bp-rem]');
    if (bpr) { state.bundlePicks.splice(Number(bpr.dataset.bpRem), 1); renderBundle(); return; }

    const qb = e.target.closest('[data-qty]');
    if (qb) { const [i, d] = qb.dataset.qty.split(':').map(Number); state.cart[i].qty += d; if (state.cart[i].qty <= 0) state.cart.splice(i, 1); save(); renderCart(); return; }

    const rm = e.target.closest('[data-rm-cart]');
    if (rm) { state.cart.splice(Number(rm.dataset.rmCart), 1); save(); renderCart(); return; }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-bp-sz]')) state.bundlePicks[Number(e.target.dataset.bpSz)].size = e.target.value;
    if (e.target.id === 'catSortSelect') { state.catSort = e.target.value; renderCatalog(); }
  });

  const collapseBtn = document.getElementById('collapseSidebarBtn');
  if (collapseBtn) collapseBtn.onclick = () => document.getElementById('appShell').classList.toggle('sidebar-collapsed');
  document.getElementById('mobileBurgerBtn').onclick = () => document.getElementById('appShell').classList.add('mobile-open');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  if (drawerCloseBtn) drawerCloseBtn.onclick = () => document.getElementById('appShell').classList.remove('mobile-open');
  document.getElementById('sidebarScrim').onclick = () => document.getElementById('appShell').classList.remove('mobile-open');
  const sideCartBtn = document.getElementById('sideCartBtn');
  if (sideCartBtn) sideCartBtn.onclick = () => openOv('cartDrawer');

  // BP toolbar bindings
  const bpFilterToggle = document.getElementById('bpFilterToggle');
  if (bpFilterToggle) bpFilterToggle.onclick = () => {
    const panel = document.getElementById('bpFilterPanel');
    const isOpen = panel.classList.toggle('open');
    const plus = bpFilterToggle.querySelector('.plus');
    if (plus) plus.textContent = isOpen ? '−' : '+';
  };
  const bpSortSel = document.getElementById('bpSortSelect');
  if (bpSortSel) bpSortSel.onchange = (e) => { state.catSort = e.target.value; renderBPHome(); };
  const bpFilterReset = document.getElementById('bpFilterReset');
  if (bpFilterReset) bpFilterReset.onclick = () => {
    state.filter = 'all'; state.availFilter = 'all'; state.sizeFilter = 'all'; state.catSort = 'featured';
    renderBPHome();
  };
  const footerWl = document.getElementById('footerWaitlistForm');
  if (footerWl) footerWl.onsubmit = (e) => {
    e.preventDefault();
    const v = document.getElementById('footerWaitlistInput').value.trim();
    document.getElementById('footerWaitlistInput').value = '';
    document.getElementById('footerWaitlistMsg').textContent = state.lang === 'ar'
      ? `تم تسجيلك (${v}) للدخول المبكر!`
      : `REGISTERED (${v}) FOR 24H EARLY ACCESS!`;
  };
  const sgCalcBtn = document.getElementById('sgOpenCalcBtn');
  if (sgCalcBtn) sgCalcBtn.onclick = () => { closeOv('sizeGuideModal'); switchView('fit'); };

  document.addEventListener('click', (e) => {
    const df = e.target.closest('[data-drawer-filter]');
    if (df) {
      state.filter = df.dataset.drawerFilter;
      state.availFilter = 'all';
      state.sizeFilter = 'all';
      document.getElementById('appShell').classList.remove('mobile-open');
      switchView('overview');
      renderBPHome();
      return;
    }
    const av = e.target.closest('[data-avail]');
    if (av) { state.availFilter = av.dataset.avail; renderBPHome(); return; }
    const fsz = e.target.closest('[data-fsize]');
    if (fsz) { state.sizeFilter = fsz.dataset.fsize; renderBPHome(); return; }
  });
  document.getElementById('topBagBtn').onclick = () => openOv('cartDrawer');
  const mobileBagBtn = document.getElementById('mobileBagBtn');
  if (mobileBagBtn) mobileBagBtn.onclick = () => openOv('cartDrawer');
  const scrollToCatalog = () => {
    if (state.view !== 'overview') switchView('overview', { noScroll: true });
    setTimeout(() => {
      const target = document.getElementById('bpCatalogSections');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };
  const crHeroShopBtn = document.getElementById('crHeroShopBtn');
  if (crHeroShopBtn) crHeroShopBtn.onclick = scrollToCatalog;
  const lgVideoShopBtn = document.getElementById('lgVideoShopBtn');
  if (lgVideoShopBtn) lgVideoShopBtn.onclick = scrollToCatalog;
  const mobileShopBtn = document.getElementById('mobileShopBtn');
  if (mobileShopBtn) mobileShopBtn.onclick = scrollToCatalog;

  // Campaign video play/pause & mute/unmute controls
  document.querySelectorAll('.lg-video-card').forEach((card) => {
    const vid = card.querySelector('video');
    const playBtn = card.querySelector('[data-vid-play]');
    const muteBtn = card.querySelector('[data-vid-mute]');
    if (!vid) return;
    const syncState = () => {
      card.classList.toggle('is-paused', vid.paused);
      card.classList.toggle('is-unmuted', !vid.muted);
      if (playBtn) playBtn.setAttribute('aria-label', vid.paused ? 'Play video' : 'Pause video');
      if (muteBtn) muteBtn.setAttribute('aria-label', vid.muted ? 'Unmute video' : 'Mute video');
    };
    if (playBtn) {
      playBtn.onclick = (e) => {
        e.stopPropagation();
        if (vid.paused) vid.play().catch(() => {});
        else vid.pause();
        syncState();
      };
    }
    if (muteBtn) {
      muteBtn.onclick = (e) => {
        e.stopPropagation();
        const willUnmute = vid.muted;
        if (willUnmute) {
          document.querySelectorAll('.lg-video-card video').forEach((other) => {
            if (other !== vid) {
              other.muted = true;
              other.closest('.lg-video-card')?.classList.remove('is-unmuted');
            }
          });
        }
        vid.muted = !willUnmute;
        if (willUnmute && vid.paused) vid.play().catch(() => {});
        syncState();
      };
    }
    vid.addEventListener('play', syncState);
    vid.addEventListener('pause', syncState);
    vid.addEventListener('volumechange', syncState);
    syncState();
  });
  document.getElementById('openSearchBtn').onclick = () => { renderSearch(''); openOv('searchModal'); setTimeout(() => document.getElementById('searchInput').focus(), 140); };
  document.getElementById('searchInput').oninput = (e) => renderSearch(e.target.value);
  document.getElementById('checkoutBtn').onclick = openCheckout;
  document.getElementById('heightRange').oninput = updateSizeCalc;
  document.getElementById('weightRange').oninput = updateSizeCalc;

  document.getElementById('addBundleBtn').onclick = () => {
    if (state.bundlePicks.length !== state.bundleTier) return;
    state.bundlePicks.forEach((pk) => addCart(pk.id, pk.size, false));
    state.bundlePicks = []; renderBundle(); openOv('cartDrawer');
    toast(state.lang === 'ar' ? 'تمت إضافة الباكدج بالخصم!' : 'Bundle added with savings!');
  };

  document.getElementById('waitlistForm').onsubmit = (e) => {
    e.preventDefault();
    const v = document.getElementById('waitlistInput').value.trim();
    document.getElementById('waitlistInput').value = '';
    document.getElementById('waitlistMsg').textContent = state.lang === 'ar' ? `تم تسجيلك (${v}) للدخول المبكر!` : `Registered (${v}) for 24h early access!`;
  };

  document.getElementById('trackForm').onsubmit = (e) => {
    e.preventDefault();
    const c = document.getElementById('trackInput').value.trim().toUpperCase();
    const local = state.orders.find((o) => o.code === c);
    const out = document.getElementById('trackResult');
    if (local) out.innerHTML = `<div class="bundle-slot filled"><div><span class="status-pill green">${local.code}</span><strong style="display:block;margin-top:0.4rem;">${local.status}</strong><span style="font-size:0.78rem;color:var(--text-muted);">${local.items} · ${fmt(local.total)}</span></div></div>`;
    else if (c === 'CR-2026') out.innerHTML = `<div class="bundle-slot filled"><div><span class="status-pill green">CR-2026</span><strong style="display:block;margin-top:0.4rem;">${state.lang === 'ar' ? 'في الطريق للتوصيل · القاهرة' : 'Out For Delivery · Cairo'}</strong><span style="font-size:0.78rem;color:var(--text-muted);">Melting Chrome (L) · ${fmt(950)}</span></div></div>`;
    else out.innerHTML = `<span style="font-size:0.8rem;color:var(--pill-red-fg);">${state.lang === 'ar' ? 'الكود غير موجود. جرّب CR-2026.' : 'Not found. Try CR-2026.'}</span>`;
  };

  document.getElementById('returnForm').onsubmit = (e) => {
    e.preventDefault();
    const ref = 'RET-' + Math.floor(1000 + Math.random() * 9000);
    document.getElementById('returnCard').innerHTML = `<div style="text-align:center;padding:2rem 1rem;"><span class="status-pill green">${ref}</span><h3 style="margin-top:0.7rem;">${state.lang === 'ar' ? 'تم استلام طلبك' : 'Request Received'}</h3><p style="font-size:0.82rem;color:var(--text-muted);margin-top:0.4rem;">${state.lang === 'ar' ? 'هنتواصل معاك واتساب خلال 24 ساعة.' : 'We will follow up via WhatsApp within 24 hours.'}</p></div>`;
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') ['cartDrawer', 'productModal', 'searchModal', 'checkoutModal', 'sizeGuideModal'].forEach(closeOv);
  });

  window.CREATIVE_APP = {
    getLang: () => 'en',
    toast,
    switchView,
    openCart: () => openOv('cartDrawer'),
    openCheckout,
  };

  function syncFromHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (h.startsWith('product/')) {
      const id = h.slice('product/'.length);
      if (getProd(id)) { openProductPage(id, { keepHash: true, noScroll: true }); return; }
    }
    const valid = ['overview', 'bundle', 'wishlist', 'fit', 'community', 'support'];
    if (valid.includes(h)) switchView(h, { keepHash: true, noScroll: true });
  }
  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('storage', (e) => {
    if (e.key === 'cr_catalog_v1' || e.key === 'cr_store_config_v1') {
      try {
        if (e.key === 'cr_store_config_v1' && e.newValue) {
          Object.assign(window.CREATIVE_CONFIG, JSON.parse(e.newValue));
          CFG = window.CREATIVE_CONFIG;
        }
        if (e.key === 'cr_catalog_v1' && e.newValue) {
          const list = JSON.parse(e.newValue);
          if (Array.isArray(list) && list.length) {
            PRODUCTS = list.filter((x) => x && x.active !== false);
            window.CREATIVE_PRODUCTS = PRODUCTS;
          }
        }
        applyLang();
      } catch (_) {}
    }
  });

  window.addEventListener('creative:catalog-updated', () => {
    try {
      if (window.CREATIVE_CONFIG) CFG = window.CREATIVE_CONFIG;
      if (Array.isArray(window.CREATIVE_PRODUCTS) && window.CREATIVE_PRODUCTS.length) {
        PRODUCTS = window.CREATIVE_PRODUCTS.filter((x) => x && x.active !== false);
      }
      applyLang();
    } catch (_) {}
  });

  applyLang();
  syncFromHash();
  startAnnouncementLoop();
  startCountdown();
})();
