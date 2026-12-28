import React from 'react';
import { ArrowDown } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsKpiCard } from '../../components/OsCharts';

const FUNNEL_STEPS = [
  { key: 'visit', eventKey: 'session_started', ar: 'زيارة الموقع', en: 'Website Visit' },
  { key: 'product_view', eventKey: 'product_viewed', ar: 'مشاهدة منتج', en: 'Product View' },
  { key: 'variant_select', eventKey: 'variant_selected', ar: 'اختيار تصميم / موديل', en: 'Product Selection' },
  { key: 'size_select', eventKey: 'size_selected', ar: 'اختيار المقاس', en: 'Size Selection' },
  { key: 'add_to_cart', eventKey: 'add_to_cart', ar: 'إضافة للسلة', en: 'Add to Cart' },
  { key: 'cart_view', eventKey: 'cart_viewed', ar: 'فتح / مشاهدة السلة', en: 'Cart View' },
  { key: 'checkout_started', eventKey: 'checkout_started', ar: 'بدء الـ Checkout', en: 'Checkout Started' },
  { key: 'purchase_completed', eventKey: 'purchase_completed', ar: 'إتمام الشراء (بدون تكرار Order ID)', en: 'Purchase Completed (Deduped)' },
] as const;

export const OsFunnel: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics } = useOms();
  const isAr = lang === 'ar';

  const fs = osData?.current?.funnelSessions;
  const ev = osData?.current?.events || {};
  const totalStart = fs?.visit || 0;

  const cartOnlyStop = Math.max(0, (fs?.cart_view || fs?.add_to_cart || 0) - (fs?.checkout_started || 0));
  const checkoutStop = Math.max(0, (fs?.checkout_started || 0) - (fs?.purchase_completed || 0));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'رحلة العميل الكاملة (8 خطوات)' : '8-Step Customer Journey Funnel'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'حساب الجلسات الفريدة لكل مرحلة منفصل تماماً عن إجمالي عدد الأحداث لمنع التضخيم.'
              : 'Unique session counts are strictly separated from raw event counts and purchases are deduped by order ID.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {/* Key Drop-off Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OsKpiCard label={isAr ? 'إجمالي الجلسات' : 'Unique Visits'} value={String(totalStart)} />
        <OsKpiCard
          label={isAr ? 'توقفوا عند السلة' : 'Stopped at Cart'}
          value={String(cartOnlyStop)}
          accent={cartOnlyStop > 0 ? 'warning' : 'default'}
          sub={isAr ? 'بدون بدء الـ Checkout' : 'Did not start checkout'}
        />
        <OsKpiCard
          label={isAr ? 'توقفوا أثناء الـ Checkout' : 'Stopped at Checkout'}
          value={String(checkoutStop)}
          accent={checkoutStop > 0 ? 'danger' : 'default'}
          sub={isAr ? 'بدأوا الدفع ولم يكملوا' : 'Started checkout without purchase'}
        />
        <OsKpiCard
          label={isAr ? 'التحويل الكلي للرحلة' : 'End-to-End CVR'}
          value={totalStart > 0 ? `${(((fs?.purchase_completed || 0) / totalStart) * 100).toFixed(1)}%` : '—'}
          accent="success"
          sub={isAr ? 'من الزيارة حتى الشراء' : 'Visit → Purchase'}
        />
      </div>

      {/* Funnel Visualization */}
      <div className="os-card space-y-2 rounded-2xl p-5">
        <div className="mb-3 grid grid-cols-12 gap-2 border-b border-[var(--os-border)] pb-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
          <div className="col-span-5">{isAr ? 'المرحلة' : 'Stage'}</div>
          <div className="col-span-3 text-end">{isAr ? 'جلسات فريدة' : 'Unique Sessions'}</div>
          <div className="col-span-2 text-end">{isAr ? 'الأحداث' : 'Events'}</div>
          <div className="col-span-2 text-end">{isAr ? 'من البداية' : '% of Visit'}</div>
        </div>

        {FUNNEL_STEPS.map((step, idx) => {
          const val = fs?.[step.key] || 0;
          const prevVal = idx === 0 ? val : fs?.[FUNNEL_STEPS[idx - 1].key] || 0;
          const rawEv = ev[step.eventKey] || 0;
          const widthPct = totalStart > 0 ? Math.max(val > 0 ? 4 : 0, (val / totalStart) * 100) : 0;
          const stepConv = prevVal > 0 ? Number(((val / prevVal) * 100).toFixed(1)) : 0;
          const dropPct = prevVal > 0 ? Number((Math.max(0, 100 - stepConv)).toFixed(1)) : 0;

          return (
            <div key={step.key} className="space-y-1.5">
              {idx > 0 && (
                <div className="flex items-center gap-2 ps-2 font-mono text-[10px] text-[var(--os-text-muted)]">
                  <ArrowDown className="h-3 w-3" />
                  <span>
                    {isAr ? `تحويل: ${stepConv}%` : `Step conv: ${stepConv}%`} ·{' '}
                    <span style={{ color: dropPct >= 50 ? 'var(--os-danger)' : dropPct >= 25 ? 'var(--os-warning)' : 'var(--os-text-muted)' }}>
                      {isAr ? `تسرب: ${dropPct}%` : `Drop-off: ${dropPct}%`}
                    </span>
                  </span>
                </div>
              )}
              <div className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]/60 p-3">
                <div className="grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-5 flex items-center gap-2.5 font-semibold text-[var(--os-text)]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--os-card-strong)] font-mono text-[10px] text-[var(--os-text-secondary)]">
                      {idx + 1}
                    </span>
                    <span className="truncate">{isAr ? step.ar : step.en}</span>
                  </div>
                  <div className="col-span-3 text-end font-mono text-sm font-bold text-[var(--os-text)]">{val}</div>
                  <div className="col-span-2 text-end font-mono text-[11px] text-[var(--os-text-secondary)]">{rawEv}</div>
                  <div className="col-span-2 text-end font-mono text-[11px] text-[var(--os-text-secondary)]">
                    {totalStart > 0 ? `${widthPct.toFixed(1)}%` : '—'}
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--os-border)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, widthPct)}%`,
                      background: idx === FUNNEL_STEPS.length - 1 ? 'var(--os-success)' : 'var(--os-info)',
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {totalStart === 0 && (
          <div className="rounded-xl border border-dashed border-[var(--os-border-strong)] p-6 text-center text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'لا توجد جلسات مسجلة في هذه الفترة بعد. فعّل التتبع من الإعدادات أو شغّل اختبار المحاكاة للتحقق من الـ Funnel.'
              : 'No tracked sessions in this date range yet. Attach the optional tracker or run the safe simulator in Settings.'}
          </div>
        )}
      </div>
    </div>
  );
};
