/* ============================================================
   CREATIVE® Light Glass — Theme JavaScript (Shopify OS 2.0)
   Vanilla JS using native Shopify Cart AJAX, Predictive Search,
   Section Rendering, and Product Recommendations APIs.
   ============================================================ */

(() => {
  const CFG = window.CREATIVE_SHOPIFY || { routes: {}, strings: {} };
  const WISH_KEY = 'creative_wishlist_v1';
  const RECENT_KEY = 'creative_recent_v1';

  const readJSON = (key, fallback) => {
    try {
      const val = JSON.parse(localStorage.getItem(key) || 'null');
      return val ?? fallback;
    } catch {
      return fallback;
    }
  };
  const writeJSON = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore storage quota errors */
    }
  };

  function showToast(msg) {
    const region = document.getElementById('ToastRegion');
    if (!region || !msg) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /* ---------- Drawers & Modals ---------- */
  function openOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (id === 'WishlistDrawer') renderWishlistDrawer();
    if (id === 'SearchDrawer') {
      const input = el.querySelector('[data-predictive-search-input]');
      if (input) setTimeout(() => input.focus(), 80);
    }
  }

  function closeOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.drawer-root.is-open, .modal-root.is-open')) {
      document.body.style.overflow = '';
    }
  }

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-drawer-open]');
    if (openBtn) {
      e.preventDefault();
      openOverlay(openBtn.dataset.drawerOpen);
    }
    const closeBtn = e.target.closest('[data-drawer-close]');
    if (closeBtn) closeOverlay(closeBtn.dataset.drawerClose);
    const mOpen = e.target.closest('[data-modal-open]');
    if (mOpen) openOverlay(mOpen.dataset.modalOpen);
    const mClose = e.target.closest('[data-modal-close]');
    if (mClose) closeOverlay(mClose.dataset.modalClose);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.drawer-root.is-open, .modal-root.is-open').forEach((el) => {
        closeOverlay(el.id);
      });
    }
  });

  /* ---------- Auto-submit Forms (Sort / Language) ---------- */
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-auto-submit]') && e.target.form) {
      e.target.form.submit();
    }
  });

  /* ---------- Announcement Bar Rotation ---------- */
  document.querySelectorAll('[data-announcement-bar]').forEach((bar) => {
    const items = [...bar.querySelectorAll('.announcement-item')];
    if (items.length <= 1) return;
    let idx = 0;
    const ms = Math.max(3000, Number(bar.dataset.rotateMs) || 4000);
    setInterval(() => {
      items[idx].classList.remove('is-active');
      idx = (idx + 1) % items.length;
      items[idx].classList.add('is-active');
    }, ms);
  });

  /* ---------- Shopify Cart AJAX + Section Rendering ---------- */
  async function refreshCartDrawer() {
    const drawer = document.getElementById('CartDrawer');
    if (!drawer) return;
    const sectionId = drawer.dataset.sectionId || 'cart-drawer';
    try {
      const [cartRes, secRes] = await Promise.all([
        fetch(`${CFG.routes.cart}.js`, { headers: { Accept: 'application/json' } }),
        fetch(`${CFG.routes.root}?section_id=${encodeURIComponent(sectionId)}`),
      ]);
      if (cartRes.ok) {
        const cart = await cartRes.json();
        document.querySelectorAll('[data-cart-count]').forEach((el) => {
          el.textContent = String(cart.item_count || 0);
        });
      }
      if (secRes.ok) {
        const html = await secRes.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const nextDrawer = doc.getElementById('CartDrawer');
        if (nextDrawer) {
          drawer.innerHTML = nextDrawer.innerHTML;
        }
      }
    } catch {
      /* keep current UI state */
    }
  }

  async function addItemsToCart(items) {
    try {
      const res = await fetch(`${CFG.routes.cartAdd}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.description || err.message || CFG.strings.cartError);
        return false;
      }
      await refreshCartDrawer();
      if (CFG.enableCartDrawer) openOverlay('CartDrawer');
      else window.location.href = CFG.routes.cart;
      showToast(CFG.strings.added);
      return true;
    } catch {
      showToast(CFG.strings.cartError);
      return false;
    }
  }

  async function changeCartLine(line, quantity) {
    try {
      const res = await fetch(`${CFG.routes.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(line), quantity: Number(quantity) }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.description || err.message || CFG.strings.cartError);
        return;
      }
      await refreshCartDrawer();
    } catch {
      showToast(CFG.strings.cartError);
    }
  }

  document.addEventListener('click', (e) => {
    const qa = e.target.closest('[data-quick-add]');
    if (qa && !qa.disabled) {
      e.preventDefault();
      qa.disabled = true;
      addItemsToCart([{ id: Number(qa.dataset.quickAdd), quantity: 1 }]).finally(() => {
        qa.disabled = false;
      });
    }
    const ch = e.target.closest('[data-cart-qty-change]');
    if (ch) {
      e.preventDefault();
      changeCartLine(ch.dataset.cartQtyChange, ch.dataset.qty);
    }
  });

  /* ---------- Product Page (Variant Selector, Sticky Bar, Gallery) ---------- */
  const pdpSection = document.querySelector('[data-product-section]');
  if (pdpSection) {
    const variantsJson = pdpSection.querySelector('[data-product-variants]');
    const variants = variantsJson ? JSON.parse(variantsJson.textContent || '[]') : [];
    const form = pdpSection.querySelector('[data-product-form]');
    const idInput = pdpSection.querySelector('[data-variant-id]');
    const priceWrap = pdpSection.querySelector('[data-pdp-price] .price-current');
    const stickyPrice = pdpSection.querySelector('[data-pdp-sticky-price]');
    const stockWrap = pdpSection.querySelector('[data-pdp-stock]');
    const addBtn = pdpSection.querySelector('[data-add-to-cart]');
    const stickyAdd = pdpSection.querySelector('[data-pdp-sticky-add]');
    const qtyInput = pdpSection.querySelector('[data-pdp-qty-input]');
    const lowEnabled = pdpSection.dataset.lowStockEnabled === 'true';
    const lowLimit = Number(pdpSection.dataset.lowStockLimit) || 5;

    const formatMoney = (cents) => {
      try {
        return new Intl.NumberFormat(document.documentElement.lang || 'en', {
          style: 'currency',
          currency: CFG.currency || 'EGP',
          maximumFractionDigits: 2,
        }).format((Number(cents) || 0) / 100);
      } catch {
        return `${((Number(cents) || 0) / 100).toFixed(2)} ${CFG.currency || 'EGP'}`;
      }
    };

    const getSelectedOptions = () => {
      const opts = [];
      pdpSection.querySelectorAll('[data-option-index]').forEach((group) => {
        const checked = group.querySelector('input:checked');
        if (checked) opts[Number(group.dataset.optionIndex)] = checked.value;
      });
      return opts;
    };

    const updateVariant = () => {
      const opts = getSelectedOptions();
      opts.forEach((val, idx) => {
        const lbl = pdpSection.querySelector(`[data-selected-value="${idx}"]`);
        if (lbl) lbl.textContent = val;
      });
      const match = variants.find((v) =>
        v.options.every((optVal, i) => !opts[i] || optVal === opts[i])
      );
      if (!match) {
        if (addBtn) { addBtn.disabled = true; addBtn.textContent = CFG.strings.unavailable; }
        if (stickyAdd) { stickyAdd.disabled = true; stickyAdd.textContent = CFG.strings.unavailable; }
        return;
      }
      if (idInput) idInput.value = String(match.id);
      const formatted = formatMoney(match.price);
      if (priceWrap) priceWrap.textContent = formatted;
      if (stickyPrice) stickyPrice.textContent = formatted;

      if (match.available) {
        if (addBtn) { addBtn.disabled = false; addBtn.textContent = CFG.strings.addToCart; }
        if (stickyAdd) { stickyAdd.disabled = false; stickyAdd.textContent = CFG.strings.addToCart; }
        if (stockWrap) {
          if (lowEnabled && match.inventory_management === 'shopify' && match.inventory_quantity > 0 && match.inventory_quantity <= lowLimit) {
            stockWrap.innerHTML = `<span class="is-low">Only ${match.inventory_quantity} left in stock</span>`;
          } else {
            stockWrap.innerHTML = `<span class="is-in">In stock</span>`;
          }
        }
      } else {
        if (addBtn) { addBtn.disabled = true; addBtn.textContent = CFG.strings.soldOut; }
        if (stickyAdd) { stickyAdd.disabled = true; stickyAdd.textContent = CFG.strings.soldOut; }
        if (stockWrap) stockWrap.innerHTML = `<span class="is-out">${CFG.strings.soldOut}</span>`;
      }

      const url = new URL(window.location.href);
      url.searchParams.set('variant', String(match.id));
      window.history.replaceState({}, '', url.toString());
    };

    pdpSection.querySelectorAll('[data-option-input]').forEach((input) => {
      input.addEventListener('change', updateVariant);
    });

    pdpSection.querySelectorAll('[data-pdp-qty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!qtyInput) return;
        const next = Math.max(1, (Number(qtyInput.value) || 1) + Number(btn.dataset.pdpQty));
        qtyInput.value = String(next);
      });
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!idInput || !idInput.value) return;
        const qty = Math.max(1, Number(qtyInput?.value) || 1);
        addItemsToCart([{ id: Number(idInput.value), quantity: qty }]);
      });
    }

    if (stickyAdd && form) {
      stickyAdd.addEventListener('click', () => form.requestSubmit());
    }

    // Mobile gallery thumbnails
    const track = pdpSection.querySelector('[data-pdp-gallery]');
    pdpSection.querySelectorAll('[data-pdp-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pdpThumb);
        pdpSection.querySelectorAll('[data-pdp-thumb]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (track && track.children[idx]) {
          track.children[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        }
      });
    });

    // Save recently viewed (device-local convenience only)
    if (CFG.enableRecentlyViewed && pdpSection.dataset.productHandle) {
      const list = readJSON(RECENT_KEY, []).filter((x) => x.handle !== pdpSection.dataset.productHandle);
      list.unshift({
        handle: pdpSection.dataset.productHandle,
        title: pdpSection.dataset.productTitle,
        url: pdpSection.dataset.productUrl,
        image: pdpSection.dataset.productImage,
        price: pdpSection.dataset.productPrice,
      });
      writeJSON(RECENT_KEY, list.slice(0, 8));
    }
  }

  /* ---------- Related Products & Recently Viewed ---------- */
  document.querySelectorAll('[data-related-products]').forEach(async (sec) => {
    const grid = sec.querySelector('[data-recommendations-grid]');
    const url = sec.dataset.recommendationsUrl;
    if (grid && url && !grid.children.length) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
          const next = doc.querySelector('[data-recommendations-grid]');
          if (next && next.innerHTML.trim()) grid.innerHTML = next.innerHTML;
        }
      } catch { /* ignore */ }
    }

    const rvBlock = sec.querySelector('[data-recently-viewed]');
    const rvGrid = sec.querySelector('[data-recently-viewed-grid]');
    const currentHandle = pdpSection?.dataset.productHandle || '';
    if (rvBlock && rvGrid) {
      const recent = readJSON(RECENT_KEY, []).filter((x) => x.handle && x.handle !== currentHandle).slice(0, 4);
      if (recent.length) {
        rvGrid.innerHTML = recent.map((p) => `
          <a href="${p.url}" class="product-card">
            <div class="pc-media">${p.image ? `<img src="${p.image}" alt="${p.title}" loading="lazy" class="pc-img">` : ''}</div>
            <div class="pc-info">
              <span class="pc-title">${p.title}</span>
              <span class="price-current tabular-nums">${p.price || ''}</span>
            </div>
          </a>
        `).join('');
        rvBlock.hidden = false;
      }
    }
  });

  /* ---------- Predictive Search Drawer ---------- */
  let searchTimer = null;
  const searchInput = document.querySelector('[data-predictive-search-input]');
  const searchOut = document.querySelector('[data-predictive-search-results]');
  if (searchInput && searchOut) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      const q = searchInput.value.trim();
      if (q.length < 2) { searchOut.innerHTML = ''; return; }
      searchTimer = setTimeout(async () => {
        try {
          const url = `${CFG.routes.predictiveSearch}.json?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=6`;
          const res = await fetch(url);
          if (!res.ok) return;
          const data = await res.json();
          const products = data?.resources?.results?.products || [];
          if (!products.length) {
            searchOut.innerHTML = `<p class="muted-copy">${CFG.strings.noResults}</p>`;
            return;
          }
          searchOut.innerHTML = products.map((p) => `
            <a href="${p.url}" class="search-result-row">
              ${p.image ? `<img src="${p.image}" alt="${p.title}" loading="lazy">` : '<div></div>'}
              <div>
                <strong>${p.title}</strong>
                <div class="muted-copy tabular-nums">${p.price || ''}</div>
              </div>
            </a>
          `).join('');
        } catch { /* ignore */ }
      }, 220);
    });
  }

  /* ---------- Wishlist (Device-local convenience only) ---------- */
  const syncWishlistUI = () => {
    const list = readJSON(WISH_KEY, []);
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      el.textContent = String(list.length);
    });
    document.querySelectorAll('[data-wishlist-toggle]').forEach((btn) => {
      const saved = list.some((i) => i.handle === btn.dataset.wishlistToggle);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    });
  };

  function renderWishlistDrawer() {
    const body = document.getElementById('WishlistDrawerBody');
    if (!body) return;
    const list = readJSON(WISH_KEY, []);
    if (!list.length) {
      body.innerHTML = `<div class="drawer-empty"><p>${CFG.strings.wishlistEmpty}</p></div>`;
      return;
    }
    body.innerHTML = list.map((item) => `
      <div class="wish-row">
        <a href="${item.url}">${item.image ? `<img src="${item.image}" alt="${item.title}" loading="lazy">` : ''}</a>
        <div>
          <a href="${item.url}" class="pc-title">${item.title}</a>
          <div class="muted-copy tabular-nums">${item.price || ''}</div>
        </div>
        <button type="button" class="cart-item-remove" data-wishlist-toggle="${item.handle}">Remove</button>
      </div>
    `).join('');
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wishlist-toggle]');
    if (!btn) return;
    e.preventDefault();
    const handle = btn.dataset.wishlistToggle;
    let list = readJSON(WISH_KEY, []);
    if (list.some((i) => i.handle === handle)) {
      list = list.filter((i) => i.handle !== handle);
    } else {
      list.unshift({
        handle,
        title: btn.dataset.productTitle || handle,
        url: btn.dataset.productUrl || `/products/${handle}`,
        price: btn.dataset.productPrice || '',
        image: btn.dataset.productImage || '',
      });
      showToast(CFG.strings.saved);
    }
    writeJSON(WISH_KEY, list.slice(0, 30));
    syncWishlistUI();
    if (document.getElementById('WishlistDrawer')?.classList.contains('is-open')) {
      renderWishlistDrawer();
    }
  });
  syncWishlistUI();

  /* ---------- Size Recommendation Estimator ---------- */
  document.querySelectorAll('[data-fit-finder]').forEach((box) => {
    const hInput = box.querySelector('[data-fit-height]');
    const out = box.querySelector('[data-fit-output]');
    if (!hInput || !out) return;
    const calc = () => {
      const h = Number(hInput.value) || 175;
      let size = 'M';
      if (h >= 185) size = 'XXL';
      else if (h >= 180) size = 'XL';
      else if (h >= 170) size = 'L';
      out.textContent = size;
    };
    hInput.addEventListener('input', calc);
    calc();
  });

  /* ---------- Bundle Builder (Real Shopify Variant IDs) ---------- */
  document.querySelectorAll('[data-bundle-builder]').forEach((sec) => {
    const required = Math.max(2, Number(sec.dataset.bundleRequired) || 2);
    const counter = sec.querySelector('[data-bundle-counter]');
    const slotsEl = sec.querySelector('[data-bundle-slots]');
    const submitBtn = sec.querySelector('[data-bundle-submit]');
    const picks = [];

    const render = () => {
      if (counter) counter.textContent = `${picks.length} / ${required}`;
      if (slotsEl) {
        const html = [];
        for (let i = 0; i < required; i++) {
          const item = picks[i];
          if (item) {
            html.push(`
              <div class="bundle-slot is-filled">
                ${item.image ? `<img src="${item.image}" alt="${item.title}">` : ''}
                <div class="bundle-slot-info"><strong>${item.title}</strong><span>${item.variantLabel}</span></div>
                <button type="button" data-bundle-remove="${i}" aria-label="Remove">×</button>
              </div>
            `);
          } else {
            html.push(`<div class="bundle-slot">Slot ${i + 1}</div>`);
          }
        }
        slotsEl.innerHTML = html.join('');
      }
      if (submitBtn) {
        const remaining = required - picks.length;
        submitBtn.disabled = remaining > 0;
        submitBtn.textContent = remaining > 0
          ? (CFG.strings.selectMore || 'Select {{ count }} more').replace('{{ count }}', String(remaining))
          : (CFG.strings.addBundle || 'Add Selected to Bag');
      }
    };

    sec.addEventListener('click', (e) => {
      const pickBtn = e.target.closest('[data-bundle-pick]');
      if (pickBtn) {
        if (picks.length >= required) {
          showToast('Pack is full. Remove a piece to swap.');
          return;
        }
        const card = pickBtn.closest('.bundle-product-card');
        const sel = card?.querySelector('[data-bundle-variant]');
        const variantId = sel ? Number(sel.value) : 0;
        const optText = sel?.options[sel.selectedIndex]?.text || '';
        if (!variantId) return;
        picks.push({
          id: variantId,
          title: pickBtn.dataset.title || '',
          image: pickBtn.dataset.image || '',
          variantLabel: optText,
        });
        render();
      }
      const remBtn = e.target.closest('[data-bundle-remove]');
      if (remBtn) {
        picks.splice(Number(remBtn.dataset.bundleRemove), 1);
        render();
      }
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        if (picks.length !== required) return;
        const ok = await addItemsToCart(picks.map((p) => ({ id: p.id, quantity: 1 })));
        if (ok) { picks.length = 0; render(); }
      });
    }
    render();
  });
})();
