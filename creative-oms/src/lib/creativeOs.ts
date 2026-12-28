import { CatalogProduct, Order } from '../types/oms';

export type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | 'custom';

export interface DateRange {
  preset: DatePreset;
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

export interface OsSettings {
  abandonmentMinutes: number;
  rawEventsRetentionDays: number;
  sessionsRetentionDays: number;
  partnerHideFinancials: boolean;
  highValueOrderThreshold: number;
  lowStockThreshold: number;
}

export interface OsDailyPoint {
  date: string;
  sessions: number;
  productViews: number;
  addToCart: number;
  checkoutStarts: number;
  purchases: number;
  revenue: number | null;
}

export interface OsHourlyPoint {
  hour: string;
  visits: number;
  addToCart: number;
  checkout: number;
  purchases: number;
}

export interface OsSourceRow {
  source: string;
  sessions: number;
  events: number;
  productViews: number;
  addToCartSessions: number;
  checkoutSessions: number;
  purchaseSessions: number;
  revenue: number | null;
}

export interface OsDeviceRow {
  device: string;
  sessions: number;
  addToCartSessions: number;
  checkoutSessions: number;
  purchaseSessions: number;
}

export interface OsGeoRow {
  governorate: string;
  sessions: number;
  addToCartSessions: number;
  purchaseSessions: number;
  revenue: number | null;
}

export interface OsProductRow {
  id: string;
  name: string;
  views: number;
  uniqueViewers: number;
  selections: number;
  sizeSelects: number;
  addToCart: number;
  uniqueAddSessions: number;
  checkoutSessions: number;
  purchases: number;
  units: number;
  revenue: number | null;
  oosViews: number;
  failedAdd: number;
  sizes: Record<string, number>;
  sources: Record<string, number>;
}

export interface OsSizeRow {
  size: string;
  views: number;
  selects: number;
  addToCart: number;
  purchases: number;
  oosViews: number;
  failedAdd: number;
  byGov: Record<string, number>;
}

export interface OsActiveSession {
  id: string;
  page: string;
  productId: string;
  productName: string;
  device: string;
  source: string;
  governorate: string;
  durationSec: number;
  stage: string;
  cartCount: number;
  cartValue: number;
  cart: Array<{ productId: string; name: string; size: string; price: number; qty: number }>;
  lastSeen: number;
  isTest: boolean;
}

export interface OsAggregateBlock {
  sessions: number;
  events: Record<string, number>;
  revenue: number | null;
  orders: number;
  funnelSessions: Record<
    | 'visit'
    | 'product_view'
    | 'variant_select'
    | 'size_select'
    | 'add_to_cart'
    | 'cart_view'
    | 'checkout_started'
    | 'purchase_completed',
    number
  >;
  hourly: OsHourlyPoint[];
  dailySeries: OsDailyPoint[];
  sources: OsSourceRow[];
  devices: OsDeviceRow[];
  geos: OsGeoRow[];
  products: OsProductRow[];
  sizes: OsSizeRow[];
}

export interface OsAbandonmentSnapshot {
  abandonmentMinutes: number;
  activeSessionsCount: number;
  activeSessions: OsActiveSession[];
  totalCartsCreated: number;
  activeCartsCount: number;
  abandonedCartsCount: number;
  abandonedCheckoutsCount: number;
  recoveredCartsCount: number;
  abandonedCartValue: number | null;
  abandonedCheckoutValue: number | null;
  avgAbandonedValue: number | null;
  avgTimeBeforeAbandonMin: number;
  cartAbandonmentRate: number;
  topAbandonedProducts: Array<{ name: string; count: number }>;
  topAbandonedSizes: Array<{ size: string; count: number }>;
  bySource: Array<{ source: string; count: number }>;
  byDevice: Array<{ device: string; count: number }>;
  byGovernorate: Array<{ governorate: string; count: number }>;
}

export interface OsAnalyticsResponse {
  range: { from: string; to: string; prevFrom: string; prevTo: string };
  trackingStartedAt: string;
  rawEventCount: number;
  storedSessionCount: number;
  settings: OsSettings;
  financialsHidden: boolean;
  current: OsAggregateBlock;
  previous: OsAggregateBlock;
  abandonment: OsAbandonmentSnapshot;
}

export const DEFAULT_OS_SETTINGS: OsSettings = {
  abandonmentMinutes: 60,
  rawEventsRetentionDays: 14,
  sessionsRetentionDays: 7,
  partnerHideFinancials: false,
  highValueOrderThreshold: 2000,
  lowStockThreshold: 6,
};

export function toDateKey(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function buildPresetRange(preset: DatePreset, customFrom?: string, customTo?: string): DateRange {
  const now = new Date();
  const today = toDateKey(now);
  if (preset === 'yesterday') {
    const y = new Date(now.getTime() - 86400000);
    const k = toDateKey(y);
    return { preset, from: k, to: k };
  }
  if (preset === '7d') {
    const s = new Date(now.getTime() - 6 * 86400000);
    return { preset, from: toDateKey(s), to: today };
  }
  if (preset === '30d') {
    const s = new Date(now.getTime() - 29 * 86400000);
    return { preset, from: toDateKey(s), to: today };
  }
  if (preset === 'custom' && customFrom && customTo) {
    return { preset, from: customFrom <= customTo ? customFrom : customTo, to: customFrom <= customTo ? customTo : customFrom };
  }
  return { preset: 'today', from: today, to: today };
}

export function prevRangeFor(from: string, to: string): { from: string; to: string } {
  const s = new Date(`${from}T00:00:00Z`);
  const e = new Date(`${to}T00:00:00Z`);
  const days = Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
  const pe = new Date(s.getTime() - 86400000);
  const ps = new Date(pe.getTime() - (days - 1) * 86400000);
  return { from: toDateKey(ps), to: toDateKey(pe) };
}

export function pctDelta(curr: number, prev: number): number | null {
  if (!Number.isFinite(curr) || !Number.isFinite(prev)) return null;
  if (prev === 0) return curr === 0 ? 0 : null;
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

export function fmtLE(n: number | null | undefined, hidden = false): string {
  if (hidden || n === null || n === undefined) return '•••';
  return `LE ${Math.round(n).toLocaleString('en-US')}`;
}

export function normalizeSizeKey(raw: string): 'M' | 'L' | 'XL' | 'XXL' | '' {
  const s = String(raw || '').trim().toUpperCase();
  if (s === '2XL' || s === 'XXL') return 'XXL';
  if (s === 'M' || s === 'L' || s === 'XL') return s;
  return '';
}

export function totalProductStock(p: CatalogProduct): number {
  return (p.stock.M || 0) + (p.stock.L || 0) + (p.stock.XL || 0) + (p.stock['2XL'] || 0);
}

/** Read-only estimate written by the existing storefront in the SAME browser only */
export function readSameBrowserPresence(): { today: number; week: number; month: number; activeNow: number } {
  try {
    const dailyRaw = localStorage.getItem('cr_visitors_daily_v1');
    const daily = dailyRaw ? (JSON.parse(dailyRaw) as Record<string, string[] | number>) : {};
    const now = new Date();
    const countDay = (k: string) => {
      const v = daily[k];
      return Array.isArray(v) ? v.length : typeof v === 'number' ? v : 0;
    };
    const keyFor = (offsetDays: number) => {
      const d = new Date(now.getTime() - offsetDays * 86400000);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    let week = 0;
    let month = 0;
    for (let i = 0; i < 30; i++) {
      const c = countDay(keyFor(i));
      if (i < 7) week += c;
      month += c;
    }
    const presRaw = localStorage.getItem('cr_presence_v1');
    const pres = presRaw ? (JSON.parse(presRaw) as Record<string, number>) : {};
    const cutoff = Date.now() - 120000;
    const activeNow = Object.values(pres).filter((ts) => Number(ts) >= cutoff).length;
    return { today: countDay(keyFor(0)), week, month, activeNow };
  } catch {
    return { today: 0, week: 0, month: 0, activeNow: 0 };
  }
}

export function ordersInDateRange(orders: Order[], from: string, to: string): Order[] {
  return orders.filter((o) => {
    const dk = String(o.createdAt || '').slice(0, 10);
    return dk >= from && dk <= to;
  });
}

export function isOrderCompleted(o: Order): boolean {
  return !o.extraStatuses.includes('CANCELLED') && !o.extraStatuses.includes('RETURNED');
}

export async function fetchOsAnalytics(range: DateRange, role: string): Promise<OsAnalyticsResponse | null> {
  try {
    const res = await fetch(`/api/os/analytics?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`, {
      headers: { 'x-os-role': role || 'PARTNER' },
    });
    if (!res.ok) return null;
    return (await res.json()) as OsAnalyticsResponse;
  } catch {
    return null;
  }
}

export async function saveOsSettings(patch: Partial<OsSettings>, role: string): Promise<OsSettings | null> {
  try {
    const res = await fetch('/api/os/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-os-role': role },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.settings as OsSettings;
  } catch {
    return null;
  }
}

export async function postOsEvents(events: Array<Record<string, unknown>>): Promise<{ ok: boolean; accepted: number; ignored: number }> {
  const res = await fetch('/api/os/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events }),
  });
  return res.json();
}

export async function resetOsTestEvents(role: string): Promise<{ ok: boolean; removedSessions?: number; removedEvents?: number }> {
  const res = await fetch('/api/os/test-reset', {
    method: 'POST',
    headers: { 'x-os-role': role },
  });
  return res.json();
}

/**
 * Normalized Product Demand Score (0–100)
 * Visible formula: 0.15*views + 0.25*addToCartSessions + 0.25*checkoutSessions + 0.35*purchases
 * Min-traffic guard: returns null / "low_data" if combined signals < 5 unless it already has orders.
 */
export const DEMAND_SCORE_FORMULA =
  '0.15 × Norm(Unique Views) + 0.25 × Norm(ATC Sessions) + 0.25 × Norm(Checkout) + 0.35 × Norm(Orders)';

export interface EnrichedProductMetric {
  product: CatalogProduct;
  stockTotal: number;
  views: number;
  uniqueViewers: number;
  sizeSelects: number;
  addToCart: number;
  uniqueAddSessions: number;
  checkoutSessions: number;
  orders: number;
  unitsSold: number;
  revenue: number;
  estProfit: number;
  oosViews: number;
  failedAdd: number;
  convRate: number;
  cartToPurchaseRate: number;
  abandonmentRate: number;
  topSize: string;
  topSource: string;
  demandScore: number | null; // null if low traffic guard triggers
  highInterestLowPurchase: boolean;
}

export function buildEnrichedProducts(
  products: CatalogProduct[],
  ordersInRange: Order[],
  osProducts: OsProductRow[],
  defaultUnitCost: number
): EnrichedProductMetric[] {
  const trackMap = new Map<string, OsProductRow>();
  for (const r of osProducts) trackMap.set(r.id.toLowerCase(), r);

  // Aggregate exact order stats per product name / sku
  const ordStats = new Map<string, { orders: number; units: number; revenue: number; sizes: Record<string, number> }>();
  for (const o of ordersInRange) {
    if (!isOrderCompleted(o)) continue;
    for (const it of o.items) {
      const kSku = String(it.sku || '').toLowerCase();
      const kName = String(it.name || '').toLowerCase();
      const matched = products.find(
        (p) => p.sku.toLowerCase() === kSku || p.id.toLowerCase() === kSku || p.nameEn.toLowerCase() === kName
      );
      const key = matched ? matched.id.toLowerCase() : kName || kSku;
      const cur = ordStats.get(key) || { orders: 0, units: 0, revenue: 0, sizes: {} };
      cur.orders += 1;
      cur.units += Number(it.qty || 1);
      cur.revenue += Number(it.unitPrice || 0) * Number(it.qty || 1);
      const sz = normalizeSizeKey(it.size);
      if (sz) cur.sizes[sz] = (cur.sizes[sz] || 0) + Number(it.qty || 1);
      ordStats.set(key, cur);
    }
  }

  const rawRows = products.map((p) => {
    const tr = trackMap.get(p.id.toLowerCase()) || trackMap.get(p.sku.toLowerCase());
    const ord = ordStats.get(p.id.toLowerCase()) || { orders: 0, units: 0, revenue: 0, sizes: {} };
    const orders = Math.max(ord.orders, tr?.purchases || 0);
    const unitsSold = Math.max(ord.units, tr?.units || 0);
    const revenue = Math.max(ord.revenue, Number(tr?.revenue || 0));
    const unitCost = p.cost && p.cost > 0 ? p.cost : defaultUnitCost;
    const estProfit = revenue - unitsSold * unitCost;
    const uniqueViewers = tr?.uniqueViewers || 0;
    const uniqueAddSessions = tr?.uniqueAddSessions || 0;
    const checkoutSessions = tr?.checkoutSessions || 0;
    const convRate = uniqueViewers > 0 ? Number(((orders / uniqueViewers) * 100).toFixed(1)) : 0;
    const cartToPurchaseRate = uniqueAddSessions > 0 ? Number(((orders / uniqueAddSessions) * 100).toFixed(1)) : 0;
    const abandonmentRate =
      uniqueAddSessions > 0 ? Number((Math.max(0, 1 - orders / uniqueAddSessions) * 100).toFixed(1)) : 0;

    const mergedSizes: Record<string, number> = { ...ord.sizes };
    for (const [k, v] of Object.entries(tr?.sizes || {})) mergedSizes[k] = (mergedSizes[k] || 0) + v;
    const topSize = Object.entries(mergedSizes).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    const topSource = Object.entries(tr?.sources || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

    return {
      product: p,
      stockTotal: totalProductStock(p),
      views: tr?.views || 0,
      uniqueViewers,
      sizeSelects: tr?.sizeSelects || 0,
      addToCart: tr?.addToCart || 0,
      uniqueAddSessions,
      checkoutSessions,
      orders,
      unitsSold,
      revenue,
      estProfit,
      oosViews: tr?.oosViews || 0,
      failedAdd: tr?.failedAdd || 0,
      convRate,
      cartToPurchaseRate,
      abandonmentRate,
      topSize,
      topSource,
    };
  });

  const maxV = Math.max(1, ...rawRows.map((r) => r.uniqueViewers));
  const maxA = Math.max(1, ...rawRows.map((r) => r.uniqueAddSessions));
  const maxC = Math.max(1, ...rawRows.map((r) => r.checkoutSessions));
  const maxO = Math.max(1, ...rawRows.map((r) => r.orders));

  return rawRows.map((r) => {
    const signalSum = r.uniqueViewers + r.uniqueAddSessions + r.checkoutSessions + r.orders;
    const demandScore =
      signalSum >= 5 || r.orders >= 2
        ? Math.round(
            (0.15 * (r.uniqueViewers / maxV) +
              0.25 * (r.uniqueAddSessions / maxA) +
              0.25 * (r.checkoutSessions / maxC) +
              0.35 * (r.orders / maxO)) *
              100
          )
        : null;
    const highInterestLowPurchase = (r.uniqueViewers >= 8 || r.uniqueAddSessions >= 3) && r.convRate < 5;
    return { ...r, demandScore, highInterestLowPurchase };
  });
}

export interface SmartInsight {
  id: string;
  severity: 'success' | 'warning' | 'danger' | 'info';
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  metric: string;
  actionAr: string;
  actionEn: string;
}

/** Deterministic rule-based insights (zero AI API, zero invented numbers) */
export function generateSmartInsights(params: {
  osData: OsAnalyticsResponse | null;
  orders: Order[];
  products: CatalogProduct[];
  lowStockThreshold: number;
  enrichedProducts: EnrichedProductMetric[];
}): SmartInsight[] {
  const { osData, orders, products, lowStockThreshold, enrichedProducts } = params;
  const out: SmartInsight[] = [];

  // 1. Out of stock / low stock products
  const oos = products.filter((p) => totalProductStock(p) === 0);
  if (oos.length > 0) {
    out.push({
      id: 'oos-items',
      severity: 'danger',
      titleAr: `${oos.length} منتجات نفد مخزونها بالكامل`,
      titleEn: `${oos.length} products are completely out of stock`,
      detailAr: `${oos.slice(0, 3).map((p) => p.nameEn).join('، ')} — غير متاحة للشراء الآن.`,
      detailEn: `${oos.slice(0, 3).map((p) => p.nameEn).join(', ')} — currently unavailable to purchase.`,
      metric: `${oos.length} OOS`,
      actionAr: 'جدّد المخزون أو أخفِ القطعة مؤقتاً من الكتالوج.',
      actionEn: 'Restock or temporarily hide them from the catalog.',
    });
  }

  const lowStock = products.filter((p) => {
    const t = totalProductStock(p);
    return t > 0 && t <= lowStockThreshold;
  });
  if (lowStock.length > 0) {
    out.push({
      id: 'low-stock',
      severity: 'warning',
      titleAr: `${lowStock.length} منتجات قريبة من النفاد (≤${lowStockThreshold} قطع)`,
      titleEn: `${lowStock.length} products running low (≤${lowStockThreshold} units)`,
      detailAr: `أقرب قطعة للنفاد: ${lowStock[0].nameEn} (${totalProductStock(lowStock[0])} قطع متبقية).`,
      detailEn: `Lowest item: ${lowStock[0].nameEn} (${totalProductStock(lowStock[0])} left).`,
      metric: `${lowStock.length} Low`,
      actionAr: 'راقب المقاسات M/L/XL/XXL لتفادي خسارة طلبات.',
      actionEn: 'Check M/L/XL/XXL sizes before demand stalls.',
    });
  }

  // 2. Cart abandonment alert (only when real sessions exist)
  if (osData && osData.abandonment.totalCartsCreated >= 3 && osData.abandonment.cartAbandonmentRate >= 55) {
    out.push({
      id: 'abandon-high',
      severity: 'warning',
      titleAr: `معدل هجر السلة مرتفع (${osData.abandonment.cartAbandonmentRate}%)`,
      titleEn: `High cart abandonment rate (${osData.abandonment.cartAbandonmentRate}%)`,
      detailAr: `${osData.abandonment.abandonedCartsCount} سلة قبل الـ Checkout و${osData.abandonment.abandonedCheckoutsCount} أثناء الـ Checkout (خلال نافذة ${osData.abandonment.abandonmentMinutes} دقيقة).`,
      detailEn: `${osData.abandonment.abandonedCartsCount} dropped at cart and ${osData.abandonment.abandonedCheckoutsCount} at checkout (${osData.abandonment.abandonmentMinutes}m window).`,
      metric: `${osData.abandonment.cartAbandonmentRate}%`,
      actionAr: 'مؤشر ترابط فقط: راجع وضوح الشحن المجاني أو عروض الـ Bundle.',
      actionEn: 'Correlation only: check shipping clarity or bundle nudge.',
    });
  }

  // 3. High interest, low purchase opportunity
  const opps = enrichedProducts.filter((p) => p.highInterestLowPurchase);
  if (opps.length > 0) {
    const top = opps.sort((a, b) => b.uniqueViewers - a.uniqueViewers)[0];
    out.push({
      id: 'opp-hi-lo',
      severity: 'info',
      titleAr: `فرصة تحسين: ${top.product.nameEn}`,
      titleEn: `Optimization opportunity: ${top.product.nameEn}`,
      detailAr: `${top.uniqueViewers} مشاهد فريد و${top.uniqueAddSessions} جلسة إضافة للسلة، مقابل تحويل ${top.convRate}%.`,
      detailEn: `${top.uniqueViewers} unique viewers & ${top.uniqueAddSessions} ATC sessions, ${top.convRate}% conversion.`,
      metric: `${top.convRate}% CVR`,
      actionAr: 'جرّب مراجعة توفر المقاسات أو صور المنتج والسعر.',
      actionEn: 'Review size availability, photography, or price positioning.',
    });
  }

  // 4. Failed add-to-cart / OOS views
  const oosViewsTotal = enrichedProducts.reduce((s, p) => s + p.oosViews + p.failedAdd, 0);
  if (oosViewsTotal > 0) {
    const topOos = [...enrichedProducts].sort((a, b) => b.oosViews + b.failedAdd - (a.oosViews + a.failedAdd))[0];
    out.push({
      id: 'oos-demand',
      severity: 'danger',
      titleAr: `طلب مفقود بسبب نفاد المقاس (${oosViewsTotal} محاولة)`,
      titleEn: `Potential lost demand on unavailable sizes (${oosViewsTotal} attempts)`,
      detailAr: `الأكثر تأثراً: ${topOos.product.nameEn} (${topOos.oosViews} مشاهدة نافدة / ${topOos.failedAdd} إضافة فاشلة).`,
      detailEn: `Most impacted: ${topOos.product.nameEn} (${topOos.oosViews} OOS views / ${topOos.failedAdd} failed adds).`,
      metric: `${oosViewsTotal} Hits`,
      actionAr: 'أعطِ أولوية لتصنيع/إعادة توفير المقاسات المطلوبة.',
      actionEn: 'Prioritize restocking the most requested missing sizes.',
    });
  }

  // 5. Real order refusal/return pattern
  const totalOrders = orders.length;
  if (totalOrders >= 3) {
    const returned = orders.filter((o) => o.extraStatuses.includes('RETURNED') || o.extraStatuses.includes('CANCELLED')).length;
    const rate = Number(((returned / totalOrders) * 100).toFixed(1));
    if (rate >= 15) {
      out.push({
        id: 'returns-rate',
        severity: 'warning',
        titleAr: `نسبة الإلغاء والمرتجعات ${rate}%`,
        titleEn: `Cancellation & return rate at ${rate}%`,
        detailAr: `${returned} من أصل ${totalOrders} طلب تم إلغاؤه أو إرجاعه.`,
        detailEn: `${returned} of ${totalOrders} orders were cancelled or returned.`,
        metric: `${rate}%`,
        actionAr: 'تأكد من مراجعة العنوان والهاتف قبل بدء الإنتاج.',
        actionEn: 'Verify address and phone before starting production.',
      });
    }
    const unverified = orders.filter((o) => !o.addressVerified && isOrderCompleted(o)).length;
    if (unverified > 0) {
      out.push({
        id: 'unverified-addr',
        severity: 'info',
        titleAr: `${unverified} طلبات بدون توثيق عنوان كامل`,
        titleEn: `${unverified} orders awaiting address verification`,
        detailAr: 'مؤكدة من السجل الفعلي للطلبات (Exact order data).',
        detailEn: 'Confirmed directly from live order records.',
        metric: `${unverified} Orders`,
        actionAr: 'راجع قسم الطلبات أو العناوين لتقليل المرتجعات.',
        actionEn: 'Review them in Orders to reduce failed deliveries.',
      });
    }
  }

  // 6. Period growth insight (if previous period has data)
  if (osData && osData.previous.sessions > 0) {
    const d = pctDelta(osData.current.sessions, osData.previous.sessions);
    if (d !== null && Math.abs(d) >= 15) {
      out.push({
        id: 'traffic-delta',
        severity: d > 0 ? 'success' : 'warning',
        titleAr: d > 0 ? `نمو في الزيارات بنسبة +${d}%` : `انخفاض في الزيارات بنسبة ${d}%`,
        titleEn: d > 0 ? `Sessions grew +${d}% vs previous period` : `Sessions declined ${d}% vs previous period`,
        detailAr: `${osData.current.sessions} جلسة مقارنة بـ ${osData.previous.sessions} في الفترة السابقة.`,
        detailEn: `${osData.current.sessions} sessions vs ${osData.previous.sessions} in previous period.`,
        metric: `${d > 0 ? '+' : ''}${d}%`,
        actionAr: d > 0 ? 'حافظ على نفس مصدر الزيارات النشط.' : 'راجع نشاط الحملات والمحتوى اليومي.',
        actionEn: d > 0 ? 'Double down on the top active source.' : 'Audit top acquisition channels and drops.',
      });
    }
  }

  return out;
}

/** Safe labeled simulator for verification (tags every event isTest: true and cleans cleanly via reset) */
export async function simulateTestJourney(products: CatalogProduct[]): Promise<{ ok: boolean; sent: number }> {
  const sampleA = products[0] || { id: 'p-1', nameEn: 'Violet Scream', price: 950 };
  const sampleB = products[1] || { id: 'p-2', nameEn: 'Cyber Tribal Crewneck', price: 950 };
  const now = Date.now();
  const older = now - 90 * 60000; // 90m ago -> triggers abandonment (>60m)
  const rid = Math.floor(1000 + Math.random() * 8999);

  const events: Array<Record<string, unknown>> = [
    // Journey 1: Completed purchase (Instagram / mobile / Cairo) + duplicate purchase attempt (should dedupe!)
    { type: 'session_started', sessionId: `tst-buy-${rid}`, ts: now - 120000, source: 'instagram', device: 'mobile', governorate: 'Cairo', page: '/', isTest: true },
    { type: 'product_viewed', sessionId: `tst-buy-${rid}`, ts: now - 100000, productId: sampleA.id, productName: sampleA.nameEn, price: sampleA.price, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'variant_selected', sessionId: `tst-buy-${rid}`, ts: now - 90000, productId: sampleA.id, productName: sampleA.nameEn, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'size_selected', sessionId: `tst-buy-${rid}`, ts: now - 85000, productId: sampleA.id, productName: sampleA.nameEn, size: 'L', source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'add_to_cart', sessionId: `tst-buy-${rid}`, ts: now - 80000, productId: sampleA.id, productName: sampleA.nameEn, size: 'L', price: sampleA.price, qty: 1, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'cart_viewed', sessionId: `tst-buy-${rid}`, ts: now - 70000, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'checkout_started', sessionId: `tst-buy-${rid}`, ts: now - 60000, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'purchase_completed', sessionId: `tst-buy-${rid}`, ts: now - 40000, orderId: `TEST-ORD-${rid}`, orderTotal: sampleA.price, items: [{ productId: sampleA.id, productName: sampleA.nameEn, size: 'L', price: sampleA.price, qty: 1 }], source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },
    // Duplicate purchase with SAME orderId (must be ignored by dedupe!)
    { type: 'purchase_completed', sessionId: `tst-buy-${rid}`, ts: now - 35000, orderId: `TEST-ORD-${rid}`, orderTotal: sampleA.price, source: 'instagram', device: 'mobile', governorate: 'Cairo', isTest: true },

    // Journey 2: Abandoned Cart (TikTok / mobile / Alexandria / 90m inactive)
    { type: 'session_started', sessionId: `tst-abn-${rid}`, ts: older - 300000, source: 'tiktok', device: 'mobile', governorate: 'Alexandria', page: '/', isTest: true },
    { type: 'product_viewed', sessionId: `tst-abn-${rid}`, ts: older - 200000, productId: sampleB.id, productName: sampleB.nameEn, price: sampleB.price, source: 'tiktok', device: 'mobile', governorate: 'Alexandria', isTest: true },
    { type: 'size_selected', sessionId: `tst-abn-${rid}`, ts: older - 150000, productId: sampleB.id, productName: sampleB.nameEn, size: 'XL', source: 'tiktok', device: 'mobile', governorate: 'Alexandria', isTest: true },
    { type: 'add_to_cart', sessionId: `tst-abn-${rid}`, ts: older - 120000, productId: sampleB.id, productName: sampleB.nameEn, size: 'XL', price: sampleB.price, qty: 1, source: 'tiktok', device: 'mobile', governorate: 'Alexandria', isTest: true },
    { type: 'cart_viewed', sessionId: `tst-abn-${rid}`, ts: older, source: 'tiktok', device: 'mobile', governorate: 'Alexandria', isTest: true },

    // Journey 3: Checkout Abandonment (Facebook / desktop / Giza / 90m inactive)
    { type: 'session_started', sessionId: `tst-chk-${rid}`, ts: older - 240000, source: 'facebook', device: 'desktop', governorate: 'Giza', page: '/', isTest: true },
    { type: 'product_viewed', sessionId: `tst-chk-${rid}`, ts: older - 180000, productId: sampleA.id, productName: sampleA.nameEn, price: sampleA.price, source: 'facebook', device: 'desktop', governorate: 'Giza', isTest: true },
    { type: 'size_selected', sessionId: `tst-chk-${rid}`, ts: older - 140000, productId: sampleA.id, productName: sampleA.nameEn, size: 'M', source: 'facebook', device: 'desktop', governorate: 'Giza', isTest: true },
    { type: 'add_to_cart', sessionId: `tst-chk-${rid}`, ts: older - 100000, productId: sampleA.id, productName: sampleA.nameEn, size: 'M', price: sampleA.price, qty: 1, source: 'facebook', device: 'desktop', governorate: 'Giza', isTest: true },
    { type: 'checkout_started', sessionId: `tst-chk-${rid}`, ts: older, source: 'facebook', device: 'desktop', governorate: 'Giza', isTest: true },

    // Journey 4: Live browsing right now + OOS size attempt
    { type: 'session_started', sessionId: `tst-live-${rid}`, ts: now - 50000, source: 'google', device: 'mobile', governorate: 'Cairo', page: '/product', isTest: true },
    { type: 'product_viewed', sessionId: `tst-live-${rid}`, ts: now - 30000, productId: sampleB.id, productName: sampleB.nameEn, price: sampleB.price, source: 'google', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'product_out_of_stock', sessionId: `tst-live-${rid}`, ts: now - 20000, productId: sampleB.id, productName: sampleB.nameEn, size: 'XXL', source: 'google', device: 'mobile', governorate: 'Cairo', isTest: true },
    { type: 'add_to_cart_failed', sessionId: `tst-live-${rid}`, ts: now - 15000, productId: sampleB.id, productName: sampleB.nameEn, size: 'XXL', source: 'google', device: 'mobile', governorate: 'Cairo', isTest: true },
  ];

  const res = await postOsEvents(events);
  return { ok: Boolean(res.ok), sent: res.accepted || 0 };
}
