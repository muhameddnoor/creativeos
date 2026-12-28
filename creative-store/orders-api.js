/* ============================================================
   CREATIVE® Storefront — Live Firestore Orders & Catalog Bridge
   - Public storefront can CREATE new orders only (cannot read/list orders).
   - Public storefront reads live catalog & store_config if published in Firestore.
   - Local storage + WhatsApp message always remain as instant fallback.
   ============================================================ */

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  limit,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

let db = null;
let readyPromise = null;

function sanitizeId(raw) {
  return String(raw || `ord-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}

async function init() {
  try {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const cfg = await res.json();
    if (!cfg || !cfg.apiKey || !cfg.projectId || cfg.projectId === 'remixed-project-id') return null;
    const app = getApps().length ? getApp() : initializeApp(cfg);
    db = getFirestore(app, cfg.firestoreDatabaseId);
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
    const addrText = String(orderData.address || '');
    const addrParts = addrText.split(',').map((s) => s.trim());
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
      shippingAddress: {
        governorate: String(orderData.governorate || 'Cairo').slice(0, 64),
        area: String(orderData.area || addrParts[0] || '').slice(0, 120),
        street: String(addrParts[1] || addrText).slice(0, 200),
        building: (addrText.match(/Bldg\s*([^,]+)/i)?.[1] || '').trim().slice(0, 64),
        floor: (addrText.match(/Floor\s*([^,]+)/i)?.[1] || '').trim().slice(0, 32),
        apartment: (addrText.match(/Apt\s*([^,(]+)/i)?.[1] || '').trim().slice(0, 32),
        mapUrl: orderData.mapUrl ? String(orderData.mapUrl).slice(0, 400) : '',
      },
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
      notes: String(orderData.notes || orderData.paymentRef || orderData.senderRef || '').slice(0, 240),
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

    await setDoc(doc(instance, 'orders', id), docPayload);
    return { ok: true, id };
  } catch (err) {
    console.warn('[CREATIVE Firestore] Order submit failed (local + WhatsApp fallback kept):', err);
    return { ok: false, error: err?.message || 'permission-denied' };
  }
}

/**
 * Optionally pulls published public catalog & store config from Firestore.
 */
async function loadPublicCatalog() {
  const instance = await ensureDb();
  if (!instance) return null;
  try {
    const [pSnap, cfgSnap] = await Promise.all([
      getDocs(query(collection(instance, 'products'), limit(100))),
      getDoc(doc(instance, 'store_config', 'default')),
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
  loadPublicCatalog,
  isReady: () => Boolean(db),
};

// Warm up connection immediately & hydrate live catalog if published
ensureDb().then(async () => {
  const live = await loadPublicCatalog();
  if (live && live.config && typeof live.config === 'object') {
    window.CREATIVE_CONFIG = Object.assign({}, window.CREATIVE_CONFIG, live.config);
  }
  if (live && Array.isArray(live.products) && live.products.length > 0) {
    window.CREATIVE_PRODUCTS = live.products;
    window.dispatchEvent(new CustomEvent('creative:catalog-updated'));
  }
});
