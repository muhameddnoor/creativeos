import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import { createCreativeOsRouter } from './creative-os-api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const STORE_DIR = path.join(__dirname, 'creative-store');
const ADMIN_DIR = path.join(STORE_DIR, 'admin');

const DEFAULT_MUSE_BASE_URL = 'https://api.meta.ai/v1';
const DEFAULT_MUSE_MODEL = 'muse-spark-1.3';
const ALLOWED_MUSE_HOSTS = new Set(['api.meta.ai', 'api.llama.com', 'openrouter.ai', 'api.openai.com']);

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '512kb' }));

function isPrivateHostname(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '::1' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^169\.254\./.test(h) || /^192\.168\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

function getSafeMuseBaseUrl() {
  const raw = (process.env.MUSE_AI_BASE_URL || DEFAULT_MUSE_BASE_URL).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    if (isPrivateHostname(parsed.hostname)) return null;
    if (!ALLOWED_MUSE_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function getMuseConfig() {
  const apiKey = (process.env.META_MODEL_API_KEY || process.env.MUSE_AI_API_KEY || '').trim();
  const baseUrl = getSafeMuseBaseUrl();
  const model = (process.env.MUSE_AI_MODEL || DEFAULT_MUSE_MODEL).trim();
  return {
    apiKey,
    baseUrl,
    model,
    configured: Boolean(apiKey && baseUrl),
  };
}

function verifySameOrigin(req, res, next) {
  const origin = req.headers.origin;
  if (!origin) return next();
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    if (expectedHost && originHost === expectedHost) return next();
  } catch {
    // fall through to 403
  }
  return res.status(403).json({ error: 'Cross-origin request rejected.' });
}

function buildBriefingReply(snapshot, userPrompt, lang) {
  const isAr = lang !== 'en';
  const orders = Array.isArray(snapshot?.orders) ? snapshot.orders : [];
  const products = Array.isArray(snapshot?.products) ? snapshot.products : [];
  const recovery = Array.isArray(snapshot?.recovery) ? snapshot.recovery : [];

  const unverified = orders.filter((o) => !o.addressVerified);
  const codRisk = orders.filter((o) => o.paymentMethod === 'COD' && Number(o.total) >= 950 && Number(o.depositAmount) === 0);
  const readyToShip = orders.filter((o) => o.stage === '08_READY_TO_PACK' || o.stage === '09_READY_TO_SHIP');
  const lowStock = products.filter((p) => {
    const t = Number(p.totalStock || 0);
    return t > 0 && t <= 6;
  });
  const outOfStock = products.filter((p) => Number(p.totalStock || 0) === 0);
  const openRec = recovery.filter((r) => r.status === 'OPEN');
  const totalRev = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);

  const actions = [];

  // Smart intent: price change request e.g. "سعر Violet Scream 820" or "price ... 850"
  const priceMatch = String(userPrompt || '').match(/(\d{3,5})/);
  const lowerPrompt = String(userPrompt || '').toLowerCase();
  const wantsPriceChange =
    priceMatch &&
    (lowerPrompt.includes('سعر') || lowerPrompt.includes('price') || lowerPrompt.includes('خلي') || lowerPrompt.includes('set'));

  if (wantsPriceChange) {
    const newPrice = Number(priceMatch[1]);
    if (newPrice >= 100 && newPrice <= 50000) {
      const matchedProd = products.find(
        (p) =>
          (p.nameEn && lowerPrompt.includes(String(p.nameEn).toLowerCase())) ||
          (p.sku && lowerPrompt.includes(String(p.sku).toLowerCase())) ||
          (p.id && lowerPrompt.includes(String(p.id).toLowerCase()))
      );
      if (matchedProd) {
        actions.push({
          type: 'UPDATE_PRODUCT_PRICE',
          label: isAr
            ? `تعديل سعر ${matchedProd.nameEn} إلى ${newPrice} ج.م`
            : `Update ${matchedProd.nameEn} price to LE ${newPrice}`,
          reason: isAr
            ? 'بناءً على أمرك المباشر — ينتظر موافقتك للتنفيذ والمزامنة مع المتجر.'
            : 'Based on your command — awaiting approval to sync to storefront.',
          payload: { productId: matchedProd.id, price: newPrice },
        });
      }
    }
  }

  for (const o of codRisk.slice(0, 2)) {
    actions.push({
      type: 'FLAG_EXTRA_STATUS',
      label: isAr ? `طلب مقدم 25% للطلب ${o.orderNumber}` : `Flag deposit pending for ${o.orderNumber}`,
      reason: isAr
        ? `طلب COD بقيمة ${o.total} ج.م بدون مقدم (LE ${Math.round(Number(o.total) * 0.25)} مقترح).`
        : `COD order worth LE ${o.total} has 0 deposit (suggest LE ${Math.round(Number(o.total) * 0.25)}).`,
      payload: { orderId: o.id, status: 'DEPOSIT_PENDING' },
    });
  }

  for (const r of openRec.slice(0, 2)) {
    actions.push({
      type: 'UPDATE_RECOVERY_STATUS',
      label: isAr ? `تحديث متابعة ${r.orderNumber} إلى Replied` : `Mark recovery ${r.orderNumber} as Replied`,
      reason: isAr ? `مهمة إعادة توصيل مفتوحة للعميل ${r.customerName}.` : `Open delivery recovery for ${r.customerName}.`,
      payload: { taskId: r.id, status: 'REPLIED', note: 'Reviewed by Muse AI Manager' },
    });
  }

  for (const o of readyToShip.slice(0, 2)) {
    actions.push({
      type: 'DISPATCH_ENJAD',
      label: isAr ? `تجهيز شحن QP للطلب ${o.orderNumber}` : `Queue QP shipment for ${o.orderNumber}`,
      reason: isAr ? 'الطلب مكتمل الإنتاج وجاهز للشحن.' : 'Production complete and ready to ship.',
      payload: { orderId: o.id },
    });
  }

  const lines = isAr
    ? [
        `ملخص مدير العمليات (وضع المعاينة المحلية — اربط META_MODEL_API_KEY لتفعيل ذكاء Muse AI المباشر):`,
        `• إجمالي الطلبات المعروضة: ${orders.length} (إيرادات متوقعة: ${totalRev.toLocaleString('en-US')} ج.م)`,
        `• عناوين غير موثّقة تحتاج مراجعة قبل الإنتاج: ${unverified.length}`,
        `• طلبات COD بدون مقدم 25%: ${codRisk.length}`,
        `• طلبات جاهزة للتغليف/الشحن: ${readyToShip.length}`,
        `• مهام استرداد توصيل مفتوحة: ${openRec.length}`,
        `• منتجات منخفضة المخزون (≤6): ${lowStock.length} | نافدة: ${outOfStock.length}`,
        actions.length
          ? `اقترحت لك ${actions.length} إجراء جاهز للاعتماد بالأسفل — اضغط "اعتماد وتنفيذ" لأي إجراء تريده.`
          : `الوضع مستقر حالياً ولا توجد إجراءات معلّقة.`,
      ]
    : [
        `Operations Manager Briefing (local preview — add META_MODEL_API_KEY for live Muse AI reasoning):`,
        `• Active orders: ${orders.length} (projected value: LE ${totalRev.toLocaleString('en-US')})`,
        `• Unverified addresses blocking production: ${unverified.length}`,
        `• COD orders without 25% deposit: ${codRisk.length}`,
        `• Orders ready to pack/ship: ${readyToShip.length}`,
        `• Open delivery recovery tasks: ${openRec.length}`,
        `• Low stock products (≤6): ${lowStock.length} | Sold out: ${outOfStock.length}`,
        actions.length
          ? `Prepared ${actions.length} proposed actions below — click "Approve & Execute" on any action to apply.`
          : `All clear — no pending escalations.`,
      ];

  return {
    configured: false,
    mode: 'LOCAL_PREVIEW',
    model: 'local-manager-rules',
    reply: lines.join('\n'),
    proposedActions: actions,
  };
}

function sanitizeProposedActions(rawActions) {
  if (!Array.isArray(rawActions)) return [];
  const allowedTypes = new Set([
    'UPDATE_ORDER_STAGE',
    'FLAG_EXTRA_STATUS',
    'UPDATE_PRODUCT_PRICE',
    'UPDATE_PRODUCT_STOCK',
    'UPDATE_RECOVERY_STATUS',
    'DISPATCH_ENJAD',
  ]);
  return rawActions
    .slice(0, 8)
    .filter((a) => a && typeof a === 'object' && allowedTypes.has(String(a.type)) && typeof a.label === 'string' && a.payload && typeof a.payload === 'object')
    .map((a) => ({
      type: String(a.type),
      label: String(a.label).slice(0, 140),
      reason: String(a.reason || '').slice(0, 240),
      payload: a.payload,
    }));
}

// Smart cache headers + in-memory Brotli/Gzip pre-compression for text assets
const TEXT_MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};
const compressedAssetCache = new Map();

