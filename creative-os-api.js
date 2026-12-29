/* ============================================================
   CREATIVE OS — Lightweight Free-Tier Analytics Engine
   - Zero extra DB dependencies / zero Firestore quota burn
   - Atomic debounced JSON persistence (.data/creative-os-analytics.json)
   - Event batching, strict allowlist validation, orderId deduplication
   - Separate unique-session funnel counters vs raw event counters
   - Configurable retention (raw events 14–30d, sessions 7–14d, daily long-term)
   - Zero fingerprinting, zero PII stored for anonymous visitors
   ============================================================ */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';

export const ALLOWED_EVENTS = new Set([
  'session_started',
  'page_viewed',
  'product_viewed',
  'variant_selected',
  'size_selected',
  'add_to_cart',
  'remove_from_cart',
  'cart_viewed',
  'checkout_started',
  'purchase_completed',
  'order_tracking',
  'product_out_of_stock',
  'add_to_cart_failed',
]);

const DEFAULT_SETTINGS = {
  abandonmentMinutes: 60,
  rawEventsRetentionDays: 14,
  sessionsRetentionDays: 7,
  partnerHideFinancials: false,
  highValueOrderThreshold: 2000,
  lowStockThreshold: 6,
};

function todayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function emptyDayBucket() {
  return {
    sessions: [],
    events: {},
    funnelSessions: {
      visit: [],
      product_view: [],
      variant_select: [],
      size_select: [],
      add_to_cart: [],
      cart_view: [],
      checkout_started: [],
      purchase_completed: [],
    },
    revenue: 0,
    orders: 0,
    hourly: {}, // "00".."23" -> { visits, addToCart, checkout, purchases }
    sources: {}, // source -> { sessions:[], events, addToCart:[], checkout:[], purchases:[], revenue, abandonedCarts }
    devices: {}, // mobile|desktop|tablet -> { sessions:[], purchases:[], abandonedCarts }
    geos: {}, // governorate -> { sessions:[], purchases:[], revenue, abandonedCarts }
    products: {}, // productId -> { views, viewers:[], selections, sizeSelects, addToCart, addSessions:[], checkoutSessions:[], purchases, units, revenue }
    sizes: {}, // M|L|XL|XXL -> { views, selects, addToCart, purchases, oosViews, failedAdd, abandoned }
  };
}

function pushUnique(arr, val, cap = 5000) {
  if (!val) return false;
  if (arr.includes(val)) return false;
  if (arr.length < cap) arr.push(val);
  return true;
}

function createEmptyStore() {
  return {
    version: 1,
    trackingStartedAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS },
    dedupeOrders: [], // orderIds already counted
    daily: {}, // YYYY-MM-DD -> bucket
    sessions: {}, // sid -> anonymous session summary
    rawEvents: [], // capped & pruned by retention
  };
}

function normalizeSource(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return 'direct';
  if (s.includes('insta') || s === 'ig') return 'instagram';
  if (s.includes('face') || s === 'fb') return 'facebook';
  if (s.includes('tiktok') || s === 'tt') return 'tiktok';
  if (s.includes('google') || s === 'seo') return 'google';
  if (s === 'paid' || s.includes('cpc') || s.includes('ads')) return 'paid';
  if (s === 'direct' || s === 'none') return 'direct';
  if (s === 'referral') return 'referral';
  return 'unknown';
}

function normalizeDevice(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('tab') || s.includes('ipad')) return 'tablet';
  if (s.includes('mob') || s.includes('phone') || s.includes('android') || s.includes('iphone')) return 'mobile';
  return 'desktop';
}

function normalizeSize(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (s === '2XL') return 'XXL';
  if (['M', 'L', 'XL', 'XXL'].includes(s)) return s;
  return '';
}

function strClean(v, max = 80) {
  return String(v || '').trim().replace(/[\r\n\t<>]/g, '').slice(0, max);
}

