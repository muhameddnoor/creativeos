import React, { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsBarSeries, OsProgressRow } from '../../components/OsCharts';
import { isOrderCompleted, normalizeSizeKey, ordersInDateRange } from '../../lib/creativeOs';

const SIZES = ['M', 'L', 'XL', 'XXL'] as const;

export const OsSizes: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics, orders, products, dateRange } = useOms();
  const isAr = lang === 'ar';

  const completed = useMemo(() => ordersInDateRange(orders, dateRange.from, dateRange.to).filter(isOrderCompleted), [orders, dateRange]);

  const sizeStats = useMemo(() => {
    const map = new Map<
      string,
      { size: string; stock: number; views: number; selects: number; atc: number; ordersUnits: number; oosViews: number; failedAdd: number; byGov: Record<string, number> }
    >();
    for (const s of SIZES) {
      map.set(s, { size: s, stock: 0, views: 0, selects: 0, atc: 0, ordersUnits: 0, oosViews: 0, failedAdd: 0, byGov: {} });
    }
    for (const p of products) {
      map.get('M')!.stock += p.stock.M || 0;
      map.get('L')!.stock += p.stock.L || 0;
      map.get('XL')!.stock += p.stock.XL || 0;
      map.get('XXL')!.stock += p.stock['2XL'] || 0;
    }
    for (const o of completed) {
      const gov = o.shippingAddress.governorate || 'Unknown';
      for (const it of o.items) {
        const k = normalizeSizeKey(it.size);
        if (!k || !map.has(k)) continue;
        const row = map.get(k)!;
        row.ordersUnits += Number(it.qty || 1);
        row.byGov[gov] = (row.byGov[gov] || 0) + Number(it.qty || 1);
      }
    }
    for (const tr of osData?.current?.sizes || []) {
      const k = normalizeSizeKey(tr.size);
      if (!k || !map.has(k)) continue;
      const row = map.get(k)!;
      row.views += tr.views || 0;
      row.selects += tr.selects || 0;
      row.atc += tr.addToCart || 0;
      row.oosViews += tr.oosViews || 0;
      row.failedAdd += tr.failedAdd || 0;
      for (const [g, c] of Object.entries(tr.byGov || {})) row.byGov[g] = (row.byGov[g] || 0) + c;
    }
    return SIZES.map((s) => map.get(s)!);
  }, [products, completed, osData?.current?.sizes]);

  // Products currently out of stock in at least one popular size
  const oosAlerts = useMemo(
    () =>
      products
        .map((p) => {
          const missing: string[] = [];
          if ((p.stock.M || 0) === 0) missing.push('M');
          if ((p.stock.L || 0) === 0) missing.push('L');
          if ((p.stock.XL || 0) === 0) missing.push('XL');
          if ((p.stock['2XL'] || 0) === 0) missing.push('XXL');
          return { product: p, missing };
        })
        .filter((x) => x.missing.length > 0),
    [products]
  );

  const maxSelect = Math.max(1, ...sizeStats.map((r) => r.selects));
  const maxOrd = Math.max(1, ...sizeStats.map((r) => r.ordersUnits));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'تحليلات المقاسات (M / L / XL / XXL)' : 'Size & Variant Analytics'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'يُحتسب اختيار المقاس فقط عند حدوث حدث فعلي لاختيار المقاس — بدون تخمين.'
              : 'Size selections are counted only when an explicit selection event occurs — never inferred.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {/* Size Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {sizeStats.map((s) => {
          const cvr = s.selects > 0 ? ((s.ordersUnits / s.selects) * 100).toFixed(1) : '—';
          return (
            <div key={s.size} className="os-card rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xl font-extrabold text-[var(--os-text)]">{s.size}</span>
                <span className="rounded-md bg-[var(--os-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--os-text-secondary)]">
                  {isAr ? `مخزون ${s.stock}` : `Stock ${s.stock}`}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-[var(--os-text-muted)]">{isAr ? 'مبيعات' : 'Sold'}</span>
                  <div className="font-mono text-sm font-bold text-[var(--os-success)]">{s.ordersUnits}</div>
                </div>
                <div>
                  <span className="text-[var(--os-text-muted)]">{isAr ? 'تم اختياره' : 'Selected'}</span>
                  <div className="font-mono text-sm font-bold text-[var(--os-text)]">{s.selects}</div>
                </div>
                <div>
                  <span className="text-[var(--os-text-muted)]">{isAr ? 'إضافة للسلة' : 'ATC'}</span>
                  <div className="font-mono font-semibold text-[var(--os-text-secondary)]">{s.atc}</div>
                </div>
                <div>
                  <span className="text-[var(--os-text-muted)]">{isAr ? 'التحويل' : 'CVR'}</span>
                  <div className="font-mono font-semibold text-[var(--os-info)]">{cvr === '—' ? '—' : `${cvr}%`}</div>
                </div>
              </div>
              {(s.oosViews > 0 || s.failedAdd > 0) && (
                <div className="mt-2.5 border-t border-[var(--os-border)] pt-2 font-mono text-[10px] text-[var(--os-danger)]">
                  {s.oosViews} OOS views · {s.failedAdd} failed adds
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="os-card rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">{isAr ? 'القطع المباعة حسب المقاس' : 'Units Sold by Size'}</h3>
          <OsBarSeries items={sizeStats.map((s) => ({ label: s.size, value: s.ordersUnits }))} color="var(--os-success)" height={150} />
        </div>
        <div className="os-card rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">{isAr ? 'المقاسات المختارة (Tracked)' : 'Explicit Size Selections'}</h3>
          <OsBarSeries items={sizeStats.map((s) => ({ label: s.size, value: s.selects }))} color="var(--os-info)" height={150} />
        </div>
      </div>

      {/* Demand & OOS Size Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="os-card space-y-3 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[var(--os-text)]">{isAr ? 'الطلب حسب المقاس والمحافظة' : 'Demand by Size'}</h3>
          {sizeStats.map((s) => {
            const topGov = Object.entries(s.byGov).sort((a, b) => b[1] - a[1])[0]?.[0];
            return (
              <OsProgressRow
                key={s.size}
                label={`${s.size}${topGov ? ` · ${topGov}` : ''}`}
                valueText={`${s.ordersUnits} ${isAr ? 'مباع' : 'sold'}`}
                sub={`${s.selects} sel`}
                pct={Math.max((s.ordersUnits / maxOrd) * 100, (s.selects / maxSelect) * 100)}
                color="var(--os-accent)"
              />
            );
          })}
        </div>

        <div className="os-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--os-text)]">
            <AlertTriangle className="h-4 w-4 text-[var(--os-warning)]" />
            {isAr ? `تنبيهات نفاد المقاسات (${oosAlerts.length})` : `Missing Size Alerts (${oosAlerts.length})`}
          </div>
          {oosAlerts.length === 0 ? (
            <p className="text-xs text-[var(--os-text-secondary)]">{isAr ? 'كل المقاسات متاحة حالياً.' : 'All sizes currently stocked.'}</p>
          ) : (
            <div className="max-h-60 space-y-2 overflow-y-auto pe-1">
              {oosAlerts.slice(0, 15).map((item) => (
                <div key={item.product.id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 text-xs">
                  <span className="truncate font-semibold text-[var(--os-text)]">{item.product.nameEn}</span>
                  <div className="flex shrink-0 gap-1">
                    {item.missing.map((m) => (
                      <span key={m} className="rounded bg-[var(--os-danger)]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--os-danger)]">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