function safeResolveUnder(baseDir, reqPath) {
  const rel = decodeURIComponent(reqPath).replace(/^\/+/, '');
  const full = path.resolve(baseDir, rel);
  if (!full.startsWith(baseDir + path.sep) && full !== baseDir) return null;
  return full;
}

function getCachedTextAsset(filePath, ext) {
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return null;
  const cached = compressedAssetCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs) return cached;

  const raw = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16);
  const entry = {
    mtimeMs: stat.mtimeMs,
    etag: `"${hash}"`,
    contentType: TEXT_MIME_MAP[ext],
    raw,
    br: raw.length >= 256 ? zlib.brotliCompressSync(raw, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 },
    }) : null,
    gz: raw.length >= 256 ? zlib.gzipSync(raw, { level: 9 }) : null,
  };
  compressedAssetCache.set(filePath, entry);
  return entry;
}

function sendCompressedEntry(req, res, entry, cacheControl) {
  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', entry.etag);
  res.setHeader('Vary', 'Accept-Encoding');

  if (req.headers['if-none-match'] === entry.etag) {
    return res.status(304).end();
  }

  const ae = String(req.headers['accept-encoding'] || '');
  if (entry.br && /\bbr\b/i.test(ae)) {
    res.setHeader('Content-Encoding', 'br');
    res.setHeader('Content-Length', entry.br.length);
    return res.send(entry.br);
  }
  if (entry.gz && /\bgzip\b/i.test(ae)) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', entry.gz.length);
    return res.send(entry.gz);
  }
  res.setHeader('Content-Length', entry.raw.length);
  return res.send(entry.raw);
}

