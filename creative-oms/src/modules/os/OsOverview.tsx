import React, { useMemo } from 'react';
import { Activity, AlertTriangle, ArrowUpRight, Eye, ShoppingCart, Sparkles, TrendingUp } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { OmsModuleId } from '../../types/oms';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsDualAreaChart, OsKpiCard, OsProgressRow } from '../../components/OsCharts';
import {
  buildEnrichedProducts,
  fmtLE,
  isOrderCompleted,
  ordersInDateRange,
  pctDelta,
  prevRangeFor,
  readSameBrowserPresence,
} from '../../lib/creativeOs';

export const OsOverview: React.FC<{ onNavigate?: (id: OmsModuleId) => void }> = ({ onNavigate }) => {
  const { lang, orders, products, storeConfig, osData, osLoading, refreshOsAnalytics, dateRange, canSeeFinancials } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);

  const localEst = useMemo(() => readSameBrowserPresence(), []);
  const rangeOrders = useMemo(() => ordersInDateRange(orders, dateRange.from, dateRange.to), [orders, dateRange.from, dateRange.to]);
  const prevR = useMemo(() => prevRangeFor(dateRange.from, dateRange.to), [dateRange.from, dateRange.to]);
  const prevOrders = useMemo(() => ordersInDateRange(orders, prevR.from, prevR.to), [orders, prevR.from, prevR.to]);

  const completedOrders = useMemo(() => rangeOrders.filter(isOrderCompleted), [rangeOrders]);
  const prevCompleted = useMemo(() => prevOrders.filter(isOrderCompleted), [prevOrders]);

  const exactRevenue = useMemo(() => completedOrders.reduce((s, o) => s + Number(o.total || 0), 0), [completedOrders]);
  const prevRevenue = useMemo(() => prevCompleted.reduce((s, o) => s + Number(o.total || 0), 0), [prevCompleted]);
  const aov = completedOrders.length ? exactRevenue / completedOrders.length : 0;
  const prevAov = prevCompleted.length ? prevRevenue / prevCompleted.length : 0;

  const trackedSessions = osData?.current?.sessions || 0;
  const prevSessions = osData?.previous?.sessions || 0;
  const activeNow = osData?.abandonment?.activeSessionsCount || 0;
  const hasTrackerData = trackedSessions > 0 || (osData?.rawEventCount || 0) > 0;

  const f = osData?.current?.funnelSessions;
  const uniqueAtc = f?.add_to_cart || 0;
  const uniqueCheckout = f?.checkout_started || 0;
  const uniquePurchase = f?.purchase_completed || 0;
  const productViews = osData?.current?.events?.product_viewed || 0;
  const atcEvents = osData?.current?.events?.add_to_cart || 0;
  const cvr = trackedSessions > 0 ? Number((((uniquePurchase || completedOrders.length) / trackedSessions) * 100).toFixed(1)) : 0;

  const enriched = useMemo(
    () => buildEnrichedProducts(products, completedOrders, osData?.current?.products || [], storeConfig.costPerUnit),
    [products, completedOrders, osData?.current?.products, storeConfig.costPerUnit]
  );

  const bestSelling = [...enriched].sort((a, b) => b.unitsSold - a.unitsSold)[0];
  const mostViewed = [...enriched].sort((a, b) => b.uniqueViewers - a.uniqueViewers)[0];
  const mostAtc = [...enriched].sort((a, b) => b.uniqueAddSessions - a.uniqueAddSessions)[0];
  const topAbandon = osData?.abandonment?.topAbandonedProducts?.[0];
  const topSource = osData?.current?.sources?.[0];

  const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;

  const chartLabels = (osData?.current?.dailySeries || []).map((d) => d.date.slice(5));
  const chartSessions = (osData?.current?.dailySeries || []).map((d) => d.sessions);
  const chartOrders = (osData?.current?.dailySeries || []).map((d) => {
    const dayKey = osData?.current?.dailySeries?.[chartLabels.indexOf(d.date.slice(5))]?.date || d.date;
    const ordCnt = completedOrders.filter((o) => o.createdAt.slice(0, 10) === dayKey).length;
    return Math.max(d.purchases, ordCnt);
  });

  const funnelMini = [
    { key: 'visit', ar: 'زيارة الموقع', en: 'Website Visit', val: f?.visit || 0 },
    { key: 'product_view', ar: 'مشاهدة منتج', en: 'Product View', val: f?.product_view || 0 },
    { key: 'size_select', ar: 'اختيار مقاس', en: 'Size Selected', val: f?.size_select || 0 },
    { key: 'add_to_cart', ar: 'إضافة للسلة', en: 'Add to Cart', val: uniqueAtc },
    { key: 'checkout_started', ar: 'بدء الدفع', en: 'Checkout Started', val: uniqueCheckout },
    { key: 'purchase_completed', ar: 'إتمام الشراء', en: 'Purchase Completed', val: Math.max(uniquePurchase, completedOrders.length) },
  ];
  const funnelMax = Math.max(1, ...funnelMini.map((x) => x.val));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[var(--os-text)]">
            {isAr ? 'نظرة عامة على المتجر' : 'Store Overview'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'فصل واضح بين بيانات الطلبات الفعلية، الزيارات المتتبَّعة، وتقدير نفس المتصفح.'
              : 'Clear separation between exact orders, tracked sessions, and same-browser estimates.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {/* Honest Data Notice */}
      {!hasTrackerData ? (
        <div className="os-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[var(--os-warning)]/25 bg-[var(--os-warning)]/5 px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--os-warning)]" />
            <div>
              <div className="font-semibold text-[var(--os-text)]">
                {isAr
                  ? 'سكربت التتبع متصل بمتجر العملاء — بانتظار أول زيارة مسجلة'
                  : 'Storefront tracker is connected — waiting for first recorded visit'}
              </div>
              <div className="mt-0.5 text-[var(--os-text-secondary)]">
                {isAr
                  ? 'أرقام الطلبات والإيرادات والمخزون دقيقة 100% الآن. بمجرد دخول أي زائر للمتجر أو تتبعه لطلب ستظهر الإحصائيات هنا مباشرة.'
                  : 'Orders, revenue & inventory are 100% exact. Live visitor and tracking metrics will appear here as soon as visitors browse the storefront.'}
              </div>
            </div>
          </div>
          {onNavigate && (
            <button onClick={() => onNavigate('settings')} className="os-btn-ghost rounded-xl px-3 py-1.5 text-[11px] font-semibold">
              {isAr ? 'افتح الإعدادات والاختبار' : 'Open Settings & Test'}
            </button>
          )}
        </div>
      ) : (
        <div className="os-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[var(--os-success)]/25 bg-[var(--os-success)]/5 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[var(--os-success)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--os-success)]" />
            {isAr ? 'مربوط بالموقع مباشرة — يتم تسجيل الزوار، الطلبات، وعمليات التتبع لحظياً' : 'Connected to Storefront Live — visitors, orders & tracking synced in real time'}
          </div>
          {onNavigate && (
            <button onClick={() => onNavigate('live')} className="os-btn-ghost rounded-xl px-3 py-1 text-[11px] font-semibold">
              {isAr ? 'عرض الزوار الآن' : 'View Live Visitors'}
            </button>
          )}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OsKpiCard
          label={isAr ? 'الزوار النشطون الآن' : 'Active Visitors'}
          value={String(activeNow)}
          badge={hasTrackerData ? (isAr ? 'متتبَّع' : 'Tracked') : (isAr ? 'متصل' : 'Connected')}
          accent={activeNow > 0 ? 'success' : 'default'}
          sub={
            localEst.activeNow > 0
              ? isAr
                ? `تقدير نفس المتصفح: ${localEst.activeNow}`
                : `Same-browser est: ${localEst.activeNow}`
              : isAr
                ? 'آخر 5 دقائق · مجهول الهوية'
                : 'Last 5 min · anonymous'
          }
        />
        <OsKpiCard
          label={isAr ? 'الطلبات المكتملة' : 'Completed Orders'}
          value={String(completedOrders.length)}
          badge={isAr ? 'دقيق' : 'Exact'}
          delta={pctDelta(completedOrders.length, prevCompleted.length)}
          spark={chartOrders}
          sparkColor="#22C55E"
          sub={isAr ? `طلبات اليوم: ${todayOrders}` : `Orders today: ${todayOrders}`}
        />
        <OsKpiCard
          label={isAr ? 'إيرادات المبيعات' : 'Sales Revenue'}
          value={fmtLE(exactRevenue, finHidden)}
          badge={finHidden ? (isAr ? 'مخفي للشريك' : 'Hidden') : (isAr ? 'دقيق' : 'Exact')}
          delta={finHidden ? null : pctDelta(exactRevenue, prevRevenue)}
          sub={isAr ? `متوسط الطلب: ${fmtLE(aov, finHidden)}` : `AOV: ${fmtLE(aov, finHidden)}`}
        />
        <OsKpiCard
          label={isAr ? 'معدل التحويل' : 'Conversion Rate'}
          value={trackedSessions > 0 ? `${cvr}%` : '—'}
          badge={trackedSessions > 0 ? (isAr ? 'جلسات فريدة' : 'Unique') : (isAr ? 'غير متاح' : 'N/A')}
          accent={cvr >= 2 ? 'success' : 'default'}
          sub={
            trackedSessions > 0
              ? isAr
                ? `${trackedSessions} جلسة متتبعة`
                : `${trackedSessions} tracked sessions`
              : isAr
                ? `تقدير نفس المتصفح: ${localEst.today} اليوم / ${localEst.week} أسبوع / ${localEst.month} شهر`
                : `Same-browser est: ${localEst.today}d / ${localEst.week}w / ${localEst.month}m`
          }
        />
      </div>

      {/* Behavior & Abandonment Secondary Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <OsKpiCard
          label={isAr ? 'مشاهدات المنتجات' : 'Product Views'}
          value={hasTrackerData ? String(productViews) : '—'}
          sub={isAr ? 'عدد الأحداث (Events)' : 'Raw event count'}
        />
        <OsKpiCard
          label={isAr ? 'إضافات للسلة' : 'Add to Cart'}
          value={hasTrackerData ? String(atcEvents) : '—'}
          sub={hasTrackerData ? (isAr ? `${uniqueAtc} جلسة فريدة` : `${uniqueAtc} unique sessions`) : '—'}
        />
        <OsKpiCard
          label={isAr ? 'وصلوا للـ Checkout' : 'Reached Checkout'}
          value={hasTrackerData ? String(uniqueCheckout) : '—'}
          sub={isAr ? 'جلسات فريدة' : 'Unique sessions'}
        />
        <OsKpiCard
          label={isAr ? 'هجر السلة' : 'Cart Abandonment'}
          value={osData && osData.abandonment.totalCartsCreated > 0 ? `${osData.abandonment.cartAbandonmentRate}%` : '—'}
          accent={(osData?.abandonment?.cartAbandonmentRate || 0) >= 60 ? 'warning' : 'default'}
          sub={
            isAr
              ? `${osData?.abandonment?.abandonedCartsCount || 0} سلة · ${osData?.abandonment?.abandonedCheckoutsCount || 0} Checkout`
              : `${osData?.abandonment?.abandonedCartsCount || 0} cart · ${osData?.abandonment?.abandonedCheckoutsCount || 0} checkout`
          }
        />
        <OsKpiCard
          label={isAr ? 'عمليات تتبع الطلبات' : 'Order Tracking'}
          value={hasTrackerData ? String(osData?.current?.events?.order_tracking || 0) : '—'}
          sub={isAr ? 'استعلامات العملاء عن الطلب' : 'Customer tracking lookups'}
        />
        <OsKpiCard
          label={isAr ? 'متوسط قيمة الطلب' : 'Avg Order Value'}
          value={fmtLE(aov, finHidden)}
          delta={finHidden ? null : pctDelta(aov, prevAov)}
          sub={isAr ? 'من الطلبات المؤكدة' : 'From completed orders'}
        />
      </div>

      {/* Main Chart + Mini Funnel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="os-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--os-text)]">
                {isAr ? 'حركة الزيارات مقابل الطلبات' : 'Sessions vs Orders Trend'}
              </h3>
              <p className="text-[11px] text-[var(--os-text-secondary)]">
                {isAr
                  ? `الفترة: ${dateRange.from} → ${dateRange.to} (${prevSessions > 0 ? `${pctDelta(trackedSessions, prevSessions) ?? 0}% عن السابقة` : 'مقارنة بالفترة السابقة'})`
                  : `Range: ${dateRange.from} → ${dateRange.to}`}
              </p>
            </div>
            <Activity className="h-4 w-4 text-[var(--os-text-muted)]" />
          </div>
          <OsDualAreaChart
            labels={chartLabels.length ? chartLabels : [dateRange.from.slice(5)]}
            primary={chartSessions.length ? chartSessions : [0]}
            secondary={chartOrders.length ? chartOrders : [completedOrders.length]}
            primaryLabel={isAr ? 'جلسات الزوار (Tracked)' : 'Tracked Sessions'}
            secondaryLabel={isAr ? 'الطلبات (Exact)' : 'Orders (Exact)'}
            primaryColor="#3B82F6"
            secondaryColor="#22C55E"
          />
        </div>

        <div className="os-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--os-text)]">
                {isAr ? 'ملخص رحلة العميل' : 'Journey Snapshot'}
              </h3>
              {onNavigate && (
                <button
                  onClick={() => onNavigate('funnel')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--os-text-secondary)] hover:text-[var(--os-text)]"
                >
                  {isAr ? 'التفاصيل' : 'Details'}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="space-y-3">
              {funnelMini.map((step, i) => (
                <OsProgressRow
                  key={step.key}
                  label={isAr ? step.ar : step.en}
                  valueText={String(step.val)}
                  pct={(step.val / funnelMax) * 100}
                  color={i === funnelMini.length - 1 ? 'var(--os-success)' : 'var(--os-accent)'}
                />
              ))}
            </div>
          </div>
          <div className="mt-4 border-t border-[var(--os-border)] pt-3 text-[10px] text-[var(--os-text-muted)]">
            {isAr
              ? 'العدّ بالجلسات الفريدة داخل الـ Funnel — لا يتم تكرار نفس العميل.'
              : 'Counts unique sessions per funnel stage to avoid double-counting.'}
          </div>
        </div>
      </div>

      {/* Highlights Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="os-card rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--os-success)]" />
            {isAr ? 'الأكثر مبيعاً' : 'Best Selling'}
          </div>
          <div className="mt-2 truncate text-sm font-bold text-[var(--os-text)]">
            {bestSelling && bestSelling.unitsSold > 0 ? bestSelling.product.nameEn : '—'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--os-text-muted)]">
            {bestSelling && bestSelling.unitsSold > 0 ? `${bestSelling.unitsSold} ${isAr ? 'قطعة' : 'units'}` : isAr ? 'لا توجد مبيعات في الفترة' : 'No sales in range'}
          </div>
        </div>

        <div className="os-card rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
            <Eye className="h-3.5 w-3.5 text-[var(--os-info)]" />
            {isAr ? 'الأكثر مشاهدة' : 'Most Viewed'}
          </div>
          <div className="mt-2 truncate text-sm font-bold text-[var(--os-text)]">
            {mostViewed && mostViewed.uniqueViewers > 0 ? mostViewed.product.nameEn : '—'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--os-text-muted)]">
            {mostViewed && mostViewed.uniqueViewers > 0 ? `${mostViewed.uniqueViewers} ${isAr ? 'مشاهد فريد' : 'viewers'}` : isAr ? 'يتطلب ربط التتبع' : 'Needs tracker'}
          </div>
        </div>

        <div className="os-card rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
            <ShoppingCart className="h-3.5 w-3.5 text-[var(--os-text)]" />
            {isAr ? 'الأكثر إضافة للسلة' : 'Most Added'}
          </div>
          <div className="mt-2 truncate text-sm font-bold text-[var(--os-text)]">
            {mostAtc && mostAtc.uniqueAddSessions > 0 ? mostAtc.product.nameEn : '—'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--os-text-muted)]">
            {mostAtc && mostAtc.uniqueAddSessions > 0 ? `${mostAtc.uniqueAddSessions} ${isAr ? 'جلسة' : 'sessions'}` : isAr ? 'يتطلب ربط التتبع' : 'Needs tracker'}
          </div>
        </div>

        <div className="os-card rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
            <AlertTriangle className="h-3.5 w-3.5 text-[var(--os-warning)]" />
            {isAr ? 'الأكثر هجراً بالسلة' : 'Highest Abandonment'}
          </div>
          <div className="mt-2 truncate text-sm font-bold text-[var(--os-text)]">
            {topAbandon ? topAbandon.name : '—'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--os-text-muted)]">
            {topAbandon ? `${topAbandon.count} ${isAr ? 'قطعة مهجورة' : 'abandoned units'}` : isAr ? 'لا توجد سلات مهجورة' : 'No abandoned carts'}
          </div>
        </div>

        <div className="os-card rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--os-info)]" />
            {isAr ? 'أكثر مصدر نشاطاً' : 'Top Traffic Source'}
          </div>
          <div className="mt-2 truncate text-sm font-bold capitalize text-[var(--os-text)]">
            {topSource ? topSource.source : '—'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--os-text-muted)]">
            {topSource ? `${topSource.sessions} ${isAr ? 'جلسة' : 'sessions'}` : isAr ? 'غير معروف حتى التتبع' : 'Unknown until tracked'}
          </div>
        </div>
      </div>

      {/* Data Transparency Footer */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--os-border)] bg-[var(--os-sidebar)] px-4 py-2.5 text-[10px] text-[var(--os-text-muted)]">
        <span><strong className="text-[var(--os-text-secondary)]">{isAr ? 'دقيق (Exact):' : 'Exact:'}</strong> {isAr ? 'الطلبات والإيرادات والمخزون من قاعدة الطلبات' : 'Orders, revenue & inventory'}</span>
        <span><strong className="text-[var(--os-text-secondary)]">{isAr ? 'متتبَّع (Tracked):' : 'Tracked:'}</strong> {isAr ? 'أحداث الرحلة والسلة عبر /api/os/events' : 'Clickstream via /api/os/events'}</span>
        <span><strong className="text-[var(--os-text-secondary)]">{isAr ? 'تقدير المتصفح:' : 'Same-browser:'}</strong> {isAr ? `${localEst.today} اليوم · ${localEst.week} أسبوع · ${localEst.month} شهر (محدود بهذا الجهاز فقط)` : `${localEst.today}d · ${localEst.week}w · ${localEst.month}m (this device only)`}</span>
      </div>
    </div>
  );
};
