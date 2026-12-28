/* ============================================================
   CREATIVE® Storefront — Live Firestore Orders & Catalog Bridge
   - Public storefront can CREATE new orders only (cannot read/list orders).
   - Public storefront reads live catalog & store_config if published in Firestore.
   - Local storage + WhatsApp message always remain as instant fallback.
   ============================================================ */

let db = null;
let fsMod = null;
let readyPromise = null;

function sanitizeId(raw) {
  return String(raw || `ord-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}

function normalizeTrackingKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/^#+/, '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

async function init() {
  try {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const cfg = await res.json();
    if (!cfg || !cfg.apiKey || !cfg.projectId || cfg.projectId === 'remixed-project-id') return null;

    const [appMod, firestoreMod] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js'),
    ]);
    fsMod = firestoreMod;
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg);
    db = firestoreMod.getFirestore(app, cfg.firestoreDatabaseId);
    return db;
  } catch (err) {
    console.warn('[CREATIVE Firestore] Offline / fallback mode:', err);
    return null;
  }
}

function ensureDb() {
  if (!readyPromise) readyPromise = init();
  return readyPromise;
}

/**
 * Submits a customer order directly to Firestore `orders/{id}` matching hardened rules.
 * Never throws — returns { ok: true, id } or { ok: false, error }.
 */
async function submitOrderToFirestore(orderData) {
  const instance = await ensureDb();
  if (!instance) return { ok: false, error: 'offline' };

  try {
    const orderNum = String(orderData.code || '').trim();
    const id = sanitizeId(`sf-${orderNum}-${Date.now().toString(36)}`);
    const sa = orderData && typeof orderData.shippingAddress === 'object' && orderData.shippingAddress
      ? orderData.shippingAddress
      : {};
    const pick = (...vals) => {
      for (const v of vals) {
        if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
      }
      return '';
    };
    const addrText = pick(sa.fullAddress, sa.rawAddress, orderData.fullAddress, orderData.address);
    const hasStructuredFields = Boolean(
      pick(sa.area, orderData.area, sa.building, orderData.building, sa.floor, orderData.floor, sa.apartment, orderData.apartment, sa.landmark, orderData.landmark)
    );
    const pickLegacy = (val, saVal) => (hasStructuredFields ? pick(saVal, val) : '');

    const rawLat = Number(sa.lat ?? orderData.lat);
    const rawLng = Number(sa.lng ?? orderData.lng);
    const isDefaultPlaceholder = Math.abs(rawLat - 30.0444) < 0.0001 && Math.abs(rawLng - 31.2357) < 0.0001;
    const hasValidCoords =
      Number.isFinite(rawLat) &&
      Number.isFinite(rawLng) &&
      Math.abs(rawLat) <= 90 &&
      Math.abs(rawLng) <= 180 &&
      !(rawLat === 0 && rawLng === 0) &&
      !isDefaultPlaceholder;

    const cleanMapUrl = hasValidCoords
      ? `https://www.google.com/maps?q=${rawLat},${rawLng}`
      : (sa.mapUrl || orderData.mapUrl) && !String(sa.mapUrl || orderData.mapUrl).includes('30.0444,31.2357')
        ? String(sa.mapUrl || orderData.mapUrl).slice(0, 400)
        : '';

    const fullAddressClean = addrText.slice(0, 1000);
    const shippingAddressPayload = {
      country: pick(sa.country, orderData.country, 'Egypt').slice(0, 64),
      governorate: pick(sa.governorate, orderData.governorate, 'Cairo').slice(0, 64),
      governorateAr: pick(sa.governorateAr, orderData.governorateAr).slice(0, 64),
      city: pickLegacy(orderData.city, sa.city).slice(0, 120),
      area: pickLegacy(orderData.area, sa.area).slice(0, 120),
      street: pick(sa.street, orderData.street, fullAddressClean).slice(0, 1000),
      building: pickLegacy(orderData.building, sa.building).slice(0, 64),
      floor: pickLegacy(orderData.floor, sa.floor).slice(0, 32),
      apartment: pickLegacy(orderData.apartment, sa.apartment).slice(0, 32),
      landmark: pickLegacy(orderData.landmark, sa.landmark).slice(0, 240),
      postalCode: pick(sa.postalCode, orderData.postalCode, orderData.zip).slice(0, 32),
      rawAddress: fullAddressClean,
      fullAddress: fullAddressClean,
      mapUrl: cleanMapUrl,
      ...(hasValidCoords ? { lat: rawLat, lng: rawLng } : {}),
    };

    const payMethodRaw = String(orderData.payMethod || 'cod').toUpperCase();
    const paymentMethod = payMethodRaw.includes('INSTA')
      ? 'INSTAPAY'
      : payMethodRaw.includes('VF') || payMethodRaw.includes('VODA')
        ? 'VODAFONE_CASH'
        : 'COD';

    const total = Math.max(1, Math.min(200000, Math.round(Number(orderData.total) || 0)));
    const subtotal = Math.max(0, Math.min(200000, Math.round(Number(orderData.subtotal ?? total))));
    const discount = Math.max(0, Math.min(200000, Math.round(Number(orderData.discount ?? 0))));
    const shippingFee = Math.max(0, Math.min(10000, Math.round(Number(orderData.shippingFee ?? 0))));
    const depositAmount = Math.max(0, Math.min(total, Math.round(Number(orderData.depositAmount ?? orderData.depositAmt ?? 0))));
    const codAmount = Math.max(0, Math.min(total, Math.round(Number(orderData.codAmount ?? orderData.remainingAmt ?? (paymentMethod === 'COD' ? total - depositAmount : 0)))));
    const phone = String(orderData.phone || '').replace(/[^0-9+\-\s]/g, '').trim().slice(0, 24);
    const customerName = String(orderData.name || 'Storefront Customer').trim().slice(0, 120);
    const isFull = orderData.payPlan === 'full100' || (paymentMethod !== 'COD' && codAmount === 0);

    const rawItems = Array.isArray(orderData.cartItems) ? orderData.cartItems : (Array.isArray(orderData.items) ? orderData.items : []);
    const items = rawItems.length > 0
      ? rawItems.slice(0, 25).map((it, idx) => ({
          id: sanitizeId(`it-${orderNum}-${idx}`),
          sku: String(it.sku || (it.custom ? 'CUST' : 'CR-01')).slice(0, 64),
          name: String(it.name || 'CREATIVE Piece').slice(0, 160),
          color: String(it.colorName || it.color || 'Black').slice(0, 64),
          size: String(it.size || 'L').slice(0, 16),
          qty: Math.max(1, Math.min(50, Number(it.qty) || 1)),
          unitPrice: Math.max(0, Number(it.price ?? it.unitPrice) || 0),
          isCustom: Boolean(it.custom),
          productionStatus: 'PENDING',
        }))
      : [{
          id: sanitizeId(`it-${orderNum}-0`),
          sku: 'CR-01',
          name: String(orderData.items || 'CREATIVE Order').slice(0, 160),
          color: 'Black',
          size: 'L',
          qty: 1,
          unitPrice: total,
          productionStatus: 'PENDING',
        }];

    const nowIso = new Date().toISOString();
    const docPayload = {
      id,
      orderNumber: orderNum.slice(0, 32),
      customerId: sanitizeId(`cust-${phone.replace(/\D/g, '') || orderNum}`),
      customerName: customerName.length >= 2 ? customerName : 'Customer',
      phone: phone.length >= 8 ? phone : '00000000',
      shippingAddress: shippingAddressPayload,
      addressVerified: false,
      stage: '02_NEEDS_ADDRESS_CONFIRMATION',
      extraStatuses: isFull ? ['DEPOSIT_PAID'] : paymentMethod === 'COD' ? [] : ['DEPOSIT_PENDING'],
      paymentMethod,
      depositStatus: isFull ? 'FULL_PAID' : depositAmount > 0 ? 'DEPOSIT_PENDING' : 'NONE',
      depositAmount,
      codAmount,
      subtotal,
      discount,
      shippingFee,
      total,
      source: 'STOREFRONT',
      items,
      notes: String(orderData.notes || orderData.paymentRef || orderData.senderRef || '').trim().slice(0, 1000),
      timeline: [{
        at: nowIso,
        actor: 'Storefront',
        label: 'Order submitted live from storefront',
        labelAr: 'تم استلام الطلب مباشرة من المتجر',
        stage: '02_NEEDS_ADDRESS_CONFIRMATION',
      }],
      isDemo: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await fsMod.setDoc(fsMod.doc(instance, 'orders', id), docPayload);

    // Create sanitized public exact-code tracking snapshot (NO phone or street address!)
    const trackKey = normalizeTrackingKey(orderNum);
    if (trackKey) {
      const firstName = customerName.split(/\s+/)[0] || 'Customer';
      const trackingDoc = {
        orderNumber: trackKey,
        stage: '02_NEEDS_ADDRESS_CONFIRMATION',
        stageLabelEn: 'Needs Address',
        stageLabelAr: 'مراجعة العنوان',
        stepIndex: 1,
        statusLabelEn: 'Order Received',
        statusLabelAr: 'تم استلام الطلب',
        trackingCode: '',
        courier: '',
        publicNote: '',
        customerFirstName: firstName.slice(0, 48),
        governorate: shippingAddressPayload.governorate.slice(0, 64),
        items: items.map((it) => ({
          name: it.name,
          size: it.size,
          color: it.color,
          qty: it.qty,
        })),
        total,
        paymentMethod,
        isCancelled: false,
        isReturned: false,
        timeline: [{
          at: nowIso,
          label: 'Order received — awaiting confirmation',
          labelAr: 'تم استلام الطلب — جاري المراجعة والتأكيد',
          stage: '02_NEEDS_ADDRESS_CONFIRMATION',
        }],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      try {
        await fsMod.setDoc(fsMod.doc(instance, 'order_tracking', trackKey), trackingDoc);
      } catch (tErr) {
        console.warn('[CREATIVE Firestore] Tracking snapshot create skipped:', tErr?.message || tErr);
      }
    }

    return { ok: true, id };
  } catch (err) {
    console.warn('[CREATIVE Firestore] Order submit failed (local + WhatsApp fallback kept):', err);
    return { ok: false, error: err?.message || 'permission-denied' };
  }
}

/**
 * Looks up live sanitized order tracking status from Firestore by exact order code
 * or admin-assigned tracking number. Works across any phone/browser/device.
 */
async function lookupOrderTracking(rawCode) {
  const key = normalizeTrackingKey(rawCode);
  if (!key || key.length < 2) return { ok: false, error: 'invalid-code' };
  const instance = await ensureDb();
  if (!instance || !fsMod) return { ok: false, error: 'offline' };
  try {
    const snap = await fsMod.getDoc(fsMod.doc(instance, 'order_tracking', key));
    if (!snap.exists()) return { ok: false, error: 'not-found' };
    return { ok: true, tracking: snap.data() };
  } catch (err) {
    console.warn('[CREATIVE Firestore] Tracking lookup failed:', err?.message || err);
    return { ok: false, error: err?.message || 'lookup-failed' };
  }
}

/**
 * Optionally pulls published public catalog & store config from Firestore.
 */
async function loadPublicCatalog() {
  const instance = await ensureDb();
  if (!instance || !fsMod) return null;
  try {
    const [pSnap, cfgSnap] = await Promise.all([
      fsMod.getDocs(fsMod.query(fsMod.collection(instance, 'products'), fsMod.limit(100))),
      fsMod.getDoc(fsMod.doc(instance, 'store_config', 'default')),
    ]);
    const products = pSnap.docs
      .map((d) => d.data())
      .filter((p) => p && p.active !== false)
      .sort((a, b) => (a.featured || 99) - (b.featured || 99));
    const config = cfgSnap.exists() ? cfgSnap.data() : null;
    return { products: products.length ? products : null, config };
  } catch {
    return null;
  }
}

window.CREATIVE_ORDERS_API = {
  submitOrderToFirestore,
  lookupOrderTracking,
  normalizeTrackingKey,
  loadPublicCatalog,
  isReady: () => Boolean(db),
};

// Defer Firestore SDK download & live catalog sync until browser is idle after load
// (submitOrderToFirestore still loads immediately on demand at checkout!)
function scheduleBackgroundCatalogSync() {
  const run = () => {
    ensureDb().then(async () => {
      const live = await loadPublicCatalog();
      if (live && live.config && typeof live.config === 'object') {
        window.CREATIVE_CONFIG = Object.assign({}, window.CREATIVE_CONFIG, live.config);
      }
      if (live && Array.isArray(live.products) && live.products.length > 0) {
        const localById = new Map((window.CREATIVE_PRODUCTS || []).map((p) => [p.id, p]));
        window.CREATIVE_PRODUCTS = live.products.map((p) => {
          const loc = localById.get(p.id);
          if (!loc) return p;
          return {
            ...p,
            frontImg: p.frontImg || loc.frontImg,
            backImg: p.backImg !== undefined ? (p.backImg || null) : loc.backImg,
            colorImages: p.colorImages || loc.colorImages,
          };
        });
        window.dispatchEvent(new CustomEvent('creative:catalog-updated'));
      }
    });
  };
  const trigger = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(run, { timeout: 4000 });
    } else {
      setTimeout(run, 2500);
    }
  };
  if (document.readyState === 'complete') trigger();
  else window.addEventListener('load', trigger, { once: true });
}
scheduleBackgroundCatalogSync();