function getCacheHeaderForPath(urlPath, hasVersionQuery) {
  if (urlPath.startsWith('/assets/') || urlPath.startsWith('/crtv/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (hasVersionQuery && (urlPath.endsWith('.css') || urlPath.endsWith('.js') || urlPath.endsWith('.mjs'))) {
    return 'public, max-age=31536000, immutable';
  }
  if (urlPath === '/products.js' || urlPath === '/index.html' || urlPath === '/' || urlPath === '/crtv/' || urlPath === '/crtv/index.html') {
    return 'public, max-age=0, must-revalidate';
  }
  if (urlPath.endsWith('.css') || urlPath.endsWith('.js') || urlPath.endsWith('.mjs')) {
    return 'public, max-age=3600, stale-while-revalidate=86400';
  }
  return 'public, max-age=3600';
}

function sendJsonCompressed(req, res, payload, cacheControl) {
  const raw = Buffer.from(JSON.stringify(payload));
  const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 14);
  const etag = `"${hash}"`;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (cacheControl) res.setHeader('Cache-Control', cacheControl);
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

// Serve compressed storefront & admin text assets straight from memory
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const urlPath = req.path;
  if (urlPath.startsWith('/api/')) return next();

  const hasVersion = Boolean(req.query && req.query.v);
  const cc = getCacheHeaderForPath(urlPath, hasVersion);
  res.setHeader('Cache-Control', cc);

  let targetFile = null;
  let ext = path.extname(urlPath).toLowerCase();

  try {
    if (urlPath === '/' || urlPath === '/index.html') {
      targetFile = path.join(STORE_DIR, 'index.html');
      ext = '.html';
    } else if (urlPath === '/crtv/' || urlPath === '/crtv/index.html') {
      targetFile = path.join(ADMIN_DIR, 'index.html');
      ext = '.html';
    } else if (TEXT_MIME_MAP[ext]) {
      if (urlPath.startsWith('/crtv/')) {
        targetFile = safeResolveUnder(ADMIN_DIR, urlPath.slice('/crtv/'.length));
      } else if (!urlPath.startsWith('/yuzu') && !urlPath.startsWith('/assets/aistudio')) {
        targetFile = safeResolveUnder(STORE_DIR, urlPath);
      }
    }

    if (targetFile && fs.existsSync(targetFile)) {
      const entry = getCachedTextAsset(targetFile, ext);
      if (entry) {
        if (req.method === 'HEAD') {
          res.setHeader('Content-Type', entry.contentType);
          res.setHeader('ETag', entry.etag);
          res.setHeader('Vary', 'Accept-Encoding');
          return res.status(200).end();
        }
        return sendCompressedEntry(req, res, entry, cc);
      }
    }
  } catch {
    // Fall through cleanly to express.static
  }
  return next();
});

// ---- Muse AI Operations Manager Server Proxy ----
app.get('/api/muse/status', (req, res) => {
  const cfg = getMuseConfig();
  return res.json({
    configured: cfg.configured,
    model: cfg.configured ? cfg.model : 'local-manager-rules',
    envVars: ['META_MODEL_API_KEY', 'MUSE_AI_BASE_URL', 'MUSE_AI_MODEL'],
    baseUrlValid: Boolean(cfg.baseUrl),
  });
});

