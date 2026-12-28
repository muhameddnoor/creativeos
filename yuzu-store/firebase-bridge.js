/* ============================================================
   YUZU — Live Firestore Bridge (Products, Settings, Quotes, B2B)
   - Reads public `yuzu_products` & `yuzu_settings/default` if published.
   - Public CREATE-ONLY submissions to `yuzu_quotes`, `yuzu_wholesale`,
     and `yuzu_newsletter` matching hardened firestore.rules.
   - Graceful localStorage fallback if offline or blocked.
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
  return String(raw || `yz-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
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
  } catch {
    return null;
  }
}

function ensureDb() {
  if (!readyPromise) readyPromise = init();
  return readyPromise;
}

async function loadRemoteCatalogAndSettings() {
  const instance = await ensureDb();
  if (!instance) return null;
  try {
    const [pSnap, sSnap] = await Promise.all([
      getDocs(query(collection(instance, 'yuzu_products'), limit(100))),
      getDoc(doc(instance, 'yuzu_settings', 'default')),
    ]);
    const products = pSnap.docs.map((d) => d.data()).filter((x) => x && x.active !== false);
    const settings = sSnap.exists() ? sSnap.data() : null;
    return { products: products.length ? products : null, settings };
  } catch {
    return null;
  }
}

async function submitQuote(payload) {
  const instance = await ensureDb();
  if (!instance) return { ok: false, offline: true };
  try {
    const id = sanitizeId(`qt-${payload.reference}-${Date.now().toString(36)}`);
    const docData = {
      id,
      reference: String(payload.reference || '').slice(0, 40),
      fullName: String(payload.fullName || '').trim().slice(0, 120),
      companyName: String(payload.companyName || '').trim().slice(0, 160),
      phone: String(payload.phone || '').trim().slice(0, 32),
      email: String(payload.email || '').trim().slice(0, 180),
      productTitle: String(payload.productTitle || 'General Inquiry').trim().slice(0, 200),
      quantity: Math.max(1, Math.min(100000, Math.round(Number(payload.quantity) || 1))),
      requirements: String(payload.requirements || '').trim().slice(0, 2000),
      notes: String(payload.notes || '').trim().slice(0, 2000),
      status: 'NEW_REQUEST',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(instance, 'yuzu_quotes', id), docData);
    return { ok: true, id };
  } catch (err) {
    return { ok: false, error: err?.message || 'submit-failed' };
  }
}

async function submitWholesale(payload) {
  const instance = await ensureDb();
  if (!instance) return { ok: false, offline: true };
  try {
    const id = sanitizeId(`ws-${payload.reference}-${Date.now().toString(36)}`);
    const docData = {
      id,
      reference: String(payload.reference || '').slice(0, 40),
      fullName: String(payload.fullName || '').trim().slice(0, 120),
      companyName: String(payload.companyName || '').trim().slice(0, 160),
      customerType: String(payload.customerType || 'PRINTING_SHOP'),
      phone: String(payload.phone || '').trim().slice(0, 32),
      email: String(payload.email || '').trim().slice(0, 180),
      notes: String(payload.notes || '').trim().slice(0, 2000),
      status: 'NEW_INQUIRY',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(instance, 'yuzu_wholesale', id), docData);
    return { ok: true, id };
  } catch (err) {
    return { ok: false, error: err?.message || 'submit-failed' };
  }
}

async function submitNewsletter(email) {
  const instance = await ensureDb();
  if (!instance) return { ok: false, offline: true };
  try {
    const id = sanitizeId(`nl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
    await setDoc(doc(instance, 'yuzu_newsletter', id), {
      id,
      email: String(email || '').trim().toLowerCase().slice(0, 180),
      createdAt: new Date().toISOString(),
    });
    return { ok: true, id };
  } catch (err) {
    return { ok: false, error: err?.message || 'submit-failed' };
  }
}

window.YUZU_CLOUD = {
  submitQuote,
  submitWholesale,
  submitNewsletter,
  loadRemoteCatalogAndSettings,
  isReady: () => Boolean(db),
};

ensureDb().then(async () => {
  const live = await loadRemoteCatalogAndSettings();
  let changed = false;
  if (live?.settings && typeof live.settings === 'object') {
    window.YUZU_SETTINGS = Object.assign({}, window.YUZU_SETTINGS, live.settings);
    changed = true;
  }
  if (live?.products && Array.isArray(live.products) && live.products.length > 0) {
    window.YUZU_PRODUCTS = live.products;
    changed = true;
  }
  if (changed) {
    window.dispatchEvent(new CustomEvent('yuzu:catalog-updated'));
  }
});
