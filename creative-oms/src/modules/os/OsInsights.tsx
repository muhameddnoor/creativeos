import React, { useMemo } from 'react';
import { Lightbulb, Info } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { buildEnrichedProducts, generateSmartInsights, isOrderCompleted, ordersInDateRange } from '../../lib/creativeOs';
import { DateRangeBar } from '../../components/DateRangeBar';

export const OsInsights: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics, orders, products, storeConfig, dateRange } = useOms();
  const isAr = lang === 'ar';

  const completed = useMemo(() => ordersInDateRange(orders, dateRange.from, dateRange.to).filter(isOrderCompleted), [orders, dateRange]);
  const enriched = useMemo(
    () => buildEnrichedProducts(products, completed, osData?.current?.products || [], storeConfig.costPerUnit),
    [products, completed, osData?.current?.products, storeConfig.costPerUnit]
  );

  const insights = useMemo(
    () =>
      generateSmartInsights({
        osData,
        orders,
        products,
        lowStockThreshold: osData?.settings?.lowStockThreshold || 6,
        enrichedProducts: enriched,
      }),
    [osData, orders, products, enriched]
  );

  const badgeStyle = (sev: string) => {
    if (sev === 'danger') return { bg: 'rgba(239,68,68,0.14)', color: '#EF4444' };
    if (sev === 'warning') return { bg: 'rgba(245,158,11,0.14)', color: '#F59E0B' };
    if (sev === 'success') return { bg: 'rgba(34,197,94,0.14)', color: '#22C55E' };
    return { bg: 'rgba(59,130,246,0.14)', color: '#3B82F6' };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'ملاحظات ذكية للمبيعات (بدون AI API)' : 'Smart Business Insights'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'قواعد تحليلية حتمية تعمل مجاناً على السيرفر وتعرض الأرقام الفعلية الداعمة لكل ملاحظة.'
              : 'Deterministic rule-based insights computed locally from real store data — zero external AI API cost.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[var(--os-border)] bg-[var(--os-sidebar)] px-4 py-2.5 text-[11px] text-[var(--os-text-secondary)]">
        <Info className="h-4 w-4 shrink-0 text-[var(--os-info)]" />
        {isAr
          ? 'ملاحظة: جميع التنبيهات تشير إلى ارتباطات أو أرقام فعلية في الفترة المختارة ولا تدّعي سببية مؤكدة بدون اختبار.'
          : 'All insights reflect measured correlations or exact inventory/order counts — never guaranteed causation.'}
      </div>

      {insights.length === 0 ? (
        <div className="os-card rounded-2xl p-8 text-center">
          <Lightbulb className="mx-auto h-6 w-6 text-[var(--os-text-muted)]" />
          <p className="mt-2 text-sm font-semibold text-[var(--os-text)]">
            {isAr ? 'الوضع مستقر — لا توجد تنبيهات حرجة الآن' : 'All clear — no critical insights flagged'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins) => {
            const st = badgeStyle(ins.severity);
            return (
              <div key={ins.id} className="os-card os-card-hover flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--os-text)]">{isAr ? ins.titleAr : ins.titleEn}</h3>
                    <span
                      className="shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ background: st.bg, color: st.color }}
                    >
                      {ins.metric}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--os-text-secondary)]">{isAr ? ins.detailAr : ins.detailEn}</p>
                </div>
                <div className="mt-4 border-t border-[var(--os-border)] pt-3 text-[11px] font-medium text-[var(--os-text)]">
                  {isAr ? `الإجراء المقترح: ${ins.actionAr}` : `Suggested action: ${ins.actionEn}`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