app.post('/api/muse/chat', verifySameOrigin, async (req, res) => {
  const { messages, snapshot, lang } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  const safeMessages = messages
    .slice(-16)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  if (!safeMessages.length) {
    return res.status(400).json({ error: 'No valid messages supplied.' });
  }

  const lastUserMsg = [...safeMessages].reverse().find((m) => m.role === 'user')?.content || '';
  const cfg = getMuseConfig();

  if (!cfg.configured || !cfg.baseUrl) {
    return res.json(buildBriefingReply(snapshot, lastUserMsg, lang));
  }

  const systemPrompt = [
    `You are Muse AI, the Operations Manager inside CREATIVE® OMS (@creativestore_eg, Egyptian streetwear store).`,
    `Respond in ${lang === 'en' ? 'English' : 'Egyptian Arabic (clear & professional)'}.`,
    `You manage orders (12-stage pipeline), address checks, production, QP shipping, delivery recovery, and product prices/stock.`,
    `Always respond strictly as valid JSON with this exact schema:`,
    `{ "reply": "string summary/answer", "proposedActions": [ { "type": "UPDATE_ORDER_STAGE" | "FLAG_EXTRA_STATUS" | "UPDATE_PRODUCT_PRICE" | "UPDATE_PRODUCT_STOCK" | "UPDATE_RECOVERY_STATUS" | "DISPATCH_ENJAD", "label": "short action label", "reason": "brief reason", "payload": { ... } } ] }`,
    `Payload shapes:`,
    `- UPDATE_ORDER_STAGE: { "orderId": "...", "nextStage": "04_CONFIRMED" }`,
    `- FLAG_EXTRA_STATUS: { "orderId": "...", "status": "DEPOSIT_PENDING" | "DEPOSIT_PAID" | "NEEDS_REVIEW" }`,
    `- UPDATE_PRODUCT_PRICE: { "productId": "...", "price": 850 }`,
    `- UPDATE_PRODUCT_STOCK: { "productId": "...", "size": "M" | "L" | "XL" | "XXL" | "S", "qty": 10 }`,
    `- UPDATE_RECOVERY_STATUS: { "taskId": "...", "status": "OPEN" | "REPLIED" | "RESCHEDULED" | "RESOLVED", "note": "..." }`,
    `- DISPATCH_ENJAD: { "orderId": "..." }`,
    `Only reference real IDs from the provided store snapshot. Never execute destructive actions or fabricate order/product IDs. Every action requires human approval.`,
    `Current store snapshot JSON: ${JSON.stringify(snapshot || {}).slice(0, 24000)}`,
  ].join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.3,
        messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return res.status(502).json({
        error: `Muse AI upstream returned HTTP ${upstream.status}. Check META_MODEL_API_KEY and MUSE_AI_MODEL.`,
      });
    }

    const data = await upstream.json();
    const rawContent = String(data?.choices?.[0]?.message?.content || '').trim();
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    let parsed = null;
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        parsed = null;
      }
    }

    return res.json({
      configured: true,
      mode: 'LIVE_MUSE_AI',
      model: cfg.model,
      reply: parsed?.reply ? String(parsed.reply) : rawContent || 'No response text returned.',
      proposedActions: sanitizeProposedActions(parsed?.proposedActions),
    });
  } catch (err) {
    const isAbort = err && err.name === 'AbortError';
    return res.status(504).json({
      error: isAbort ? 'Muse AI request timed out.' : 'Unable to reach Muse AI endpoint.',
    });
  } finally {
    clearTimeout(timeout);
  }
});

// Serve public Firebase web config (no private secrets) for zero-build storefront SDK
app.get('/firebase-applet-config.json', (req, res) => {
  const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.sendFile(cfgPath);
  }
  return res.status(404).json({ error: 'Firebase config not found.' });
});

// ---- Live @creativestore_eg Instagram Feed Proxy (15-min cache, SSRF-safe) ----
const IG_USERNAME = 'creativestore_eg';
const IG_PROFILE_URL = `https://www.instagram.com/${IG_USERNAME}/`;
const IG_CACHE_TTL_MS = 15 * 60 * 1000;
const IG_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

let igCache = { fetchedAt: 0, posts: [], imageByCode: new Map(), followers: null };
const igImgBufferCache = new Map(); // sc -> { buf, contentType, etag, fetchedAt }
const IG_IMG_CACHE_MAX = 24;

function isAllowedIgImageHost(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    return h.endsWith('.cdninstagram.com') || h.endsWith('.fbcdn.net') || h === 'cdninstagram.com';
  } catch {
    return false;
  }
}

