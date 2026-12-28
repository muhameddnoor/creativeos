/* ============================================================
   YUZU — Storefront Interactive Engine
   - Bilingual EN (LTR) / AR (RTL)
   - Dynamic category filter & search across Shopify-aligned schema
   - Product & Machinery Detail views with variant selectors
   - Cart / Quote List drawer
   - Request a Quote workflow (Firestore `yuzu_quotes` + local history)
   - Wholesale / B2B Inquiry workflow (Firestore `yuzu_wholesale`)
   - Newsletter signup (Firestore `yuzu_newsletter`)
   - Configurable WhatsApp routing (zero invented phone numbers)
   - Smooth IntersectionObserver reveals & subtle hero parallax
   ============================================================ */

(function () {
  const I18N = {
    en: {
      nav_home: 'Home',
      nav_categories: 'Categories',
      nav_products: 'Products',
      nav_dtf: 'DTF Materials',
      nav_htv: 'Heat Transfer',
      nav_machines: 'Machines',
      nav_wholesale: 'Wholesale & B2B',
      nav_support: 'Support',
      cta_quote: 'Request Quote',
      wa_support: 'WhatsApp Support',
      hero_kicker: 'Printing Without Limits',
      hero_title: 'Engineering the Future of Printing.',
      hero_lead: 'Discover advanced printing materials, industrial machinery, and professional solutions designed to move your business forward.',
      hero_cta_primary: 'Explore Products',
      hero_cta_secondary: 'Discover Our Machines',
      hero_meta: 'Materials · Machinery · Technology',
      hero_float_1_title: 'Industrial DTF Series',
      hero_float_1_sub: 'Roll-to-roll CMYK+W production',
      hero_float_2_title: 'B2B & Quotation Ready',
      hero_float_2_sub: 'Shopify-structured catalog',
      cat_kicker: 'Catalog Architecture',
      cat_title: 'Shop by Category',
      cat_desc: 'Explore structured collections built for DTF studios, apparel decorators, signage workshops, and industrial production lines.',
      cat_laser: 'Laser Machines',
      prod_kicker: 'Dynamic Collections',
      prod_title: 'Featured Solutions',
      prod_desc: 'Every item supports variant selection, unit configuration, cart collection, or direct quotation requests.',
      dtf_kicker: 'DTF Consumables',
      dtf_title: 'Engineered DTF Material Systems',
      dtf_desc: 'Matched film coatings, pigment ink viscosity, and TPU powder particle sizes designed to work together cleanly across continuous shift runs.',
      dtf_i1_t: 'DTF Film Rolls',
      dtf_i1_d: '30 cm & 60 cm · Cold / Hot peel',
      dtf_i2_t: 'DTF Pigment Inks',
      dtf_i2_d: 'Balanced CMYK + high-opacity White',
      dtf_i3_t: 'Adhesive TPU Powder',
      dtf_i3_d: 'Fine & medium hot-melt grades',
      dtf_i4_t: 'Printing Consumables',
      dtf_i4_d: 'Cleaning fluids & maintenance kits',
      dtf_cta: 'Browse DTF Collection',
      htv_kicker: 'Surface Finishes',
      htv_title: 'Heat Transfer Materials',
      htv_desc: 'Metallic, reflective, expanding 3D PUFF, and solid color vinyl rolls represented across true industrial surface tones.',
      htv_cta: 'Request Material Swatches',
      mch_kicker: 'Hardware Platforms',
      mch_title: 'Industrial Printing & Laser Machinery',
      mch_desc: 'Technical specifications, model configurations, commissioning guidance, and dedicated quotation workflows.',
      ws_kicker: 'Wholesale & B2B Supply',
      ws_title: 'Built for Businesses That Print Big.',
      ws_desc: 'Streamlined supply for printing shops, regional distributors, and industrial production teams seeking consistent batch quality, structured minimum order terms, and direct quotation support.',
      ws_cta: 'Request Wholesale Pricing',
      ws_modal_title: 'Business & Wholesale Inquiry',
      ws_t1: 'Retail Buyers',
      ws_d1: 'Single rolls, meters & kits',
      ws_t2: 'Printing Shops',
      ws_d2: 'Recurring consumables supply',
      ws_t3: 'Wholesale Dealers',
      ws_d3: 'Carton quantities & tiers',
      ws_t4: 'Industrial Companies',
      ws_d4: 'Machinery, parts & contracts',
      sup_kicker: 'After-Sales Engineering',
      sup_title: 'Technical Support & Lifecycle Care',
      sup_desc: 'From initial machine installation to preventive maintenance and replacement parts, our team keeps production running smoothly.',
      sup_c1_t: 'Technical Assistance',
      sup_c1_d: 'Color profiling, RIP parameter calibration, and transfer temperature guidance for your exact material stack.',
      sup_c2_t: 'Machine Installation',
      sup_c2_d: 'Structured commissioning checklist covering electrical, ventilation, alignment, and first test print verification.',
      sup_c3_t: 'Preventive Maintenance',
      sup_c3_d: 'Daily flushing protocols, wiper maintenance, and periodic printhead health checks to prevent downtime.',
      sup_c4_t: 'Spare Parts Supply',
      sup_c4_d: 'Direct access to printheads, ink dampers, rails, sensors, mirrors, lenses, and tubing kits.',
      sup_c5_t: 'Warranty Coverage',
      sup_c5_d: 'Transparent warranty documentation tailored per machine model and agreed quotation terms.',
      sup_c6_t: 'Direct Sales & Support',
      sup_c6_d: 'Dedicated inquiry channels for sales quotes, technical diagnostics, and spare part compatibility checks.',
      foot_about: 'Industrial printing materials, machinery, laser equipment, and professional solutions. Printing Without Limits.',
      foot_cats: 'Product Categories',
      foot_support: 'Support & Policies',
      foot_shipping: 'Shipping & Returns',
      foot_news_t: 'Technical Updates',
      foot_news_d: 'Receive new material releases and machinery notices.',
      foot_sub: 'Subscribe',
      foot_note: 'Shopify Online Store 2.0 ready architecture · Configurable pricing & contact settings',
      wa_sales: 'Sales & Pricing',
      wa_tech: 'Technical Support',
      wa_machine: 'Machine Inquiries',
      qt_kicker: 'Official Quotation Workflow',
      qt_title: 'Request a Quote',
      search_title: 'Search Products & Machines',
      acc_title: 'Your Quotes & Saved Items',
      cart_title: 'Your Cart / Quote List',
      cart_note: 'Pricing and direct checkout connect automatically once linked to your Shopify store. Submit your list anytime as an official quotation request.',
      cart_cta: 'Convert List to Quote Request',
    },
    ar: {
      nav_home: 'الرئيسية',
      nav_categories: 'الأقسام',
      nav_products: 'المنتجات',
      nav_dtf: 'خامات DTF',
      nav_htv: 'النقل الحراري',
      nav_machines: 'الماكينات',
      nav_wholesale: 'الجملة والشركات',
      nav_support: 'الدعم الفني',
      cta_quote: 'اطلب عرض سعر',
      wa_support: 'دعم واتساب',
      hero_kicker: 'طباعة بلا حدود',
      hero_title: 'نصنع مستقبل الطباعة الصناعية.',
      hero_lead: 'اكتشف خامات الطباعة المتقدمة والماكينات الصناعية والحلول الاحترافية المصممة لنمو أعمالك.',
      hero_cta_primary: 'تصفح المنتجات',
      hero_cta_secondary: 'اكتشف ماكيناتنا',
      hero_meta: 'خامات · ماكينات · تكنولوجيا',
      hero_float_1_title: 'منظومات DTF الصناعية',
      hero_float_1_sub: 'إنتاج رول-تو-رول بنظام CMYK+W',
      hero_float_2_title: 'جاهزة لطلبات الجملة وعروض الأسعار',
      hero_float_2_sub: 'هيكلة متوافقة مع Shopify',
      cat_kicker: 'هيكلة الكتالوج',
      cat_title: 'تسوّق حسب القسم',
      cat_desc: 'استكشف أقساماً منظمة لمطابع DTF وورش الملابس واللافتات وخطوط الإنتاج الصناعية.',
      cat_laser: 'ماكينات الليزر',
      prod_kicker: 'مجموعات ديناميكية',
      prod_title: 'الحلول المميزة',
      prod_desc: 'كل منتج يدعم اختيار المواصفات ووحدة البيع وإضافته للسلة أو طلب عرض سعر رسمي.',
      dtf_kicker: 'مستهلكات DTF',
      dtf_title: 'منظومة خامات DTF متكاملة',
      dtf_desc: 'أفلام PET متوافقة مع لزوجة الأحبار وحبيبات بودرة TPU لضمان إنتاج مستمر وثابت الجودة.',
      dtf_i1_t: 'رولات فيلم DTF',
      dtf_i1_d: '30 سم و60 سم · سحب بارد وساخن',
      dtf_i2_t: 'أحبار بيجمنت DTF',
      dtf_i2_d: 'CMYK متوازن وحبر أبيض عالي التغطية',
      dtf_i3_t: 'بودرة TPU لاصقة',
      dtf_i3_d: 'درجات ناعمة ومتوسطة للتثبيت الحراري',
      dtf_i4_t: 'مستهلكات التشغيل',
      dtf_i4_d: 'سوائل تنظيف وأطقم صيانة دورية',
      dtf_cta: 'استعرض قسم DTF',
      htv_kicker: 'التأثيرات والخامات',
      htv_title: 'خامات النقل الحراري',
      htv_desc: 'رولات فينيل معدنية وعاكسة وباف بارز وألوان ثابتة بتمثيل واقعي للخامات.',
      htv_cta: 'اطلب عينات الخامات',
      mch_kicker: 'الماكينات الصناعية',
      mch_title: 'ماكينات الطباعة والليزر الصناعية',
      mch_desc: 'مواصفات فنية تفصيلية وخيارات تكوين وتركيب ونظام مباشر لطلب عروض الأسعار.',
      ws_kicker: 'الجملة وحلول الأعمال',
      ws_title: 'مصممة للأعمال ذات الإنتاج الكبير.',
      ws_desc: 'توريد منتظم للمطابع والموزعين والشركات الصناعية بجودة متجانسة ودعم مباشر لطلبات الكميات والماكينات.',
      ws_cta: 'اطلب تسعير الجملة',
      ws_modal_title: 'طلب شراكة أو تسعير جملة',
      ws_t1: 'عملاء التجزئة',
      ws_d1: 'رولات مفردة أو أمتار أو أطقم',
      ws_t2: 'مطابع وورش الطباعة',
      ws_d2: 'توريد دوري للمستهلكات',
      ws_t3: 'تجار الجملة',
      ws_d3: 'كميات كراتين وشرائح أسعار',
      ws_t4: 'الشركات الصناعية',
      ws_d4: 'ماكينات وقطع غيار وعقود توريد',
      sup_kicker: 'هندسة ما بعد البيع',
      sup_title: 'الدعم الفني والرعاية الشاملة',
      sup_desc: 'من تركيب الماكينة وحتى الصيانة الوقائية وتوفير قطع الغيار لضمان استمرار عمل خط الإنتاج.',
      sup_c1_t: 'المساعدة الفنية',
      sup_c1_d: 'معايرة الألوان وإعدادات برامج RIP وتوصيات حرارة الكبس لكل خامة.',
      sup_c2_t: 'تركيب الماكينات',
      sup_c2_d: 'خطة تشغيل أولية تشمل الكهرباء والتهوية والمحاذاة واختبارات الطباعة.',
      sup_c3_t: 'الصيانة الوقائية',
      sup_c3_d: 'بروتوكولات تنظيف يومية وصيانة رؤوس الطباعة لتجنب التوقف.',
      sup_c4_t: 'توفير قطع الغيار',
      sup_c4_d: 'رؤوس طباعة ودامبرات ومسارات وحساسات ومرايا وعدسات ليزر.',
      sup_c5_t: 'تغطية الضمان',
      sup_c5_d: 'وثائق ضمان واضحة ومخصصة حسب موديل الماكينة وشروط التعاقد.',
      sup_c6_t: 'قنوات مبيعات ودعم مباشرة',
      sup_c6_d: 'مسارات مخصصة لعروض الأسعار والتشخيص الفني وتوافق القطع.',
      foot_about: 'خامات الطباعة الصناعية والماكينات وأجهزة الليزر والحلول الاحترافية. طباعة بلا حدود.',
      foot_cats: 'أقسام المنتجات',
      foot_support: 'الدعم والسياسات',
      foot_shipping: 'الشحن والاستبدال',
      foot_news_t: 'التحديثات الفنية',
      foot_news_d: 'استقبل إشعارات الخامات الجديدة والماكينات.',
      foot_sub: 'اشتراك',
      foot_note: 'هيكلة جاهزة لـ Shopify Online Store 2.0 · الأسعار وبيانات التواصل قابلة للضبط',
      wa_sales: 'المبيعات والأسعار',
      wa_tech: 'الدعم الفني',
      wa_machine: 'استفسارات الماكينات',
      qt_kicker: 'نظام عروض الأسعار الرسمي',
      qt_title: 'اطلب عرض سعر',
      search_title: 'ابحث في المنتجات والماكينات',
      acc_title: 'طلباتك وعروض الأسعار المحفوظة',
      cart_title: 'السلة / قائمة عرض السعر',
      cart_note: 'الأسعار والدفع المباشر يرتبطان تلقائياً بمجرد ربط متجر Shopify. يمكنك تحويل القائمة الآن إلى طلب عرض سعر رسمي.',
      cart_cta: 'تحويل القائمة إلى طلب عرض سعر',
    },
  };

  const state = {
    lang: localStorage.getItem('yuzu_lang') || 'en',
    activeFilter: 'all',
    cart: safeJson(localStorage.getItem('yuzu_cart'), []),
    wishlist: safeJson(localStorage.getItem('yuzu_wishlist'), []),
    quotes: safeJson(localStorage.getItem('yuzu_quotes_local'), []),
  };

  function safeJson(raw, fallback) {
    try {
      const parsed = JSON.parse(raw || 'null');
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveState() {
    localStorage.setItem('yuzu_cart', JSON.stringify(state.cart));
    localStorage.setItem('yuzu_wishlist', JSON.stringify(state.wishlist));
    localStorage.setItem('yuzu_quotes_local', JSON.stringify(state.quotes));
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isAr() {
    return state.lang === 'ar';
  }

  function getSettings() {
    return window.YUZU_SETTINGS || {};
  }

  function getCategories() {
    return window.YUZU_CATEGORIES || [];
  }

  function getProducts() {
    return window.YUZU_PRODUCTS || [];
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('yzToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-open'), 3000);
  }

  function openWhatsApp(topic, productLine) {
    const num = String(getSettings().whatsappNumber || '').replace(/[^0-9]/g, '');
    if (!num) {
      toast(
        isAr()
          ? 'رقم واتساب غير مضاف بعد — يمكنك إرسال طلبك عبر نموذج عرض السعر.'
          : 'WhatsApp number not configured yet — opening Quote Request form.'
      );
      openQuoteModal(productLine || topic || '');
      return;
    }
    const text = encodeURIComponent(
      `YUZU — ${topic}\n${productLine ? `Item: ${productLine}\n` : ''}URL: ${location.href}`
    );
    window.open(`https://wa.me/${num}?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
    const langBtn = document.getElementById('langToggle');
    if (langBtn) langBtn.textContent = isAr() ? 'EN' : 'عربي';
    const dict = I18N[state.lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    const searchInput = document.getElementById('yzSearchInput');
    if (searchInput) {
      searchInput.placeholder = isAr()
        ? 'ابحث عن فيلم DTF، فينيل، ليزر، رقم الموديل...'
        : 'Search DTF film, vinyl, laser, model number...';
    }
    renderAll();
  }

  function renderHighlights() {
    const root = document.getElementById('yzHighlights');
    if (!root) return;
    const list = getSettings().highlights || [];
    root.innerHTML = list.map((h) => {
      let val = isAr() ? h.valueAr : h.valueEn;
      if (h.valueType === 'dynamic_categories') val = String(getCategories().length);
      if (h.valueType === 'dynamic_products') val = String(getProducts().length);
      return `
        <div class="yz-hl-card">
          <div class="yz-hl-value tabular">${esc(val)}</div>
          <div class="yz-hl-label">${esc(isAr() ? h.labelAr : h.labelEn)}</div>
          <div class="yz-hl-detail">${esc(isAr() ? h.detailAr : h.detailEn)}</div>
        </div>
      `;
    }).join('');
  }

  function renderCategories() {
    const root = document.getElementById('yzCategoryGrid');
    if (!root) return;
    root.innerHTML = getCategories().map((c) => {
      const media = c.image
        ? `<img src="${esc(c.image)}" alt="${esc(isAr() ? c.nameAr : c.nameEn)}" loading="lazy" referrerpolicy="no-referrer" />`
        : `<div class="yz-swatch-panel ${c.swatchType === 'gold' ? 'sw-gold' : 'sw-reflective'}">
             <span>${esc(c.swatchType === 'gold' ? 'Specialty Finish' : 'High-Visibility Series')}</span>
           </div>`;
      return `
        <article class="yz-cat-card reveal">
          <div class="yz-cat-media">${media}</div>
          <div class="yz-cat-body">
            <h3 class="yz-cat-name">${esc(isAr() ? c.nameAr : c.nameEn)}</h3>
            <p class="yz-cat-desc">${esc(isAr() ? c.descAr : c.descEn)}</p>
            <button type="button" class="yz-cat-link" data-filter-cat="${esc(c.id)}">
              ${isAr() ? 'استكشف القسم' : 'Explore'}
              <span>${isAr() ? '←' : '→'}</span>
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderFilterBar() {
    const root = document.getElementById('yzFilterBar');
    if (!root) return;
    const tabs = [
      { id: 'all', en: 'All Solutions', ar: 'جميع الحلول' },
      { id: 'dtf-materials', en: 'DTF Materials', ar: 'خامات DTF' },
      { id: 'specialty-vinyl', en: 'Gold & Specialty', ar: 'ذهبي وخاص' },
      { id: 'reflective-materials', en: 'Reflective & PUFF', ar: 'عاكس وباف' },
      { id: 'inks-consumables', en: 'Inks & Wide Format', ar: 'أحبار وطباعة عريضة' },
      { id: 'dtf-machines', en: 'DTF Machines', ar: 'ماكينات DTF' },
      { id: 'laser-machines', en: 'Laser Machines', ar: 'ماكينات الليزر' },
      { id: 'spare-parts', en: 'Spare Parts', ar: 'قطع الغيار' },
    ];
    root.innerHTML = tabs.map((t) => `
      <button type="button" role="tab" aria-selected="${state.activeFilter === t.id}" class="yz-filter-tab ${state.activeFilter === t.id ? 'is-active' : ''}" data-filter-tab="${t.id}">
        ${esc(isAr() ? t.ar : t.en)}
      </button>
    `).join('');
  }

  function priceLabel(p) {
    if (p.priceMode === 'fixed' && Number(p.price) > 0) {
      const sym = getSettings().currencySymbol || '$';
      return `${sym}${Number(p.price).toLocaleString('en-US')}`;
    }
    return isAr() ? 'حسب عرض السعر' : 'Request Quote';
  }

  function renderProducts() {
    const root = document.getElementById('yzProductGrid');
    if (!root) return;
    const filtered = state.activeFilter === 'all'
      ? getProducts()
      : getProducts().filter((p) => p.category === state.activeFilter);

    if (!filtered.length) {
      root.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;">${isAr() ? 'لا توجد منتجات في هذا القسم حالياً.' : 'No items found in this category.'}</p>`;
      return;
    }

    root.innerHTML = filtered.map((p) => {
      const saved = state.wishlist.includes(p.id);
      const cat = getCategories().find((c) => c.id === p.category);
      return `
        <article class="yz-prod-card reveal">
          <div class="yz-prod-media" data-open-prod="${esc(p.id)}">
            <img src="${esc(p.image)}" alt="${esc(isAr() ? p.titleAr : p.titleEn)}" loading="lazy" referrerpolicy="no-referrer" />
            <div class="yz-prod-quick">
              <button type="button" class="yz-quick-btn" data-open-prod="${esc(p.id)}">${isAr() ? 'عرض سريع' : 'Quick View'}</button>
              <button type="button" class="yz-quick-btn" data-toggle-wish="${esc(p.id)}">${saved ? (isAr() ? 'محفوظ ✓' : 'Saved ✓') : (isAr() ? 'حفظ' : 'Save')}</button>
            </div>
          </div>
          <div class="yz-prod-body">
            <div class="yz-prod-meta">
              <span>${esc(cat ? (isAr() ? cat.nameAr : cat.nameEn) : p.category)}</span>
              <span aria-hidden="true">·</span>
              <span class="mono">${esc(p.sku)}</span>
            </div>
            <h3 class="yz-prod-title" data-open-prod="${esc(p.id)}">${esc(isAr() ? p.titleAr : p.titleEn)}</h3>
            <p class="yz-prod-sub">${esc(isAr() ? p.subtitleAr : p.subtitleEn)}</p>
            <div class="yz-prod-foot">
              <div>
                <span class="yz-price-txt tabular">${esc(priceLabel(p))}</span>
                <span class="yz-price-sub">${esc(isAr() ? p.availabilityAr : p.availabilityEn)}</span>
              </div>
              <button type="button" class="btn btn-sm" data-quick-add="${esc(p.id)}">
                ${p.type === 'machine' ? (isAr() ? 'عرض سعر' : 'Quote') : (isAr() ? 'أضف للقائمة' : 'Add')}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderHtvGrid() {
    const root = document.getElementById('yzHtvGrid');
    if (!root) return;
    const finishes = window.YUZU_HTV_FINISHES || [];
    root.innerHTML = finishes.map((f) => `
      <div class="yz-htv-tile">
        <div class="yz-htv-swatch ${esc(f.cls)}"></div>
        <div class="yz-htv-info">
          <strong>${esc(isAr() ? f.nameAr : f.nameEn)}</strong>
          <span>${esc(isAr() ? f.noteAr : f.noteEn)}</span>
        </div>
      </div>
    `).join('');
  }

  function renderMachines() {
    const root = document.getElementById('yzMachineGrid');
    if (!root) return;
    const machines = getProducts().filter((p) => p.type === 'machine');
    root.innerHTML = machines.map((m) => `
      <article class="yz-machine-card reveal">
        <div class="yz-machine-img">
          <img src="${esc(m.image)}" alt="${esc(isAr() ? m.titleAr : m.titleEn)}" loading="lazy" referrerpolicy="no-referrer" />
        </div>
        <div class="yz-machine-body">
          <div class="yz-prod-meta">
            <span class="mono">${esc(m.machineSpecs?.model || m.sku)}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(isAr() ? 'ماكينة صناعية' : 'Industrial System')}</span>
          </div>
          <h3 class="yz-prod-title" data-open-prod="${esc(m.id)}">${esc(isAr() ? m.titleAr : m.titleEn)}</h3>
          <p class="yz-prod-sub">${esc(isAr() ? m.subtitleAr : m.subtitleEn)}</p>
          <div class="yz-machine-specs">
            <div class="yz-machine-row">
              <span>${isAr() ? 'العرض / المقاس' : 'Width / Bed'}</span>
              <span>${esc(m.machineSpecs?.printingWidth || '-')}</span>
            </div>
            <div class="yz-machine-row">
              <span>${isAr() ? 'التكنولوجيا' : 'Technology'}</span>
              <span>${esc(m.machineSpecs?.technology || '-')}</span>
            </div>
            <div class="yz-machine-row">
              <span>${isAr() ? 'التركيب والدعم' : 'Support'}</span>
              <span>${esc(m.machineSpecs?.installation || '-')}</span>
            </div>
          </div>
          <div class="yz-machine-actions">
            <button type="button" class="btn btn-sm" data-open-prod="${esc(m.id)}">${isAr() ? 'التفاصيل' : 'Explore'}</button>
            <button type="button" class="btn btn-solid btn-sm" data-quote-prod="${esc(m.titleEn)}">${isAr() ? 'طلب عرض سعر' : 'Request Quote'}</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderCart() {
    const countEl = document.getElementById('cartCount');
    const totalQty = state.cart.reduce((s, it) => s + (Number(it.qty) || 1), 0);
    if (countEl) countEl.textContent = String(totalQty);

    const root = document.getElementById('yzCartItems');
    if (!root) return;
    if (!state.cart.length) {
      root.innerHTML = `<p style="color:var(--muted);font-size:0.88rem;padding:1.5rem 0;text-align:center;">${isAr() ? 'القائمة فارغة حالياً.' : 'Your cart / quote list is currently empty.'}</p>`;
      return;
    }

    root.innerHTML = state.cart.map((it, idx) => `
      <div class="yz-cart-row">
        <img src="${esc(it.image)}" alt="${esc(it.title)}" referrerpolicy="no-referrer" />
        <div style="flex:1;min-width:0;">
          <strong style="display:block;font-size:0.88rem;color:var(--navy);">${esc(it.title)}</strong>
          <span style="display:block;font-size:0.75rem;color:var(--subtle);margin-top:2px;">${esc(it.variantSummary || '')}</span>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;">
            <div class="yz-qty-row" style="margin:0;">
              <button type="button" class="yz-qty-btn" data-cart-qty="${idx}:-1">−</button>
              <span class="tabular" style="font-size:0.84rem;font-weight:700;">${it.qty}</span>
              <button type="button" class="yz-qty-btn" data-cart-qty="${idx}:1">+</button>
            </div>
            <button type="button" style="background:0;border:0;font-size:0.76rem;color:var(--muted);" data-cart-rm="${idx}">${isAr() ? 'حذف' : 'Remove'}</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function addToCart(product, selectedVariants, qty = 1) {
    const summary = Object.entries(selectedVariants || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ');
    const key = `${product.id}::${summary}`;
    const existing = state.cart.find((c) => c.key === key);
    if (existing) existing.qty += qty;
    else {
      state.cart.push({
        key,
        productId: product.id,
        sku: product.sku,
        title: isAr() ? product.titleAr : product.titleEn,
        image: product.image,
        variantSummary: summary || product.baseUnit,
        qty,
      });
    }
    saveState();
    renderCart();
    toast(isAr() ? `تمت إضافة ${product.titleAr}` : `Added ${product.titleEn} to list`);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
  }

  function openProductModal(productId) {
    const p = getProducts().find((x) => x.id === productId);
    if (!p) return;
    document.getElementById('pdpSku').textContent = `${p.sku}${p.machineSpecs ? ` · ${p.machineSpecs.model}` : ''}`;
    document.getElementById('pdpTitle').textContent = isAr() ? p.titleAr : p.titleEn;

    const selected = {};
    Object.entries(p.variantOptions || {}).forEach(([k, vals]) => {
      if (Array.isArray(vals) && vals.length) selected[k] = vals[0];
    });

    const renderBody = () => {
      const variantControls = Object.entries(p.variantOptions || {}).map(([key, vals]) => `
        <div class="yz-field-group">
          <span class="yz-field-label" style="text-transform:capitalize;">${esc(key)}</span>
          <div class="yz-chip-row">
            ${vals.map((v) => `
              <button type="button" class="yz-option-btn ${selected[key] === v ? 'is-active' : ''}" data-opt-key="${esc(key)}" data-opt-val="${esc(v)}">${esc(v)}</button>
            `).join('')}
          </div>
        </div>
      `).join('');

      const specRows = p.machineSpecs
        ? [
            ['Model', p.machineSpecs.model],
            ['Manufacturer', p.machineSpecs.manufacturer],
            ['Print Width / Bed', p.machineSpecs.printingWidth],
            ['Technology', p.machineSpecs.technology],
            ['Printhead / Optics', p.machineSpecs.printhead],
            ['Production Speed', p.machineSpecs.speed],
            ['Supported Materials', p.machineSpecs.supportedMaterials],
            ['Warranty', p.machineSpecs.warranty],
            ['Installation', p.machineSpecs.installation],
            ['Maintenance', p.machineSpecs.maintenance],
            ['Spare Parts', p.machineSpecs.spareParts],
          ]
        : (p.specs || []).map((s) => [isAr() ? s.keyAr : s.keyEn, s.val]);

      const body = document.getElementById('yzPdpBody');
      body.innerHTML = `
        <div class="yz-pdp-grid">
          <div>
            <div class="yz-pdp-img">
              <img src="${esc(p.image)}" alt="${esc(isAr() ? p.titleAr : p.titleEn)}" referrerpolicy="no-referrer" />
            </div>
            <table class="yz-spec-table">
              ${specRows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}
            </table>
          </div>
          <div>
            <div style="font-size:1.15rem;font-weight:800;color:var(--navy);margin-bottom:4px;">${esc(priceLabel(p))}</div>
            <div style="font-size:0.82rem;color:var(--subtle);margin-bottom:14px;">${esc(isAr() ? p.availabilityAr : p.availabilityEn)}</div>
            <p style="margin:0 0 18px;font-size:0.9rem;color:var(--muted);line-height:1.6;">${esc(isAr() ? p.descriptionAr : p.descriptionEn)}</p>
            ${variantControls}
            <div class="yz-field-group" style="max-width:140px;">
              <label class="yz-field-label" for="pdpQty">${isAr() ? 'الكمية' : 'Quantity'}</label>
              <input type="number" min="1" max="10000" value="1" id="pdpQty" class="yz-input tabular" />
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
              <button type="button" class="btn btn-solid btn-full" id="pdpAddCartBtn">${isAr() ? 'أضف للسلة / قائمة العرض' : 'Add to Cart / Quote List'}</button>
              <button type="button" class="btn btn-full" id="pdpRequestQuoteBtn">${isAr() ? 'طلب عرض سعر مخصص' : 'Request a Quote'}</button>
              <button type="button" class="btn btn-subtle btn-full" id="pdpWaBtn">${isAr() ? 'استفسار عبر واتساب' : 'WhatsApp Inquiry'}</button>
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll('[data-opt-key]').forEach((btn) => {
        btn.onclick = () => {
          selected[btn.dataset.optKey] = btn.dataset.optVal;
          renderBody();
        };
      });
      document.getElementById('pdpAddCartBtn').onclick = () => {
        const qty = Math.max(1, Number(document.getElementById('pdpQty').value) || 1);
        addToCart(p, selected, qty);
        closeModal('yzProductModal');
        document.getElementById('yzCartDrawer').classList.add('is-open');
        document.getElementById('yzScrim').classList.add('is-open');
      };
      document.getElementById('pdpRequestQuoteBtn').onclick = () => {
        const summary = Object.entries(selected).map(([k, v]) => `${k}: ${v}`).join(', ');
        closeModal('yzProductModal');
        openQuoteModal(`${p.titleEn}${summary ? ` (${summary})` : ''}`, Number(document.getElementById('pdpQty').value) || 1);
      };
      document.getElementById('pdpWaBtn').onclick = () => {
        const summary = Object.entries(selected).map(([k, v]) => `${k}: ${v}`).join(', ');
        openWhatsApp('Product Inquiry', `${p.titleEn}${summary ? ` [${summary}]` : ''}`);
      };
    };

    renderBody();
    openModal('yzProductModal');
  }

  function openQuoteModal(prefillProduct = '', prefillQty = 1, prefillReq = '') {
    const body = document.getElementById('yzQuoteBody');
    const productOptions = getProducts().map((p) => `<option value="${esc(p.titleEn)}">${esc(isAr() ? p.titleAr : p.titleEn)}</option>`).join('');
    body.innerHTML = `
      <form id="yzQuoteForm">
        <div class="yz-form-grid">
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtName">${isAr() ? 'الاسم بالكامل *' : 'Full Name *'}</label>
            <input class="yz-input" id="qtName" required minlength="2" maxlength="120" />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtCompany">${isAr() ? 'اسم الشركة / المطبعة' : 'Company Name'}</label>
            <input class="yz-input" id="qtCompany" maxlength="160" />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtPhone">${isAr() ? 'رقم الهاتف *' : 'Phone Number *'}</label>
            <input class="yz-input" id="qtPhone" required minlength="7" maxlength="32" placeholder="+..." />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtEmail">${isAr() ? 'البريد الإلكتروني *' : 'Email *'}</label>
            <input type="email" class="yz-input" id="qtEmail" required maxlength="180" />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtProduct">${isAr() ? 'المنتج أو الماكينة *' : 'Product or Machine *'}</label>
            <input list="yzProdList" class="yz-input" id="qtProduct" required value="${esc(prefillProduct)}" placeholder="${isAr() ? 'اختر أو اكتب المنتج' : 'Select or type product'}" />
            <datalist id="yzProdList">${productOptions}</datalist>
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="qtQty">${isAr() ? 'الكمية المطلوبة *' : 'Required Quantity *'}</label>
            <input type="number" min="1" max="100000" class="yz-input tabular" id="qtQty" required value="${Number(prefillQty) || 1}" />
          </div>
        </div>
        <div class="yz-field-group">
          <label class="yz-field-label" for="qtReq">${isAr() ? 'المتطلبات الفنية' : 'Technical Requirements'}</label>
          <textarea class="yz-textarea" id="qtReq" maxlength="2000" placeholder="${isAr() ? 'المقاس، العرض، نوع الرأس، التوافق...' : 'Roll width, color, model specs, installation needs...'}">${esc(prefillReq)}</textarea>
        </div>
        <div class="yz-field-group">
          <label class="yz-field-label" for="qtNotes">${isAr() ? 'ملاحظات إضافية' : 'Additional Notes'}</label>
          <textarea class="yz-textarea" id="qtNotes" maxlength="2000" style="min-height:70px;"></textarea>
        </div>
        <button type="submit" class="btn btn-solid btn-full" id="qtSubmitBtn">${isAr() ? 'إرسال طلب عرض السعر' : 'Submit Quotation Request'}</button>
      </form>
    `;

    document.getElementById('yzQuoteForm').onsubmit = async (e) => {
      e.preventDefault();
      const btn = document.getElementById('qtSubmitBtn');
      btn.disabled = true;
      const ref = `YUZU-QT-${Math.floor(100000 + Math.random() * 900000)}`;
      const payload = {
        reference: ref,
        fullName: document.getElementById('qtName').value.trim(),
        companyName: document.getElementById('qtCompany').value.trim(),
        phone: document.getElementById('qtPhone').value.trim(),
        email: document.getElementById('qtEmail').value.trim(),
        productTitle: document.getElementById('qtProduct').value.trim(),
        quantity: Number(document.getElementById('qtQty').value) || 1,
        requirements: document.getElementById('qtReq').value.trim(),
        notes: document.getElementById('qtNotes').value.trim(),
        status: 'NEW_REQUEST',
        createdAt: new Date().toISOString(),
      };

      const res = window.YUZU_CLOUD ? await window.YUZU_CLOUD.submitQuote(payload) : { ok: false, offline: true };
      state.quotes.unshift(payload);
      saveState();

      body.innerHTML = `
        <div style="text-align:center;padding:1.5rem 0;display:flex;flex-direction:column;gap:12px;align-items:center;">
          <span class="mono" style="font-size:0.9rem;font-weight:700;color:var(--blue);">${esc(ref)}</span>
          <h4 style="margin:0;font-size:1.25rem;color:var(--navy);">${isAr() ? 'تم استلام طلب عرض السعر' : 'Quotation Request Submitted'}</h4>
          <p style="margin:0;font-size:0.88rem;color:var(--muted);max-width:44ch;">
            ${res.ok
              ? (isAr() ? 'تم حفظ الطلب بأمان في قاعدة البيانات بحالة: طلب جديد.' : 'Stored securely in database with status: New Request.')
              : (isAr() ? 'تم حفظ الطلب محلياً على جهازك — يمكنك المتابعة مع المبيعات عبر البريد أو واتساب.' : 'Saved locally in your browser — follow up with sales anytime.')}
          </p>
          <div style="font-size:0.8rem;color:var(--subtle);">
            ${isAr() ? 'مراحل الطلب: طلب جديد ← قيد المراجعة ← تم إرسال العرض ← تفاوض ← موافقة ← تحويل لطلب' : 'Status pipeline: New Request → Under Review → Quotation Sent → Negotiation → Approved → Converted'}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
            <button type="button" class="btn btn-solid btn-sm" id="qtFollowWaBtn">${isAr() ? 'متابعة واتساب' : 'Follow up via WhatsApp'}</button>
            <button type="button" class="btn btn-subtle btn-sm" data-close-modal="yzQuoteModal">${isAr() ? 'إغلاق' : 'Done'}</button>
          </div>
        </div>
      `;
      document.getElementById('qtFollowWaBtn').onclick = () => openWhatsApp('Quotation Follow-up', `${ref} — ${payload.productTitle}`);
    };
    openModal('yzQuoteModal');
  }

  function openWholesaleModal() {
    const body = document.getElementById('yzWholesaleBody');
    body.innerHTML = `
      <form id="yzWsForm">
        <div class="yz-form-grid">
          <div class="yz-field-group">
            <label class="yz-field-label" for="wsName">${isAr() ? 'الاسم بالكامل *' : 'Full Name *'}</label>
            <input class="yz-input" id="wsName" required minlength="2" maxlength="120" />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="wsCompany">${isAr() ? 'اسم الشركة / النشاط *' : 'Company Name *'}</label>
            <input class="yz-input" id="wsCompany" required minlength="2" maxlength="160" />
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="wsType">${isAr() ? 'نوع العميل *' : 'Customer Type *'}</label>
            <select class="yz-select" id="wsType" required>
              <option value="PRINTING_SHOP">${isAr() ? 'مطبعة / ورشة طباعة' : 'Printing Shop'}</option>
              <option value="WHOLESALE_DEALER">${isAr() ? 'تاجر جملة / موزع' : 'Wholesale Dealer'}</option>
              <option value="INDUSTRIAL_COMPANY">${isAr() ? 'شركة صناعية' : 'Industrial Company'}</option>
              <option value="RETAIL_BUSINESS">${isAr() ? 'نشاط تجزئة' : 'Retail Business'}</option>
            </select>
          </div>
          <div class="yz-field-group">
            <label class="yz-field-label" for="wsPhone">${isAr() ? 'رقم الهاتف *' : 'Phone *'}</label>
            <input class="yz-input" id="wsPhone" required minlength="7" maxlength="32" />
          </div>
        </div>
        <div class="yz-field-group">
          <label class="yz-field-label" for="wsEmail">${isAr() ? 'البريد الإلكتروني الرسمي *' : 'Business Email *'}</label>
          <input type="email" class="yz-input" id="wsEmail" required maxlength="180" />
        </div>
        <div class="yz-field-group">
          <label class="yz-field-label" for="wsNotes">${isAr() ? 'المنتجات والكميات المتوقعة' : 'Expected Products & Order Volumes'}</label>
          <textarea class="yz-textarea" id="wsNotes" maxlength="2000"></textarea>
        </div>
        <button type="submit" class="btn btn-solid btn-full" id="wsSubmitBtn">${isAr() ? 'إرسال طلب تسعير الجملة' : 'Submit Wholesale Inquiry'}</button>
      </form>
    `;

    document.getElementById('yzWsForm').onsubmit = async (e) => {
      e.preventDefault();
      document.getElementById('wsSubmitBtn').disabled = true;
      const ref = `YUZU-WS-${Math.floor(100000 + Math.random() * 900000)}`;
      const payload = {
        reference: ref,
        fullName: document.getElementById('wsName').value.trim(),
        companyName: document.getElementById('wsCompany').value.trim(),
        customerType: document.getElementById('wsType').value,
        phone: document.getElementById('wsPhone').value.trim(),
        email: document.getElementById('wsEmail').value.trim(),
        notes: document.getElementById('wsNotes').value.trim(),
      };
      const res = window.YUZU_CLOUD ? await window.YUZU_CLOUD.submitWholesale(payload) : { ok: false };
      body.innerHTML = `
        <div style="text-align:center;padding:1.5rem 0;display:flex;flex-direction:column;gap:10px;align-items:center;">
          <span class="mono" style="font-size:0.9rem;font-weight:700;color:var(--blue);">${esc(ref)}</span>
          <h4 style="margin:0;color:var(--navy);">${isAr() ? 'تم تسجيل طلب الجملة بنجاح' : 'Wholesale Inquiry Recorded'}</h4>
          <p style="margin:0;font-size:0.86rem;color:var(--muted);">
            ${res.ok
              ? (isAr() ? 'تم الحفظ بأمان لفريق المبيعات التجارية.' : 'Stored securely for our B2B sales team.')
              : (isAr() ? 'تم تسجيل الطلب محلياً.' : 'Inquiry logged locally.')}
          </p>
          <button type="button" class="btn btn-subtle btn-sm" data-close-modal="yzWholesaleModal">${isAr() ? 'إغلاق' : 'Done'}</button>
        </div>
      `;
    };
    openModal('yzWholesaleModal');
  }

  function openAccountModal() {
    const body = document.getElementById('yzAccountBody');
    const wishProds = state.wishlist.map((id) => getProducts().find((p) => p.id === id)).filter(Boolean);
    const quoteHtml = state.quotes.length
      ? state.quotes.map((q) => `
          <div class="yz-quote-item">
            <div class="yz-quote-head">
              <span class="mono">${esc(q.reference)}</span>
              <span>${esc(q.status)}</span>
            </div>
            <div class="yz-quote-sub">${esc(q.productTitle)} · Qty ${Number(q.quantity) || 1}</div>
          </div>
        `).join('')
      : `<p style="font-size:0.85rem;color:var(--muted);">${isAr() ? 'لم ترسل أي طلبات عرض سعر بعد.' : 'No quotation requests submitted from this browser yet.'}</p>`;

    const wishHtml = wishProds.length
      ? wishProds.map((p) => `
          <div class="yz-quote-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <strong style="font-size:0.86rem;color:var(--navy);">${esc(isAr() ? p.titleAr : p.titleEn)}</strong>
            <button type="button" class="btn btn-sm" data-open-prod-from-acc="${esc(p.id)}">${isAr() ? 'عرض' : 'Open'}</button>
          </div>
        `).join('')
      : `<p style="font-size:0.85rem;color:var(--muted);">${isAr() ? 'لا توجد عناصر محفوظة.' : 'No saved items yet.'}</p>`;

    body.innerHTML = `
      <h4 style="margin:0 0 10px;font-size:0.9rem;color:var(--navy);">${isAr() ? 'طلبات عروض الأسعار' : 'Submitted Quotations'}</h4>
      ${quoteHtml}
      <h4 style="margin:18px 0 10px;font-size:0.9rem;color:var(--navy);">${isAr() ? 'العناصر المحفوظة' : 'Saved Items'}</h4>
      ${wishHtml}
    `;
    body.querySelectorAll('[data-open-prod-from-acc]').forEach((b) => {
      b.onclick = () => {
        closeModal('yzAccountModal');
        openProductModal(b.dataset.openProdFromAcc);
      };
    });
    openModal('yzAccountModal');
  }

  function renderSearch(queryText) {
    const root = document.getElementById('yzSearchResults');
    if (!root) return;
    const q = String(queryText || '').trim().toLowerCase();
    const matches = q
      ? getProducts().filter((p) =>
          [p.titleEn, p.titleAr, p.sku, p.category, p.subtitleEn, p.subtitleAr, p.machineSpecs?.model]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(q))
        )
      : getProducts().slice(0, 6);

    if (!matches.length) {
      root.innerHTML = `<p style="font-size:0.86rem;color:var(--muted);">${isAr() ? 'لا توجد نتائج مطابقة.' : 'No matching items found.'}</p>`;
      return;
    }

    root.innerHTML = matches.map((p) => `
      <button type="button" class="yz-quote-item" style="width:100%;text-align:start;cursor:pointer;display:flex;align-items:center;gap:12px;" data-search-pick="${esc(p.id)}">
        <img src="${esc(p.image)}" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:8px;flex-shrink:0;" referrerpolicy="no-referrer" />
        <div style="min-width:0;">
          <strong style="display:block;font-size:0.88rem;color:var(--navy);">${esc(isAr() ? p.titleAr : p.titleEn)}</strong>
          <span class="mono" style="font-size:0.74rem;color:var(--subtle);">${esc(p.sku)}</span>
        </div>
      </button>
    `).join('');
  }

  let observer = null;
  function observeReveals() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    }
    els.forEach((el) => observer.observe(el));
  }

  function renderAll() {
    renderHighlights();
    renderCategories();
    renderFilterBar();
    renderProducts();
    renderHtvGrid();
    renderMachines();
    renderCart();
    observeReveals();
  }

  // Events
  document.addEventListener('click', (e) => {
    const closeTarget = e.target.closest('[data-close-modal]');
    if (closeTarget) { closeModal(closeTarget.dataset.closeModal); return; }

    const backdrop = e.target.classList?.contains('yz-modal-backdrop') ? e.target : null;
    if (backdrop) { closeModal(backdrop.id); return; }

    const catLink = e.target.closest('[data-filter-cat]');
    if (catLink) {
      state.activeFilter = catLink.dataset.filterCat;
      renderFilterBar();
      renderProducts();
      observeReveals();
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const tab = e.target.closest('[data-filter-tab]');
    if (tab) {
      state.activeFilter = tab.dataset.filterTab;
      renderFilterBar();
      renderProducts();
      observeReveals();
      return;
    }

    const wishBtn = e.target.closest('[data-toggle-wish]');
    if (wishBtn) {
      e.stopPropagation();
      const id = wishBtn.dataset.toggleWish;
      const idx = state.wishlist.indexOf(id);
      if (idx >= 0) state.wishlist.splice(idx, 1);
      else state.wishlist.push(id);
      saveState();
      renderProducts();
      observeReveals();
      return;
    }

    const quickAdd = e.target.closest('[data-quick-add]');
    if (quickAdd) {
      const p = getProducts().find((x) => x.id === quickAdd.dataset.quickAdd);
      if (!p) return;
      if (p.type === 'machine') openQuoteModal(p.titleEn, 1);
      else {
        const defaults = {};
        Object.entries(p.variantOptions || {}).forEach(([k, vals]) => { if (vals.length) defaults[k] = vals[0]; });
        addToCart(p, defaults, 1);
      }
      return;
    }

    const openProd = e.target.closest('[data-open-prod]');
    if (openProd) { openProductModal(openProd.dataset.openProd); return; }

    const quoteProd = e.target.closest('[data-quote-prod]');
    if (quoteProd) { openQuoteModal(quoteProd.dataset.quoteProd, 1); return; }

    const searchPick = e.target.closest('[data-search-pick]');
    if (searchPick) {
      closeModal('yzSearchModal');
      openProductModal(searchPick.dataset.searchPick);
      return;
    }

    const qtyBtn = e.target.closest('[data-cart-qty]');
    if (qtyBtn) {
      const [i, d] = qtyBtn.dataset.cartQty.split(':').map(Number);
      state.cart[i].qty += d;
      if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
      saveState();
      renderCart();
      return;
    }

    const rmBtn = e.target.closest('[data-cart-rm]');
    if (rmBtn) {
      state.cart.splice(Number(rmBtn.dataset.cartRm), 1);
      saveState();
      renderCart();
      return;
    }

    const waTopic = e.target.closest('[data-wa-topic]');
    if (waTopic) {
      document.getElementById('yzWaMenu').classList.remove('is-open');
      openWhatsApp(waTopic.dataset.waTopic);
      return;
    }

    if (e.target.closest('[data-drawer-close]')) {
      document.getElementById('yzDrawer').classList.remove('is-open');
      document.getElementById('yzScrim').classList.remove('is-open');
    }
  });

  document.getElementById('langToggle').onclick = () => {
    state.lang = isAr() ? 'en' : 'ar';
    localStorage.setItem('yuzu_lang', state.lang);
    applyLang();
  };

  document.getElementById('openMenuBtn').onclick = () => {
    document.getElementById('yzDrawer').classList.add('is-open');
    document.getElementById('yzScrim').classList.add('is-open');
  };
  document.getElementById('closeMenuBtn').onclick = () => {
    document.getElementById('yzDrawer').classList.remove('is-open');
    document.getElementById('yzScrim').classList.remove('is-open');
  };

  document.getElementById('openCartBtn').onclick = () => {
    document.getElementById('yzCartDrawer').classList.add('is-open');
    document.getElementById('yzScrim').classList.add('is-open');
  };
  document.getElementById('closeCartBtn').onclick = () => {
    document.getElementById('yzCartDrawer').classList.remove('is-open');
    document.getElementById('yzScrim').classList.remove('is-open');
  };
  document.getElementById('yzScrim').onclick = () => {
    document.getElementById('yzDrawer').classList.remove('is-open');
    document.getElementById('yzCartDrawer').classList.remove('is-open');
    document.getElementById('yzScrim').classList.remove('is-open');
  };

  document.getElementById('cartToQuoteBtn').onclick = () => {
    const reqText = state.cart.map((c) => `- ${c.title} (${c.variantSummary}) x${c.qty}`).join('\n');
    document.getElementById('yzCartDrawer').classList.remove('is-open');
    document.getElementById('yzScrim').classList.remove('is-open');
    openQuoteModal(state.cart[0]?.title || 'Multi-Item List', state.cart.reduce((s, c) => s + c.qty, 0) || 1, reqText);
  };

  document.getElementById('openSearchBtn').onclick = () => {
    renderSearch('');
    openModal('yzSearchModal');
    setTimeout(() => document.getElementById('yzSearchInput').focus(), 100);
  };
  document.getElementById('yzSearchInput').oninput = (e) => renderSearch(e.target.value);
  document.getElementById('openQuotesBtn').onclick = openAccountModal;

  ['headerQuoteBtn', 'drawerQuoteBtn', 'productsQuoteBtn', 'wsOpenQuoteBtn', 'footerQuoteBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.onclick = () => {
      document.getElementById('yzDrawer').classList.remove('is-open');
      document.getElementById('yzScrim').classList.remove('is-open');
      openQuoteModal('');
    };
  });

  ['openWholesaleBtn', 'footerWholesaleBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.onclick = openWholesaleModal;
  });

  document.getElementById('exploreDtfBtn').onclick = () => {
    state.activeFilter = 'dtf-materials';
    renderFilterBar();
    renderProducts();
    observeReveals();
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  };
  document.getElementById('exploreHtvBtn').onclick = () => openQuoteModal('Heat Transfer Vinyl Swatch Book', 1);
  ['supportWaBtn', 'drawerWaBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.onclick = () => openWhatsApp('Technical Support');
  });

  document.getElementById('yzWaFab').onclick = () => {
    document.getElementById('yzWaMenu').classList.toggle('is-open');
  };

  document.getElementById('yzNewsletterForm').onsubmit = async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('yzNewsletterEmail');
    const msg = document.getElementById('yzNewsletterMsg');
    const email = emailInput.value.trim();
    if (!email) return;
    const res = window.YUZU_CLOUD ? await window.YUZU_CLOUD.submitNewsletter(email) : { ok: false };
    emailInput.value = '';
    msg.textContent = res.ok
      ? (isAr() ? 'تم الاشتراك بنجاح.' : 'Subscribed successfully.')
      : (isAr() ? 'تم حفظ بريدك محلياً.' : 'Saved locally.');
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['yzProductModal', 'yzQuoteModal', 'yzWholesaleModal', 'yzSearchModal', 'yzAccountModal'].forEach(closeModal);
      document.getElementById('yzDrawer').classList.remove('is-open');
      document.getElementById('yzCartDrawer').classList.remove('is-open');
      document.getElementById('yzScrim').classList.remove('is-open');
      document.getElementById('yzWaMenu').classList.remove('is-open');
    }
  });

  window.addEventListener('scroll', () => {
    const hdr = document.getElementById('yzHeader');
    if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 24);
  }, { passive: true });

  window.addEventListener('yuzu:catalog-updated', () => applyLang());

  document.getElementById('yzYear').textContent = String(new Date().getFullYear());
  applyLang();

  // Quick, clean loader fade-out
  setTimeout(() => {
    document.getElementById('yzLoader')?.classList.add('is-done');
  }, 380);
})();
