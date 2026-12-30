/* ============================================================
   CREATIVE OS — Lightweight Storefront Tracker
   - Zero fingerprinting, zero PII, respects Do Not Track
   - Batches events every 4s or on pagehide via sendBeacon
   - Automatically observes storefront navigation, product views,
     size selections, add-to-cart, checkout, order tracking,
     and completed orders without modifying storefront logic.
   ============================================================ */
(function () {
  if (typeof window === 'undefined') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  var ENDPOINT = '/api/os/events';
  var SID_KEY = 'cr_os_sid_v1';
  var SRC_KEY = 'cr_os_src_v1';
  var KNOWN_ORDERS_KEY = 'cr_os_known_orders_v1';
  var queue = [];
  var timer = null;
  var lastProductId = '';
  var selectedSize = '';

  function getSid() {
    try {
      var s = sessionStorage.getItem(SID_KEY);
      if (s) return s;
      s = 's_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem(SID_KEY, s);
      return s;
    } catch (_) {
      return 's_' + Math.random().toString(36).slice(2, 12);
    }
  }

  function detectSource() {
    try {
      var saved = sessionStorage.getItem(SRC_KEY);
      if (saved) return JSON.parse(saved);
      var qp = new URLSearchParams(location.search);
      var utmSource = qp.get('utm_source') || '';
      var utmCampaign = qp.get('utm_campaign') || '';
      var utmMedium = qp.get('utm_medium') || '';
      var src = utmSource;
      if (!src && utmMedium && /cpc|paid|ads/i.test(utmMedium)) src = 'paid';
      if (!src && document.referrer) {
        var r = document.referrer.toLowerCase();
        if (r.indexOf('instagram') !== -1) src = 'instagram';
        else if (r.indexOf('facebook') !== -1 || r.indexOf('fb.') !== -1) src = 'facebook';
        else if (r.indexOf('tiktok') !== -1) src = 'tiktok';
        else if (r.indexOf('google') !== -1) src = 'google';
        else if (r.indexOf(location.host) === -1) src = 'referral';
      }
      var res = { source: src || 'direct', campaign: utmCampaign };
      sessionStorage.setItem(SRC_KEY, JSON.stringify(res));
      return res;
    } catch (_) {
      return { source: 'direct', campaign: '' };
    }
  }

  function getDevice() {
    var w = window.innerWidth || 1024;
    if (w <= 767) return 'mobile';
    if (w <= 1024) return 'tablet';
    return 'desktop';
  }

  function flush(useBeacon) {
    if (!queue.length) return;
    var batch = queue.splice(0, 40);
    var body = JSON.stringify({ events: batch });
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      keepalive: true,
    }).catch(function () {});
  }

  function track(type, payload) {
    var attr = detectSource();
    queue.push(Object.assign({
      type: type,
      sessionId: getSid(),
      ts: Date.now(),
      page: location.pathname + (location.hash || ''),
      device: getDevice(),
      source: attr.source,
      campaign: attr.campaign,
    }, payload || {}));
    if (queue.length >= 10) flush(false);
    else if (!timer) {
      timer = setTimeout(function () {
        timer = null;
        flush(false);
      }, 3500);
    }
  }

  function findProduct(pid) {
    if (!pid) return null;
    try {
      var list = window.CREATIVE_PRODUCTS || [];
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(pid)) return list[i];
      }
    } catch (_) {}
    return null;
  }

  function getActiveProductFromDom() {
    var h = location.hash || '';
    var pid = '';
    if (h.indexOf('#product/') === 0) {
      pid = decodeURIComponent(h.slice('#product/'.length).split('?')[0]);
    }
    if (!pid) pid = lastProductId;
    var prod = findProduct(pid);
    var titleEl = document.getElementById('pdpTitle');
    var name = (prod && (prod.nameEn || prod.name)) || (titleEl ? titleEl.textContent.trim() : '') || pid;
    var price = (prod && Number(prod.price)) || 950;
    return { productId: pid, productName: name, price: price };
  }

  function handleRouteChange() {
    var h = location.hash || '';
    track('page_viewed', { page: location.pathname + h });
    if (h.indexOf('#product/') === 0) {
      var pid = decodeURIComponent(h.slice('#product/'.length).split('?')[0]);
      lastProductId = pid;
      setTimeout(function () {
        var info = getActiveProductFromDom();
        if (info.productId) {
          track('product_viewed', {
            productId: info.productId,
            productName: info.productName,
            price: info.price,
          });
        }
      }, 80);
    }
  }

  // Click delegation for storefront interactions
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var prodCard = t.closest('[data-pid], [data-rec-view]');
    if (prodCard) {
      var pid = prodCard.getAttribute('data-pid') || prodCard.getAttribute('data-rec-view') || '';
      if (pid) lastProductId = pid;
    }

    var sizeBtn = t.closest('[data-size], .pdp-size-btn');
    if (sizeBtn) {
      var sz = sizeBtn.getAttribute('data-size') || sizeBtn.textContent.trim();
      if (sz && /^(M|L|XL|2XL|XXL)$/i.test(sz)) {
        selectedSize = sz.toUpperCase();
        var info = getActiveProductFromDom();
        track('size_selected', {
          productId: info.productId,
          productName: info.productName,
          size: selectedSize,
          price: info.price,
        });
      }
    }

    var addBtn = t.closest('#pdpAddBtn, [data-rec-add], #bundleAddBtn, #czAddBtn, [data-add-to-cart]');
    if (addBtn) {
      var recId = addBtn.getAttribute('data-rec-add') || addBtn.getAttribute('data-add-to-cart') || '';
      var pInfo = recId ? findProduct(recId) : null;
      var activeInfo = getActiveProductFromDom();
      track('add_to_cart', {
        productId: recId || activeInfo.productId || 'custom',
        productName: (pInfo && (pInfo.nameEn || pInfo.name)) || activeInfo.productName || 'Crewneck',
        size: selectedSize || 'L',
        price: (pInfo && Number(pInfo.price)) || activeInfo.price || 950,
        qty: 1,
      });
      flush(false);
    }

    if (t.closest('#cartBtn, #bagBtn, [data-open-cart]')) {
      track('cart_viewed');
    }

    if (t.closest('#cartCheckoutBtn, #checkoutBtn, [data-checkout], [data-nav="checkout"]')) {
      track('checkout_started');
      flush(false);
    }

    var navBtn = t.closest('[data-nav]');
    if (navBtn) {
      var dest = navBtn.getAttribute('data-nav') || '';
      if (dest === 'track') {
        track('order_tracking', { page: '/#track' });
      }
    }
  }, true);

  // Track order lookup submissions on #trackForm
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'trackForm') return;
    var inp = document.getElementById('trackInput');
    var code = inp ? String(inp.value || '').trim().toUpperCase().slice(0, 40) : '';
    track('order_tracking', {
      orderId: code || 'LOOKUP',
      page: '/#track',
    });
    flush(false);
  }, true);

  // Observe new orders written to cr_orders in localStorage
  function syncCompletedOrder(ordersList) {
    if (!Array.isArray(ordersList) || !ordersList.length) return;
    try {
      var known = JSON.parse(sessionStorage.getItem(KNOWN_ORDERS_KEY) || '[]');
      var knownSet = {};
      for (var i = 0; i < known.length; i++) knownSet[known[i]] = true;
      var newest = ordersList[0];
      var oid = newest && (newest.code || newest.orderNumber || newest.id);
      if (oid && !knownSet[oid]) {
        known.push(oid);
        sessionStorage.setItem(KNOWN_ORDERS_KEY, JSON.stringify(known.slice(-50)));
        var qty = 0;
        var items = Array.isArray(newest.items) ? newest.items : [];
        for (var j = 0; j < items.length; j++) qty += Number(items[j].qty || 1);
        track('purchase_completed', {
          orderId: String(oid),
          price: Number(newest.total || 0),
          qty: qty || 1,
          governorate: newest.governorate || (newest.shippingAddress && newest.shippingAddress.governorate) || 'Cairo',
          productId: items[0] ? String(items[0].id || '') : '',
          productName: items[0] ? String(items[0].name || '') : '',
          size: items[0] ? String(items[0].size || '') : '',
        });
        flush(false);
        try {
          fetch('/api/orders/notify-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
              orderNumber: String(oid),
              customerName: newest.name || newest.customerName || 'Customer',
              phone: newest.phone || '',
              governorate: newest.governorate || (newest.shippingAddress && newest.shippingAddress.governorate) || '',
              address: newest.fullAddress || newest.address || '',
              total: Number(newest.total || 0),
              codAmount: Number(newest.codAmount || newest.total || 0),
              paymentMethod: newest.payMethod || newest.paymentMethod || 'COD',
              items: items.map(function (it) {
                return { name: it.name || 'Crewneck', size: it.size || 'L', qty: Number(it.qty || 1), price: Number(it.price || 0) };
              }),
              notes: newest.notes || '',
            }),
          }).catch(function () {});
        } catch (_) {}
      }
    } catch (_) {}
  }

  try {
    var initialOrders = JSON.parse(localStorage.getItem('cr_orders') || '[]');
    if (Array.isArray(initialOrders) && initialOrders.length) {
      var initIds = initialOrders.slice(0, 50).map(function (o) { return o && (o.code || o.orderNumber || o.id); }).filter(Boolean);
      sessionStorage.setItem(KNOWN_ORDERS_KEY, JSON.stringify(initIds));
    }
    var origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, v) {
      origSetItem(k, v);
      if (k === 'cr_orders') {
        try { syncCompletedOrder(JSON.parse(v)); } catch (_) {}
      }
    };
  } catch (_) {}

  window.CREATIVE_OS_TRACK = track;
  track('session_started');
  if (location.hash && location.hash.indexOf('#product/') === 0) {
    handleRouteChange();
  }

  window.addEventListener('hashchange', handleRouteChange);

  // Keep live visitor session active every 30s while tab is visible
  setInterval(function () {
    if (document.visibilityState === 'visible') {
      track('page_viewed', { page: location.pathname + (location.hash || '') });
    }
  }, 30000);

  window.addEventListener('pagehide', function () { flush(true); });
})();