async function fetchAndCacheIgImage(sc, targetUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const upstream = await fetch(targetUrl, {
      headers: { 'User-Agent': IG_UA },
      signal: controller.signal,
    });
    if (!upstream.ok) return null;
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) return null;
    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.length > 1024 * 1024 * 2) return null; // skip >2MB outlier
    const etag = `"ig-${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12)}"`;
    const entry = { buf, contentType, etag, fetchedAt: Date.now() };
    if (igImgBufferCache.size >= IG_IMG_CACHE_MAX) {
      const oldestKey = igImgBufferCache.keys().next().value;
      if (oldestKey) igImgBufferCache.delete(oldestKey);
    }
    igImgBufferCache.set(sc, entry);
    return entry;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLiveInstagramFeed() {
  const now = Date.now();
  if (igCache.posts.length > 0 && now - igCache.fetchedAt < IG_CACHE_TTL_MS) {
    return igCache;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://www.instagram.com/${IG_USERNAME}/embed/`, {
      headers: {
        'User-Agent': IG_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const m = html.match(/"contextJSON":("(?:\\.|[^"\\])*")/);
    if (!m) throw new Error('No embed contextJSON found');
    const ctx = JSON.parse(JSON.parse(m[1]));
    const rawMedia = ctx?.context?.graphql_media || [];
    const posts = [];
    const imageByCode = new Map();

    for (const item of rawMedia.slice(0, 6)) {
      const node = item?.shortcode_media || item;
      const sc = String(node?.shortcode || '').trim();
      const disp = String(node?.display_url || '').trim();
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(sc) || !isAllowedIgImageHost(disp)) continue;
      const isVideo = Boolean(node?.is_video);
      const caption = String(node?.edge_media_to_caption?.edges?.[0]?.node?.text || '').trim().slice(0, 140);
      imageByCode.set(sc, disp);
      posts.push({
        shortcode: sc,
        url: isVideo ? `https://www.instagram.com/reel/${sc}/` : `https://www.instagram.com/p/${sc}/`,
        isVideo,
        caption,
        image: `/api/instagram/img?sc=${encodeURIComponent(sc)}`,
      });
    }

    if (!posts.length) throw new Error('No posts extracted from embed');
    const followers = Number(ctx?.context?.profile_follower_count) || igCache.followers;
    igCache = { fetchedAt: now, posts, imageByCode, followers };

    // Pre-warm image buffers asynchronously so visitors get ~1ms local responses
    setImmediate(() => {
      for (const [sc, url] of imageByCode.entries()) {
        const hit = igImgBufferCache.get(sc);
        if (!hit || Date.now() - hit.fetchedAt >= IG_CACHE_TTL_MS) {
          fetchAndCacheIgImage(sc, url).catch(() => {});
        }
      }
    });

    return igCache;
  } catch (err) {
    if (igCache.posts.length > 0) return igCache;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

app.get('/api/instagram', async (req, res) => {
  try {
    const data = await fetchLiveInstagramFeed();
    return sendJsonCompressed(
      req,
      res,
      {
        username: IG_USERNAME,
        profileUrl: IG_PROFILE_URL,
        followers: data.followers,
        updatedAt: new Date(data.fetchedAt).toISOString(),
        posts: data.posts,
      },
      'public, max-age=300, stale-while-revalidate=900'
    );
  } catch {
    return res.status(503).json({
      error: 'Instagram feed temporarily unavailable',
      username: IG_USERNAME,
      profileUrl: IG_PROFILE_URL,
      posts: [],
    });
  }
});

app.get('/api/instagram/img', async (req, res) => {
  const sc = String(req.query.sc || '').trim();
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(sc)) {
    return res.status(400).send('Invalid shortcode');
  }
  try {
    const now = Date.now();
    let entry = igImgBufferCache.get(sc);
    if (!entry || now - entry.fetchedAt >= IG_CACHE_TTL_MS) {
      if (!igCache.imageByCode.has(sc)) {
        await fetchLiveInstagramFeed();
      }
      const targetUrl = igCache.imageByCode.get(sc);
      if (!targetUrl || !isAllowedIgImageHost(targetUrl)) {
        return res.status(404).send('Image not found');
      }
      entry = await fetchAndCacheIgImage(sc, targetUrl);
      if (!entry) return res.status(502).send('Upstream image failed');
    }
    res.setHeader('Content-Type', entry.contentType);
    res.setHeader('Cache-Control', 'public, max-age=1800, stale-while-revalidate=3600');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    res.setHeader('ETag', entry.etag);
    if (req.headers['if-none-match'] === entry.etag) return res.status(304).end();
    res.setHeader('Content-Length', entry.buf.length);
    return res.send(entry.buf);
  } catch {
    return res.status(502).send('Failed to fetch Instagram image');
  }
});

// ---- Meta WhatsApp Cloud API & Webhook ----
const waLog = [];
function pushWaLog(entry) {
  waLog.unshift({ ...entry, ts: new Date().toISOString() });
  if (waLog.length > 150) waLog.length = 150;
}

function normalizeWaRecipient(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('20')) return d;
  if (d.startsWith('0')) return `2${d}`;
  if (d.startsWith('1') && d.length === 10) return `20${d}`;
  return d;
}

app.get('/api/whatsapp/status', (req, res) => {
  const configured = Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
  return res.json({
    configured,
    hasVerifyToken: Boolean(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN),
    webhookPath: '/api/webhooks/whatsapp',
    recentCount: waLog.length,
  });
});