function dateRangeKeys(fromStr, toStr) {
  const out = [];
  const start = new Date(`${fromStr}T00:00:00Z`);
  const end = new Date(`${toStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return [todayKey()];
  const cur = new Date(start);
  let guard = 0;
  while (cur <= end && guard < 120) {
    out.push(todayKey(cur.getTime()));
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard++;
  }
  return out.length ? out : [todayKey()];
}

function previousRange(fromStr, toStr) {
  const start = new Date(`${fromStr}T00:00:00Z`);
  const end = new Date(`${toStr}T00:00:00Z`);
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
  const prevEnd = new Date(start.getTime() - 86400000);
  const prevStart = new Date(prevEnd.getTime() - (days - 1) * 86400000);
  return { from: todayKey(prevStart.getTime()), to: todayKey(prevEnd.getTime()) };
}

export function createCreativeOsRouter({ dataDir, express }) {
  const router = express.Router();
  const storePath = path.join(dataDir, 'creative-os-analytics.json');

  let store = createEmptyStore();
  let dirty = false;
  let flushTimer = null;
  let responseCache = new Map(); // key -> { ts, payload }

  function load() {
    try {
      if (fs.existsSync(storePath)) {
        const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'));
        if (parsed && typeof parsed === 'object' && parsed.daily) {
          store = {
            ...createEmptyStore(),
            ...parsed,
            settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          };
        }
      }
    } catch {
      store = createEmptyStore();
    }
  }

  function pruneRetention() {
    const now = Date.now();
    const rawCutoff = now - store.settings.rawEventsRetentionDays * 86400000;
    const sessCutoff = now - store.settings.sessionsRetentionDays * 86400000;
    const dailyCutoff = todayKey(now - 365 * 86400000);

    if (store.rawEvents.length > 0) {
      store.rawEvents = store.rawEvents.filter((e) => (e.ts || 0) >= rawCutoff).slice(-5000);
    }
    for (const sid of Object.keys(store.sessions)) {
      const s = store.sessions[sid];
      if ((s?.lastSeen || 0) < sessCutoff) delete store.sessions[sid];
    }
    for (const dk of Object.keys(store.daily)) {
      if (dk < dailyCutoff) delete store.daily[dk];
    }
    if (store.dedupeOrders.length > 10000) {
      store.dedupeOrders = store.dedupeOrders.slice(-8000);
    }
  }

  function scheduleFlush() {
    dirty = true;
    responseCache.clear();
    if (flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      if (!dirty) return;
      dirty = false;
      try {
        pruneRetention();
        fs.mkdirSync(dataDir, { recursive: true });
        const tmp = `${storePath}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(store), 'utf8');
        fs.renameSync(tmp, storePath);
      } catch {
        // Non-fatal on read-only/constrained FS
      }
    }, 3000);
  }

  function sendJson(req, res, payload, cc = 'private, max-age=10') {
    const raw = Buffer.from(JSON.stringify(payload));
    const etag = `"os-${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12)}"`;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', cc);
    res.setHeader('ETag', etag);
    res.setHeader('Vary', 'Accept-Encoding');
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    const ae = String(req.headers['accept-encoding'] || '');
    if (raw.length >= 256 && /\bbr\b/i.test(ae)) {
      const br = zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Content-Length', br.length);
      return res.send(br);
    }
    if (raw.length >= 256 && /\bgzip\b/i.test(ae)) {
      const gz = zlib.gzipSync(raw, { level: 6 });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', gz.length);
      return res.send(gz);
    }
    res.setHeader('Content-Length', raw.length);
    return res.send(raw);
  }

  function ensureDay(dk) {
    if (!store.daily[dk]) store.daily[dk] = emptyDayBucket();
    return store.daily[dk];
  }

  function ingestOne(raw) {
    if (!raw || typeof raw !== 'object') return false;
    const type = String(raw.type || '').trim();
    if (!ALLOWED_EVENTS.has(type)) return false;

    const sid = strClean(raw.sessionId, 64);
    if (!sid || sid.length < 6) return false;

    const ts = Math.min(Date.now() + 60000, Number(raw.ts) || Date.now());
    const dk = todayKey(ts);
    const hr = String(new Date(ts).getUTCHours()).padStart(2, '0');
    const isTest = Boolean(raw.isTest);
    const productId = strClean(raw.productId, 64);
    const productName = strClean(raw.productName, 120);
    const variantId = strClean(raw.variantId, 64);
    const size = normalizeSize(raw.size);
    const price = Math.max(0, Math.min(200000, Number(raw.price) || 0));
    const qty = Math.max(1, Math.min(50, Math.round(Number(raw.qty) || 1)));
    const device = normalizeDevice(raw.device);
    const source = normalizeSource(raw.source || raw.utmSource);
    const campaign = strClean(raw.campaign || raw.utmCampaign, 80);
    const governorate = strClean(raw.governorate, 60) || 'Unknown';
    const page = strClean(raw.page, 120) || '/';
    const orderId = strClean(raw.orderId, 64);

    // Strict purchase deduplication by orderId
    if (type === 'purchase_completed') {
      if (!orderId) return false;
      if (store.dedupeOrders.includes(orderId)) return false;
      store.dedupeOrders.push(orderId);
    }

    // Deduplicate identical repeated event within 3s window inside same session
    const dedupeSig = `${sid}|${type}|${productId}|${size}|${orderId}`;
    const recentDup = store.rawEvents
      .slice(-40)
      .some((e) => e.sig === dedupeSig && Math.abs((e.ts || 0) - ts) < 3000);
    if (recentDup && type !== 'purchase_completed') return false;

    // Update anonymous session summary
    const existingSess = store.sessions[sid] || {
      id: sid,
      firstSeen: ts,
      lastSeen: ts,
      page,
      productId: '',
      productName: '',
      device,
      source,
      campaign,
      governorate,
      stage: 'visit',
      cart: [],
      cartValue: 0,
      checkedOut: false,
      purchased: false,
      isTest,
      eventsCount: 0,
    };
    existingSess.lastSeen = Math.max(existingSess.lastSeen, ts);
    existingSess.page = page || existingSess.page;
    existingSess.eventsCount = (existingSess.eventsCount || 0) + 1;
    if (productId) existingSess.productId = productId;
    if (productName) existingSess.productName = productName;
    if (governorate && governorate !== 'Unknown') existingSess.governorate = governorate;
    if (source !== 'direct' && existingSess.source === 'direct') existingSess.source = source;
    if (campaign) existingSess.campaign = campaign;

    const STAGE_RANK = {
      visit: 0, product_view: 1, variant_select: 2, size_select: 3,
      add_to_cart: 4, cart_view: 5, checkout_started: 6, purchase_completed: 7,
    };
    const promoteStage = (next) => {
      if ((STAGE_RANK[next] ?? 0) > (STAGE_RANK[existingSess.stage] ?? 0)) existingSess.stage = next;
    };

    const day = ensureDay(dk);
    pushUnique(day.sessions, sid);
    day.events[type] = (day.events[type] || 0) + 1;
    if (!day.hourly[hr]) day.hourly[hr] = { visits: 0, addToCart: 0, checkout: 0, purchases: 0 };

    if (!day.sources[source]) day.sources[source] = { sessions: [], events: 0, productViews: 0, addToCart: [], checkout: [], purchases: [], revenue: 0 };
    const srcB = day.sources[source];
    pushUnique(srcB.sessions, sid);
    srcB.events += 1;

    if (!day.devices[device]) day.devices[device] = { sessions: [], addToCart: [], checkout: [], purchases: [] };
    const devB = day.devices[device];
    pushUnique(devB.sessions, sid);

    if (!day.geos[governorate]) day.geos[governorate] = { sessions: [], addToCart: [], purchases: [], revenue: 0 };
    const geoB = day.geos[governorate];
    pushUnique(geoB.sessions, sid);

    const ensureProd = () => {
      if (!productId) return null;
      if (!day.products[productId]) {
        day.products[productId] = {
          id: productId, name: productName || productId,
          views: 0, viewers: [], selections: 0, sizeSelects: 0,
          addToCart: 0, addSessions: [], checkoutSessions: [],
          purchases: 0, units: 0, revenue: 0, oosViews: 0, failedAdd: 0,
          sizes: {}, sources: {},
        };
      }
      const p = day.products[productId];
      if (productName) p.name = productName;
      p.sources[source] = (p.sources[source] || 0) + 1;
      return p;
    };

    const ensureSize = () => {
      if (!size) return null;
      if (!day.sizes[size]) {
        day.sizes[size] = { size, views: 0, selects: 0, addToCart: 0, purchases: 0, oosViews: 0, failedAdd: 0, byGov: {} };
      }
      return day.sizes[size];
    };

    if (type === 'session_started' || type === 'page_viewed') {
      if (pushUnique(day.funnelSessions.visit, sid)) day.hourly[hr].visits += 1;
    } else if (type === 'product_viewed') {
      pushUnique(day.funnelSessions.visit, sid);
      pushUnique(day.funnelSessions.product_view, sid);
      srcB.productViews += 1;
      promoteStage('product_view');
      const p = ensureProd();
      if (p) { p.views += 1; pushUnique(p.viewers, sid); }
      const sz = ensureSize();
      if (sz) sz.views += 1;
    } else if (type === 'variant_selected') {
      pushUnique(day.funnelSessions.variant_select, sid);
      promoteStage('variant_select');
      const p = ensureProd();
      if (p) p.selections += 1;
    } else if (type === 'size_selected') {
      pushUnique(day.funnelSessions.size_select, sid);
      promoteStage('size_select');
      const p = ensureProd();
      if (p) {
        p.sizeSelects += 1;
        if (size) p.sizes[size] = (p.sizes[size] || 0) + 1;
      }
      const sz = ensureSize();
      if (sz) {
        sz.selects += 1;
        if (governorate !== 'Unknown') sz.byGov[governorate] = (sz.byGov[governorate] || 0) + 1;
      }
    } else if (type === 'add_to_cart') {
      pushUnique(day.funnelSessions.visit, sid);
      if (pushUnique(day.funnelSessions.add_to_cart, sid)) day.hourly[hr].addToCart += 1;
      pushUnique(srcB.addToCart, sid);
      pushUnique(devB.addToCart, sid);
      pushUnique(geoB.addToCart, sid);
      promoteStage('add_to_cart');
      const p = ensureProd();
      if (p) { p.addToCart += qty; pushUnique(p.addSessions, sid); }
      const sz = ensureSize();
      if (sz) sz.addToCart += qty;
      if (productId) {
        existingSess.cart.push({ productId, name: productName || productId, size: size || 'L', price, qty });
        existingSess.cartValue = existingSess.cart.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);
      }
    } else if (type === 'remove_from_cart') {
      if (productId) {
        existingSess.cart = existingSess.cart.filter((it) => !(it.productId === productId && (!size || it.size === size)));
        existingSess.cartValue = existingSess.cart.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);
      }
    } else if (type === 'cart_viewed') {
      pushUnique(day.funnelSessions.cart_view, sid);
      promoteStage('cart_view');
    } else if (type === 'checkout_started') {
      if (pushUnique(day.funnelSessions.checkout_started, sid)) day.hourly[hr].checkout += 1;
      pushUnique(srcB.checkout, sid);
      pushUnique(devB.checkout, sid);
      existingSess.checkedOut = true;
      promoteStage('checkout_started');
      for (const it of existingSess.cart) {
        const cp = day.products[it.productId];
        if (cp) pushUnique(cp.checkoutSessions, sid);
      }
    } else if (type === 'purchase_completed') {
      if (pushUnique(day.funnelSessions.purchase_completed, sid)) day.hourly[hr].purchases += 1;
      pushUnique(srcB.purchases, sid);
      pushUnique(devB.purchases, sid);
      pushUnique(geoB.purchases, sid);
      const rev = price * (raw.orderTotal ? 1 : qty);
      const orderRev = Math.max(0, Number(raw.orderTotal) || rev);
      day.orders += 1;
      day.revenue += orderRev;
      srcB.revenue += orderRev;
      geoB.revenue += orderRev;
      existingSess.purchased = true;
      promoteStage('purchase_completed');
      const items = Array.isArray(raw.items) && raw.items.length
        ? raw.items
        : productId ? [{ productId, productName, size, price, qty }] : [];
      for (const it of items) {
        const ipid = strClean(it.productId, 64);
        const isz = normalizeSize(it.size);
        const iqty = Math.max(1, Number(it.qty) || 1);
        const iprice = Math.max(0, Number(it.price) || 0);
        if (ipid) {
          if (!day.products[ipid]) {
            day.products[ipid] = {
              id: ipid, name: strClean(it.productName, 120) || ipid,
              views: 0, viewers: [], selections: 0, sizeSelects: 0,
              addToCart: 0, addSessions: [], checkoutSessions: [],
              purchases: 0, units: 0, revenue: 0, oosViews: 0, failedAdd: 0,
              sizes: {}, sources: {},
            };
          }
          day.products[ipid].purchases += 1;
          day.products[ipid].units += iqty;
          day.products[ipid].revenue += iprice * iqty;
        }
        if (isz) {
          if (!day.sizes[isz]) day.sizes[isz] = { size: isz, views: 0, selects: 0, addToCart: 0, purchases: 0, oosViews: 0, failedAdd: 0, byGov: {} };
          day.sizes[isz].purchases += iqty;
        }
      }
    } else if (type === 'product_out_of_stock') {
      const p = ensureProd();
      if (p) p.oosViews += 1;
      const sz = ensureSize();
      if (sz) sz.oosViews += 1;
    } else if (type === 'add_to_cart_failed') {
      const p = ensureProd();
      if (p) p.failedAdd += 1;
      const sz = ensureSize();
      if (sz) sz.failedAdd += 1;
    }

    store.sessions[sid] = existingSess;
    store.rawEvents.push({
      sig: dedupeSig,
      ts,
      dk,
      type,
      sessionId: sid,
      productId,
      productName,
      size,
      price,
      qty,
      source,
      device,
      governorate,
      orderId,
      orderTotal: type === 'purchase_completed' ? Math.max(0, Number(raw.orderTotal) || price * qty) : undefined,
      items: type === 'purchase_completed' && Array.isArray(raw.items) ? raw.items.slice(0, 12) : undefined,
      isTest,
    });
    if (store.rawEvents.length > 5000) store.rawEvents = store.rawEvents.slice(-5000);
    return true;
  }

  function aggregateRange(fromStr, toStr) {
    const keys = dateRangeKeys(fromStr, toStr);
    const sessionsSet = new Set();
    const funnel = {
      visit: new Set(),
      product_view: new Set(),
      variant_select: new Set(),
      size_select: new Set(),
      add_to_cart: new Set(),
      cart_view: new Set(),
      checkout_started: new Set(),
      purchase_completed: new Set(),
    };
    const events = {};
    const hourly = {};
    for (let h = 0; h < 24; h++) {
      const k = String(h).padStart(2, '0');
      hourly[k] = { hour: k, visits: 0, addToCart: 0, checkout: 0, purchases: 0 };
    }
    const sourcesMap = {};
    const devicesMap = {};
    const geosMap = {};
    const productsMap = {};
    const sizesMap = {};
    let revenue = 0;
    let orders = 0;

    for (const dk of keys) {
      const b = store.daily[dk];
      if (!b) continue;
      revenue += Number(b.revenue || 0);
      orders += Number(b.orders || 0);
      for (const s of b.sessions || []) sessionsSet.add(s);
      for (const [ev, cnt] of Object.entries(b.events || {})) events[ev] = (events[ev] || 0) + Number(cnt || 0);
      for (const k of Object.keys(funnel)) {
        for (const s of b.funnelSessions?.[k] || []) funnel[k].add(s);
      }
      for (const [h, hv] of Object.entries(b.hourly || {})) {
        if (!hourly[h]) continue;
        hourly[h].visits += Number(hv.visits || 0);
        hourly[h].addToCart += Number(hv.addToCart || 0);
        hourly[h].checkout += Number(hv.checkout || 0);
        hourly[h].purchases += Number(hv.purchases || 0);
      }
      for (const [src, sv] of Object.entries(b.sources || {})) {
        if (!sourcesMap[src]) sourcesMap[src] = { source: src, sessions: new Set(), events: 0, productViews: 0, addToCart: new Set(), checkout: new Set(), purchases: new Set(), revenue: 0 };
        const t = sourcesMap[src];
        t.events += Number(sv.events || 0);
        t.productViews += Number(sv.productViews || 0);
        t.revenue += Number(sv.revenue || 0);
        for (const s of sv.sessions || []) t.sessions.add(s);
        for (const s of sv.addToCart || []) t.addToCart.add(s);
        for (const s of sv.checkout || []) t.checkout.add(s);
        for (const s of sv.purchases || []) t.purchases.add(s);
      }
      for (const [dev, dv] of Object.entries(b.devices || {})) {
        if (!devicesMap[dev]) devicesMap[dev] = { device: dev, sessions: new Set(), addToCart: new Set(), checkout: new Set(), purchases: new Set() };
        const t = devicesMap[dev];
        for (const s of dv.sessions || []) t.sessions.add(s);
        for (const s of dv.addToCart || []) t.addToCart.add(s);
        for (const s of dv.checkout || []) t.checkout.add(s);
        for (const s of dv.purchases || []) t.purchases.add(s);
      }
      for (const [geo, gv] of Object.entries(b.geos || {})) {
        if (!geosMap[geo]) geosMap[geo] = { governorate: geo, sessions: new Set(), addToCart: new Set(), purchases: new Set(), revenue: 0 };
        const t = geosMap[geo];
        t.revenue += Number(gv.revenue || 0);
        for (const s of gv.sessions || []) t.sessions.add(s);
        for (const s of gv.addToCart || []) t.addToCart.add(s);
        for (const s of gv.purchases || []) t.purchases.add(s);
      }
      for (const [pid, pv] of Object.entries(b.products || {})) {
        if (!productsMap[pid]) {
          productsMap[pid] = {
            id: pid, name: pv.name || pid,
            views: 0, viewers: new Set(), selections: 0, sizeSelects: 0,
            addToCart: 0, addSessions: new Set(), checkoutSessions: new Set(),
            purchases: 0, units: 0, revenue: 0, oosViews: 0, failedAdd: 0,
            sizes: {}, sources: {},
          };
        }
        const t = productsMap[pid];
        if (pv.name) t.name = pv.name;
        t.views += Number(pv.views || 0);
        t.selections += Number(pv.selections || 0);
        t.sizeSelects += Number(pv.sizeSelects || 0);
        t.addToCart += Number(pv.addToCart || 0);
        t.purchases += Number(pv.purchases || 0);
        t.units += Number(pv.units || 0);
        t.revenue += Number(pv.revenue || 0);
        t.oosViews += Number(pv.oosViews || 0);
        t.failedAdd += Number(pv.failedAdd || 0);
        for (const s of pv.viewers || []) t.viewers.add(s);
        for (const s of pv.addSessions || []) t.addSessions.add(s);
        for (const s of pv.checkoutSessions || []) t.checkoutSessions.add(s);
        for (const [sz, c] of Object.entries(pv.sizes || {})) t.sizes[sz] = (t.sizes[sz] || 0) + Number(c || 0);
        for (const [sr, c] of Object.entries(pv.sources || {})) t.sources[sr] = (t.sources[sr] || 0) + Number(c || 0);
      }
      for (const [sz, zv] of Object.entries(b.sizes || {})) {
        if (!sizesMap[sz]) sizesMap[sz] = { size: sz, views: 0, selects: 0, addToCart: 0, purchases: 0, oosViews: 0, failedAdd: 0, byGov: {} };
        const t = sizesMap[sz];
        t.views += Number(zv.views || 0);
        t.selects += Number(zv.selects || 0);
        t.addToCart += Number(zv.addToCart || 0);
        t.purchases += Number(zv.purchases || 0);
        t.oosViews += Number(zv.oosViews || 0);
        t.failedAdd += Number(zv.failedAdd || 0);
        for (const [g, c] of Object.entries(zv.byGov || {})) t.byGov[g] = (t.byGov[g] || 0) + Number(c || 0);
      }
    }

    const dailySeries = keys.map((dk) => {
      const b = store.daily[dk];
      return {
        date: dk,
        sessions: b ? b.sessions.length : 0,
        productViews: b ? Number(b.events.product_viewed || 0) : 0,
        addToCart: b ? Number(b.events.add_to_cart || 0) : 0,
        checkoutStarts: b ? (b.funnelSessions.checkout_started || []).length : 0,
        purchases: b ? Number(b.orders || 0) : 0,
        revenue: b ? Number(b.revenue || 0) : 0,
      };
    });

    return {
      sessions: sessionsSet.size,
      events,
      revenue,
      orders,
      funnelSessions: Object.fromEntries(Object.entries(funnel).map(([k, s]) => [k, s.size])),
      hourly: Object.values(hourly),
      dailySeries,
      sources: Object.values(sourcesMap).map((s) => ({
        source: s.source,
        sessions: s.sessions.size,
        events: s.events,
        productViews: s.productViews,
        addToCartSessions: s.addToCart.size,
        checkoutSessions: s.checkout.size,
        purchaseSessions: s.purchases.size,
        revenue: s.revenue,
      })).sort((a, b) => b.sessions - a.sessions),
      devices: Object.values(devicesMap).map((d) => ({
        device: d.device,
        sessions: d.sessions.size,
        addToCartSessions: d.addToCart.size,
        checkoutSessions: d.checkout.size,
        purchaseSessions: d.purchases.size,
      })),
      geos: Object.values(geosMap).map((g) => ({
        governorate: g.governorate,
        sessions: g.sessions.size,
        addToCartSessions: g.addToCart.size,
        purchaseSessions: g.purchases.size,
        revenue: g.revenue,
      })),
      products: Object.values(productsMap).map((p) => ({
        id: p.id,
        name: p.name,
        views: p.views,
        uniqueViewers: p.viewers.size,
        selections: p.selections,
        sizeSelects: p.sizeSelects,
        addToCart: p.addToCart,
        uniqueAddSessions: p.addSessions.size,
        checkoutSessions: p.checkoutSessions.size,
        purchases: p.purchases,
        units: p.units,
        revenue: p.revenue,
        oosViews: p.oosViews,
        failedAdd: p.failedAdd,
        sizes: p.sizes,
        sources: p.sources,
      })),
      sizes: Object.values(sizesMap),
    };
  }

  function buildAbandonmentSnapshot(now = Date.now()) {
    const abandonMs = Math.max(15, Number(store.settings.abandonmentMinutes || 60)) * 60000;
    const activeMs = 5 * 60000;
    const allSess = Object.values(store.sessions);

    const activeSessions = [];
    const activeCarts = [];
    const abandonedCarts = [];
    const abandonedCheckouts = [];
    const recoveredCarts = [];

    for (const s of allSess) {
      const ageMs = now - (s.lastSeen || 0);
      const hasCart = Array.isArray(s.cart) && s.cart.length > 0;
      if (ageMs <= activeMs) {
        activeSessions.push({
          id: s.id.slice(0, 12),
          page: s.page,
          productId: s.productId,
          productName: s.productName,
          device: s.device,
          source: s.source,
          governorate: s.governorate,
          durationSec: Math.max(1, Math.round(((s.lastSeen || now) - (s.firstSeen || now)) / 1000)),
          stage: s.stage,
          cartCount: s.cart.reduce((sum, it) => sum + (it.qty || 1), 0),
          cartValue: s.cartValue || 0,
          cart: s.cart.slice(0, 6),
          lastSeen: s.lastSeen,
          isTest: Boolean(s.isTest),
        });
      }
      if (!hasCart) continue;
      if (s.purchased) {
        recoveredCarts.push(s);
      } else if (ageMs >= abandonMs) {
        if (s.checkedOut) abandonedCheckouts.push(s);
        else abandonedCarts.push(s);
      } else {
        activeCarts.push(s);
      }
    }

    const totalCartsCreated = activeCarts.length + abandonedCarts.length + abandonedCheckouts.length + recoveredCarts.length;
    const sumVal = (list) => list.reduce((sum, s) => sum + Number(s.cartValue || 0), 0);
    const avgTimeMin = abandonedCarts.length
      ? Math.round(abandonedCarts.reduce((sum, s) => sum + Math.max(1, ((s.lastSeen || now) - (s.firstSeen || now)) / 60000), 0) / abandonedCarts.length)
      : 0;

    const prodCounts = {};
    const sizeCounts = {};
    const srcCounts = {};
    const devCounts = {};
    const geoCounts = {};
    const combinedAbandoned = [...abandonedCarts, ...abandonedCheckouts];

    for (const s of combinedAbandoned) {
      srcCounts[s.source || 'direct'] = (srcCounts[s.source || 'direct'] || 0) + 1;
      devCounts[s.device || 'desktop'] = (devCounts[s.device || 'desktop'] || 0) + 1;
      geoCounts[s.governorate || 'Unknown'] = (geoCounts[s.governorate || 'Unknown'] || 0) + 1;
      for (const it of s.cart || []) {
        const pk = it.name || it.productId;
        prodCounts[pk] = (prodCounts[pk] || 0) + (it.qty || 1);
        const sz = it.size || 'L';
        sizeCounts[sz] = (sizeCounts[sz] || 0) + (it.qty || 1);
      }
    }

    return {
      abandonmentMinutes: store.settings.abandonmentMinutes,
      activeSessionsCount: activeSessions.length,
      activeSessions: activeSessions.sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 50),
      totalCartsCreated,
      activeCartsCount: activeCarts.length,
      abandonedCartsCount: abandonedCarts.length,
      abandonedCheckoutsCount: abandonedCheckouts.length,
      recoveredCartsCount: recoveredCarts.length,
      abandonedCartValue: sumVal(abandonedCarts),
      abandonedCheckoutValue: sumVal(abandonedCheckouts),
      avgAbandonedValue: combinedAbandoned.length ? Math.round(sumVal(combinedAbandoned) / combinedAbandoned.length) : 0,
      avgTimeBeforeAbandonMin: avgTimeMin,
      cartAbandonmentRate: totalCartsCreated ? Number((((abandonedCarts.length + abandonedCheckouts.length) / totalCartsCreated) * 100).toFixed(1)) : 0,
      topAbandonedProducts: Object.entries(prodCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 10),
      topAbandonedSizes: Object.entries(sizeCounts).map(([size, count]) => ({ size, count })).sort((a, b) => b.count - a.count),
      bySource: Object.entries(srcCounts).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
      byDevice: Object.entries(devCounts).map(([device, count]) => ({ device, count })).sort((a, b) => b.count - a.count),
      byGovernorate: Object.entries(geoCounts).map(([governorate, count]) => ({ governorate, count })).sort((a, b) => b.count - a.count),
    };
  }

  function stripPartnerFinancials(payload) {
    const out = structuredClone(payload);
    out.financialsHidden = true;
    out.current.revenue = null;
    out.previous.revenue = null;
    out.current.dailySeries = out.current.dailySeries.map((d) => ({ ...d, revenue: null }));
    out.current.sources = out.current.sources.map((s) => ({ ...s, revenue: null }));
    out.current.geos = out.current.geos.map((g) => ({ ...g, revenue: null }));
    out.current.products = out.current.products.map((p) => ({ ...p, revenue: null }));
    out.abandonment.abandonedCartValue = null;
    out.abandonment.abandonedCheckoutValue = null;
    out.abandonment.avgAbandonedValue = null;
    return out;
  }

  load();

  // POST /api/os/events (batched, lightweight, non-blocking)
  router.post('/events', (req, res) => {
    const rawList = Array.isArray(req.body?.events)
      ? req.body.events
      : req.body && req.body.type
        ? [req.body]
        : [];
    if (!rawList.length) return res.status(400).json({ ok: false, error: 'No events provided' });
    const slice = rawList.slice(0, 50);
    let accepted = 0;
    for (const ev of slice) {
      if (ingestOne(ev)) accepted++;
    }
    if (accepted > 0) scheduleFlush();
    return res.json({ ok: true, accepted, ignored: slice.length - accepted });
  });

  // GET /api/os/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD
  router.get('/analytics', (req, res) => {
    const today = todayKey();
    const from = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.from || '')) ? String(req.query.from) : today;
    const to = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.to || '')) ? String(req.query.to) : today;
    const reqRole = String(req.headers['x-os-role'] || req.query.role || 'OWNER').toUpperCase();
    const hideFin = reqRole !== 'OWNER' && Boolean(store.settings.partnerHideFinancials);

    const cacheKey = `${from}|${to}|${hideFin ? 'P' : 'O'}`;
    const hit = responseCache.get(cacheKey);
    if (hit && Date.now() - hit.ts < 12000) {
      return sendJson(req, res, hit.payload);
    }

    const prev = previousRange(from, to);
    const current = aggregateRange(from, to);
    const previous = aggregateRange(prev.from, prev.to);
    const abandonment = buildAbandonmentSnapshot();

    let payload = {
      range: { from, to, prevFrom: prev.from, prevTo: prev.to },
      trackingStartedAt: store.trackingStartedAt,
      rawEventCount: store.rawEvents.length,
      storedSessionCount: Object.keys(store.sessions).length,
      settings: store.settings,
      financialsHidden: false,
      current,
      previous,
      abandonment,
    };

    if (hideFin) payload = stripPartnerFinancials(payload);
    responseCache.set(cacheKey, { ts: Date.now(), payload });
    return sendJson(req, res, payload);
  });

  // GET /api/os/settings
  router.get('/settings', (req, res) => {
    return sendJson(req, res, { ok: true, settings: store.settings }, 'private, max-age=0');
  });

  // POST /api/os/settings (OWNER only enforced server-side)
  router.post('/settings', (req, res) => {
    const role = String(req.headers['x-os-role'] || req.body?.actorRole || '').toUpperCase();
    if (role !== 'OWNER') {
      return res.status(403).json({ ok: false, error: 'Only Owner can modify CREATIVE OS settings.' });
    }
    const b = req.body || {};
    store.settings = {
      abandonmentMinutes: Math.max(15, Math.min(240, Number(b.abandonmentMinutes) || store.settings.abandonmentMinutes)),
      rawEventsRetentionDays: Math.max(7, Math.min(30, Number(b.rawEventsRetentionDays) || store.settings.rawEventsRetentionDays)),
      sessionsRetentionDays: Math.max(3, Math.min(14, Number(b.sessionsRetentionDays) || store.settings.sessionsRetentionDays)),
      partnerHideFinancials: typeof b.partnerHideFinancials === 'boolean' ? b.partnerHideFinancials : store.settings.partnerHideFinancials,
      highValueOrderThreshold: Math.max(500, Math.min(50000, Number(b.highValueOrderThreshold) || store.settings.highValueOrderThreshold)),
      lowStockThreshold: Math.max(1, Math.min(50, Number(b.lowStockThreshold) || store.settings.lowStockThreshold)),
    };
    scheduleFlush();
    return res.json({ ok: true, settings: store.settings });
  });

  // POST /api/os/test-reset (clears only isTest simulated events and rebuilds daily safely)
  router.post('/test-reset', (req, res) => {
    const role = String(req.headers['x-os-role'] || '').toUpperCase();
    if (role !== 'OWNER') {
      return res.status(403).json({ ok: false, error: 'Owner permission required.' });
    }
    const beforeSess = Object.keys(store.sessions).length;
    const beforeEvents = store.rawEvents.length;
    const testOrderIds = new Set(store.rawEvents.filter((e) => e.isTest && e.orderId).map((e) => e.orderId));
    const keepEvents = store.rawEvents.filter((e) => !e.isTest);
    const keepSessions = {};
    for (const [sid, s] of Object.entries(store.sessions)) {
      if (!s?.isTest) keepSessions[sid] = s;
    }
    // Rebuild daily buckets strictly from preserved non-test events
    store.daily = {};
    store.sessions = {};
    store.rawEvents = [];
    store.dedupeOrders = store.dedupeOrders.filter((id) => !testOrderIds.has(id) && !String(id).startsWith('TEST-'));
    const savedDedupe = [...store.dedupeOrders];
    store.dedupeOrders = [];
    for (const ev of keepEvents) {
      ingestOne({
        type: ev.type,
        sessionId: ev.sessionId,
        ts: ev.ts,
        productId: ev.productId,
        productName: ev.productName,
        size: ev.size,
        price: ev.price,
        qty: ev.qty,
        source: ev.source,
        device: ev.device,
        governorate: ev.governorate,
        orderId: ev.orderId,
        orderTotal: ev.orderTotal,
        items: ev.items,
        isTest: false,
      });
    }
    store.dedupeOrders = Array.from(new Set([...store.dedupeOrders, ...savedDedupe]));
    for (const [sid, s] of Object.entries(keepSessions)) {
      if (!store.sessions[sid]) store.sessions[sid] = s;
    }
    scheduleFlush();
    return res.json({
      ok: true,
      removedSessions: Math.max(0, beforeSess - Object.keys(store.sessions).length),
      removedEvents: Math.max(0, beforeEvents - keepEvents.length),
    });
  });

  return router;
}
