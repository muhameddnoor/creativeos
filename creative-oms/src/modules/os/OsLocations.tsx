import React, { useMemo } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsBarSeries } from '../../components/OsCharts';
import { fmtLE, isOrderCompleted, ordersInDateRange } from '../../lib/creativeOs';
import { getDisplayFullAddress, getRealMapUrl } from '../../lib/address';

export const OsLocations: React.FC = () => {
  const { lang, orders, osData, osLoading, refreshOsAnalytics, dateRange, canSeeFinancials, setSelectedOrderId } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);

  const rangeOrders = useMemo(() => ordersInDateRange(orders, dateRange.from, dateRange.to), [orders, dateRange]);

  const govStats = useMemo(() => {
    const map = new Map<
      string,
      { gov: string; orders: number; revenue: number; refused: number; trackedSessions: number; products: Record<string, number> }
    >();
    const ensure = (g: string) => {
      const k = g || 'Unknown';
      if (!map.has(k)) map.set(k, { gov: k, orders: 0, revenue: 0, refused: 0, trackedSessions: 0, products: {} });
      return map.get(k)!;
    };
    for (const o of rangeOrders) {
      const row = ensure(o.shippingAddress.governorate);
      row.orders += 1;
      if (isOrderCompleted(o)) row.revenue += Number(o.total || 0);
      else row.refused += 1;
      for (const it of o.items) {
        row.products[it.name] = (row.products[it.name] || 0) + Number(it.qty || 1);
      }
    }
    for (const g of osData?.current?.geos || []) {
      const row = ensure(g.governorate);
      row.trackedSessions += g.sessions || 0;
    }
    return Array.from(map.values()).sort((a, b) => b.orders - a.orders || b.trackedSessions - a.trackedSessions);
  }, [rangeOrders, osData?.current?.geos]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'مواقع العملاء وتحليل المحافظات' : 'Customer Locations & Governorates'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'العناوين الفعلية من الطلبات مع رابط Google Maps مباشر — والزيارات المجهولة تُعرض على مستوى المحافظة فقط.'
              : 'Exact delivery addresses from orders with Google Maps links; anonymous visits show governorate level only.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {/* Governorate Bar Chart */}
      <div className="os-card rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">
          {isAr ? 'الطلبات حسب المحافظة' : 'Orders by Governorate'}
        </h3>
        {govStats.length === 0 ? (
          <p className="text-xs text-[var(--os-text-muted)]">—</p>
        ) : (
          <OsBarSeries
            items={govStats.slice(0, 12).map((g) => ({ label: g.gov, value: g.orders, sub: `${g.trackedSessions} sess` }))}
            color="var(--os-success)"
            height={160}
          />
        )}
      </div>

      {/* Governorate Summary Table */}
      <div className="os-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[680px] text-start text-xs">
          <thead>
            <tr className="border-b border-[var(--os-border)] text-[10px] uppercase tracking-wider text-[var(--os-text-muted)]">
              <th className="p-3 text-start">{isAr ? 'المحافظة' : 'Governorate'}</th>
              <th className="p-3 text-end">{isAr ? 'جلسات' : 'Sessions'}</th>
              <th className="p-3 text-end">{isAr ? 'طلبات' : 'Orders'}</th>
              <th className="p-3 text-end">{isAr ? 'الإيراد' : 'Revenue'}</th>
              <th className="p-3 text-end">{isAr ? 'نسبة الإلغاء/الرفض' : 'Refusal Rate'}</th>
              <th className="p-3 text-start">{isAr ? 'أكثر منتج مطلوب' : 'Top Product'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--os-border)]">
            {govStats.map((g) => {
              const refRate = g.orders > 0 ? ((g.refused / g.orders) * 100).toFixed(1) : '0.0';
              const topProd = Object.entries(g.products).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
              return (
                <tr key={g.gov} className="hover:bg-[var(--os-card-strong)]">
                  <td className="p-3 font-semibold text-[var(--os-text)]">{g.gov}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{g.trackedSessions}</td>
                  <td className="p-3 text-end font-mono font-bold text-[var(--os-text)]">{g.orders}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-text)]">{fmtLE(g.revenue, finHidden)}</td>
                  <td
                    className="p-3 text-end font-mono font-semibold"
                    style={{ color: Number(refRate) >= 20 ? 'var(--os-danger)' : 'var(--os-text-secondary)' }}
                  >
                    {refRate}%
                  </td>
                  <td className="p-3 text-[var(--os-text-secondary)]">{topProd}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Actual Order Delivery Addresses */}
      <div className="os-card rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--os-text)]">
          <MapPin className="h-4 w-4 text-[var(--os-info)]" />
          {isAr ? `عناوين الطلبات الفعلية (${rangeOrders.length})` : `Actual Order Addresses (${rangeOrders.length})`}
        </div>
        <div className="max-h-80 space-y-2 overflow-y-auto pe-1">
          {rangeOrders.slice(0, 30).map((o) => {
            const addr = o.shippingAddress;
            const realMap = getRealMapUrl(addr);
            const fullLine = [addr.governorate, getDisplayFullAddress(addr)].filter(Boolean).join(' · ');
            return (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2.5 text-xs">
                <button onClick={() => setSelectedOrderId(o.id)} className="min-w-0 flex-1 text-start hover:underline">
                  <div className="font-semibold text-[var(--os-text)]">
                    {o.orderNumber} · {o.customerName} · <span className="font-mono text-[var(--os-text-secondary)]">{o.phone}</span>
                  </div>
                  <div className="mt-0.5 whitespace-pre-line text-[11px] text-[var(--os-text-secondary)]">
                    {fullLine}
                  </div>
                </button>
                {realMap && (
                  <a
                    href={realMap}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-btn-ghost inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-semibold"
                  >
                    Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