app.get('/api/whatsapp/messages', (req, res) => {
  return res.json({ ok: true, messages: waLog.slice(0, 50) });
});

app.get('/api/webhooks/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const expected = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '';
  if (mode === 'subscribe' && expected && token === expected) {
    return res.status(200).send(String(challenge || ''));
  }
  return res.status(403).send('Forbidden');
});

app.post('/api/webhooks/whatsapp', (req, res) => {
  try {
    const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const ch of changes) {
        const val = ch?.value || {};
        const msgs = Array.isArray(val.messages) ? val.messages : [];
        for (const m of msgs) {
          pushWaLog({
            direction: 'inbound',
            from: m.from || '',
            type: m.type || 'text',
            text: m.text?.body || '',
            messageId: m.id || '',
          });
        }
        const statuses = Array.isArray(val.statuses) ? val.statuses : [];
        for (const s of statuses) {
          pushWaLog({
            direction: 'status',
            to: s.recipient_id || '',
            status: s.status || '',
            messageId: s.id || '',
          });
        }
      }
    }
  } catch { /* ignore malformed webhook payload */ }
  return res.status(200).json({ ok: true });
});

app.post('/api/whatsapp/send', verifySameOrigin, async (req, res) => {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    return res.status(503).json({
      ok: false,
      needsCredentials: true,
      error: 'بيانات Meta WhatsApp Cloud API غير مضبوطة على السيرفر بعد.',
    });
  }

  const to = normalizeWaRecipient(req.body?.to);
  const message = String(req.body?.message || '').trim();
  const orderNumber = String(req.body?.orderNumber || '').trim();
  if (!to || !message) {
    return res.status(400).json({ ok: false, error: 'رقم العميل ونص الرسالة مطلوبان.' });
  }

  try {
    const resp = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: message },
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const errMsg = data?.error?.message || `Meta API error (${resp.status})`;
      pushWaLog({ direction: 'outbound_failed', to, orderNumber, error: errMsg });
      return res.status(resp.status).json({ ok: false, error: errMsg });
    }
    const messageId = data?.messages?.[0]?.id || '';
    pushWaLog({ direction: 'outbound', to, orderNumber, text: message, messageId });
    return res.json({ ok: true, messageId, to });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Network error calling Meta Graph API';
    return res.status(502).json({ ok: false, error: errMsg });
  }
});

// ---- QP Shipping API & Webhook ----
const qpLog = [];
app.get('/api/qp/status', (req, res) => {
  const configured = Boolean(process.env.QP_API_BASE_URL && process.env.QP_API_KEY);
  return res.json({
    configured,
    hasMerchantId: Boolean(process.env.QP_MERCHANT_ID),
    hasWebhookSecret: Boolean(process.env.QP_WEBHOOK_SECRET),
    webhookPath: '/api/webhooks/qp/status',
    recentCount: qpLog.length,
  });
});

app.post('/api/qp/ship', verifySameOrigin, async (req, res) => {
  const baseUrl = String(process.env.QP_API_BASE_URL || '').replace(/\/+$/, '');
  const apiKey = process.env.QP_API_KEY || '';
  const merchantId = process.env.QP_MERCHANT_ID || '';
  if (!baseUrl || !apiKey) {
    return res.status(503).json({
      ok: false,
      needsCredentials: true,
      error: 'بيانات QP Shipping API غير مضبوطة على السيرفر بعد.',
    });
  }

  const body = req.body || {};
  const payload = {
    orderNumber: String(body.orderNumber || ''),
    customerName: String(body.customerName || ''),
    phone: String(body.phone || ''),
    governorate: String(body.governorate || ''),
    address: String(body.address || ''),
    codAmount: Number(body.codAmount || 0),
    total: Number(body.total || 0),
    notes: String(body.notes || ''),
    items: Array.isArray(body.items) ? body.items : [],
    ...(merchantId ? { merchantId } : {}),
  };

  try {
    const endpoint = /shipments|orders/i.test(baseUrl) ? baseUrl : `${baseUrl}/shipments`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'X-API-Key': apiKey,
        ...(merchantId ? { 'X-Merchant-Id': merchantId } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const errMsg = data?.message || data?.error || `QP API error (${resp.status})`;
      qpLog.unshift({ direction: 'outbound_failed', orderNumber: payload.orderNumber, error: errMsg, ts: new Date().toISOString() });
      return res.status(resp.status).json({ ok: false, error: errMsg });
    }
    const trackingCode = String(
      data?.trackingCode || data?.tracking_number || data?.awb || data?.serial || data?.data?.tracking_number || data?.data?.awb || data?.data?.serial || ''
    ).trim();
    if (!trackingCode) {
      qpLog.unshift({ direction: 'outbound_failed', orderNumber: payload.orderNumber, error: 'QP API did not return a tracking number', ts: new Date().toISOString() });
      return res.status(502).json({ ok: false, error: 'شركة الشحن لم تُرجع رقم تتبع (AWB) حقيقي.' });
    }
    const trackingUrl = String(
      data?.trackingUrl || data?.tracking_url || data?.data?.tracking_url || data?.data?.trackingUrl || ''
    ).trim();
    qpLog.unshift({ direction: 'outbound', orderNumber: payload.orderNumber, trackingCode, trackingUrl, ts: new Date().toISOString() });
    if (qpLog.length > 100) qpLog.length = 100;
    return res.json({ ok: true, trackingCode, trackingUrl, courier: 'QP', raw: data });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Network error calling QP API';
    return res.status(502).json({ ok: false, error: errMsg });
  }
});

app.post('/api/webhooks/qp/status', (req, res) => {
  const secret = process.env.QP_WEBHOOK_SECRET || '';
  if (secret) {
    const hdr = req.headers['x-qp-secret'] || req.headers['x-webhook-secret'] || '';
    if (hdr !== secret) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  qpLog.unshift({ direction: 'webhook', payload: req.body || {}, ts: new Date().toISOString() });
  if (qpLog.length > 100) qpLog.length = 100;
  return res.status(200).json({ ok: true });
});

// ---- Gmail New Order Email Notification ----
const sentOrderEmails = new Set();
app.get('/api/orders/notify-email/status', (req, res) => {
  const user = process.env.GMAIL_USER || process.env.SMTP_USER || '';
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '';
  const to = process.env.ORDER_NOTIFY_EMAIL || user || 'ana.turky666@gmail.com';
  return res.json({ configured: Boolean(user && pass), to });
});

app.post('/api/orders/notify-email', verifySameOrigin, async (req, res) => {
  const gmailUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  const toEmail = (process.env.ORDER_NOTIFY_EMAIL || gmailUser || 'ana.turky666@gmail.com').trim();
  if (!gmailUser || !gmailPass) {
    return res.status(503).json({ ok: false, needsCredentials: true, error: 'Gmail credentials not configured' });
  }

  const b = req.body || {};
  const orderNumber = String(b.orderNumber || '').trim();
  if (!orderNumber) return res.status(400).json({ ok: false, error: 'Missing orderNumber' });
  if (sentOrderEmails.has(orderNumber)) return res.json({ ok: true, deduplicated: true });

  const customerName = String(b.customerName || 'Customer').slice(0, 120);
  const phone = String(b.phone || '').slice(0, 40);
  const governorate = String(b.governorate || '').slice(0, 80);
  const address = String(b.address || '').slice(0, 300);
  const total = Number(b.total || 0);
  const codAmount = Number(b.codAmount ?? total);
  const paymentMethod = String(b.paymentMethod || 'COD').toUpperCase();
  const notes = String(b.notes || '').slice(0, 300);
  const items = Array.isArray(b.items) ? b.items : [];
  const itemsLines = items.map((it) => `• ${it.name || 'Item'} (${it.size || 'L'}) × ${it.qty || 1} — LE ${it.price || 0}`).join('\n');
  const itemsHtml = items
    .map((it) => `<li><strong>${String(it.name || 'Item')}</strong> — ${String(it.size || 'L')} × ${Number(it.qty || 1)} (LE ${Number(it.price || 0)})</li>`)
    .join('');

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: gmailPass },
    });

    await transporter.sendMail({
      from: `"CREATIVE® Orders" <${gmailUser}>`,
      to: toEmail,
      subject: `🛍️ طلب جديد ${orderNumber} — ${customerName} (LE ${total})`,
      text: [
        `طلب جديد على متجر CREATIVE®`,
        `رقم الطلب: ${orderNumber}`,
        `العميل: ${customerName}`,
        `الموبايل: ${phone}`,
        `المحافظة: ${governorate}`,
        `العنوان: ${address}`,
        `الدفع: ${paymentMethod} | الإجمالي: LE ${total} | التحصيل COD: LE ${codAmount}`,
        notes ? `ملاحظات: ${notes}` : '',
        `القطع:\n${itemsLines}`,
      ].filter(Boolean).join('\n'),
      html: `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;padding:20px;background:#ffffff;color:#0b0d10">
          <h2 style="margin:0 0 8px">🛍️ طلب جديد ${orderNumber}</h2>
          <p style="margin:0 0 14px;color:#52525b;font-size:13px">CREATIVE® Storefront Order Alert</p>
          <table style="width:100%;font-size:13px;border-collapse:collapse">
            <tr><td style="padding:4px 0;color:#71717a">العميل:</td><td><strong>${customerName}</strong></td></tr>
            <tr><td style="padding:4px 0;color:#71717a">الموبايل:</td><td><strong>${phone}</strong></td></tr>
            <tr><td style="padding:4px 0;color:#71717a">المحافظة:</td><td>${governorate}</td></tr>
            <tr><td style="padding:4px 0;color:#71717a">العنوان:</td><td>${address}</td></tr>
            <tr><td style="padding:4px 0;color:#71717a">الإجمالي:</td><td><strong>LE ${total}</strong> (${paymentMethod} · COD: LE ${codAmount})</td></tr>
          </table>
          ${itemsHtml ? `<h4 style="margin:14px 0 6px;font-size:13px">القطع:</h4><ul style="margin:0;padding-inline-start:18px;font-size:13px">${itemsHtml}</ul>` : ''}
          ${notes ? `<p style="margin:12px 0 0;padding:8px 10px;background:#f4f4f5;border-radius:8px;font-size:12px">ملاحظات: ${notes}</p>` : ''}
        </div>
      `,
    });

    sentOrderEmails.add(orderNumber);
    if (sentOrderEmails.size > 500) {
      const first = sentOrderEmails.values().next().value;
      if (first) sentOrderEmails.delete(first);
    }
    return res.json({ ok: true, to: toEmail });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Failed to send Gmail notification';
    return res.status(502).json({ ok: false, error: errMsg });
  }
});

// ---- CREATIVE OS Admin Username/Password Login ----
app.post('/api/os/login', verifySameOrigin, (req, res) => {
  const expectedUser = (process.env.ADMIN_USERNAME || 'creative').trim().toLowerCase();
  const expectedPass = process.env.ADMIN_PASSWORD || 'creative2026';
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!username || !password || username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
  }
  return res.json({
    ok: true,
    user: {
      uid: 'staff-owner',
      email: 'owner@creative-eg.com',
      displayName: 'CREATIVE® Owner',
      role: 'OWNER',
      active: true,
    },
  });
});

// ---- CREATIVE OS Analytics API (free-tier lightweight engine) ----
app.use('/api/os', createCreativeOsRouter({ dataDir: path.join(__dirname, '.data'), express }));

// Unknown API routes return JSON 404 (never HTML fallback)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Redirect exact /crtv -> /crtv/ so Vite base '/crtv/' assets resolve consistently
app.use((req, res, next) => {
  const [pathname, query] = req.originalUrl.split('?');
  if (pathname === '/crtv') {
    return res.redirect(301, `/crtv/${query ? `?${query}` : ''}`);
  }
  next();
});

// Block legacy /admin path so static STORE_DIR never exposes ADMIN_DIR
app.use('/admin', (req, res) => {
  return res.status(404).send('Not found');
});

const AISTUDIO_ASSETS_DIR = path.join(__dirname, 'public', 'assets', 'aistudio');
const YUZU_DIR = path.join(__dirname, 'yuzu-store');

// Serve uploaded media assets (MP4 campaign videos with HTTP Range support)
app.use('/assets/aistudio', express.static(AISTUDIO_ASSETS_DIR));

// Serve preserved YUZU industrial storefront at /yuzu/
app.use('/yuzu', express.static(YUZU_DIR, { index: 'index.html' }));

// Serve CREATIVE OMS Admin SPA at /crtv/
app.use('/crtv', express.static(ADMIN_DIR, { index: 'index.html' }));
app.use('/crtv', (req, res) => {
  const adminIndex = path.join(ADMIN_DIR, 'index.html');
  if (fs.existsSync(adminIndex)) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.sendFile(adminIndex);
  }
  return res.status(503).send('CREATIVE OMS build not found. Run `npm run build` first.');
});

// Serve CREATIVE® Light Glass Clothing Storefront at /
app.use(express.static(STORE_DIR, { index: 'index.html' }));

// SPA fallback for storefront routes (do not hijack missing static files with extensions)
app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.sendFile(path.join(STORE_DIR, 'index.html'));
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  const cfg = getMuseConfig();
  // Pre-warm core storefront text assets (Brotli + Gzip) in memory at boot
  const warmFiles = [
    ['index.html', '.html'],
    ['styles.css', '.css'],
    ['products.js', '.js'],
    ['orders-api.js', '.js'],
    ['app.js', '.js'],
  ];
  for (const [f, ext] of warmFiles) {
    try { getCachedTextAsset(path.join(STORE_DIR, f), ext); } catch {}
  }
  console.log(`CREATIVE® server running at http://${HOST}:${PORT}`);
  console.log(`- Storefront (Light Glass): http://${HOST}:${PORT}/`);
  console.log(`- Admin OMS:                http://${HOST}:${PORT}/crtv/`);
  console.log(`- YUZU Platform:            http://${HOST}:${PORT}/yuzu/`);
  console.log(`- Muse AI Manager:          ${cfg.configured ? `LIVE (${cfg.model})` : 'LOCAL_PREVIEW (set META_MODEL_API_KEY)'}`);
});
