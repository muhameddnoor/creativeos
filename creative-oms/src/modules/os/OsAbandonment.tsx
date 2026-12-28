import React from 'react';
import { HelpCircle, ShieldCheck } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsBarSeries, OsKpiCard, OsProgressRow } from '../../components/OsCharts';
import { fmtLE } from '../../lib/creativeOs';

export const OsAbandonment: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics, canSeeFinancials } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);
  const ab = osData?.abandonment;
  const hourly = (osData?.current?.hourly || []).map((h) => ({
    label: h.hour,
    value: Math.max(0, h.addToCart - h.purchases),
    sub: `${h.addToCart} ATC`,
  }));
  const daily = (osData?.current?.dailySeries || []).map((d) => ({
    label: d.date.slice(5),
    value: Math.max(0, d.addToCart - d.purchases),
    sub: `${d.addToCart} ATC`,
  }));

  const maxProd = Math.max(1, ...(ab?.topAbandonedProducts || []).map((p) => p.count));
  const maxSrc = Math.max(1, ...(ab?.bySource || []).map((s) => s.count));
  const maxDev = Math.max(1, ...(ab?.byDevice || []).map((d) => d.count));
  const maxGeo = Math.max(1, ...(ab?.byGovernorate || []).map((g) => g.count));

  // Strictly evidence-supported hypotheses (no invented certainty!)
  const hypotheses: Array<{ ar: string; en: string }> = [];
  if ((ab?.abandonedCheckoutsCount || 0) > (ab?.abandonedCartsCount || 0)) {
    hypotheses.push({
      ar: 'ملاحظة: الهجر يحدث أكثر في مرحلة الـ Checkout مقارنة بالسلة — فرضية محتملة: رسوم الشحن أو خطوة إدخال العنوان تحتاج مراجعة.',
      en: 'Observation: More drops happen at checkout than cart — possible hypothesis: shipping fee surprise or address form friction.',
    });
  }
  const mobDrop = ab?.byDevice?.find((d) => d.device === 'mobile')?.count || 0;
  const deskDrop = ab?.byDevice?.find((d) => d.device === 'desktop')?.count || 0;
  if (mobDrop > deskDrop && mobDrop >= 2) {
    hypotheses.push({
      ar: 'ملاحظة: غالبية السلات المهجورة من الموبايل — فرضية محتملة: اختبر سرعة وتجربة صفحة السلة على شاشات صغيرة.',
      en: 'Observation: Most abandoned carts are on mobile — possible hypothesis: audit mobile checkout flow and load speed.',
    });
  }
  if ((ab?.topAbandonedSizes?.length || 0) > 0 && (osData?.current?.sizes || []).some((s) => s.oosViews > 0)) {
    hypotheses.push({
      ar: 'ملاحظة: يوجد مشاهدات لمقاسات نافدة بالتوازي مع الهجر — فرضية محتملة: عدم توفر المقاس قد يدفع للخروج.',
      en: 'Observation: OOS size views occurred alongside abandonments — possible hypothesis: missing sizes could stall checkout.',
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'تحليل هجر السلة والـ Checkout' : 'Cart & Checkout Abandonment'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? `يُعتبر المتروك مهجوراً بعد ${ab?.abandonmentMinutes || 60} دقيقة بدون إتمام شراء (قابل للتعديل من الإعدادات).`
              : `Cart is marked abandoned after ${ab?.abandonmentMinutes || 60} min of inactivity without purchase (configurable in Settings).`}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OsKpiCard label={isAr ? 'إجمالي السلات' : 'Total Carts Created'} value={String(ab?.totalCartsCreated || 0)} />
        <OsKpiCard label={isAr ? 'سلات نشطة' : 'Active Carts'} value={String(ab?.activeCartsCount || 0)} accent="info" />
        <OsKpiCard
          label={isAr ? 'مهجورة قبل الدفع' : 'Abandoned (Cart)'}
          value={String(ab?.abandonedCartsCount || 0)}
          accent="warning"
          sub={fmtLE(ab?.abandonedCartValue, finHidden)}
        />
        <OsKpiCard
          label={isAr ? 'مهجورة داخل الـ Checkout' : 'Abandoned (Checkout)'}
          value={String(ab?.abandonedCheckoutsCount || 0)}
          accent="danger"
          sub={fmtLE(ab?.abandonedCheckoutValue, finHidden)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OsKpiCard label={isAr ? 'سلات مُستردة (اشترت)' : 'Recovered Carts'} value={String(ab?.recoveredCartsCount || 0)} accent="success" />
        <OsKpiCard label={isAr ? 'معدل الهجر' : 'Abandonment Rate'} value={ab?.totalCartsCreated ? `${ab.cartAbandonmentRate}%` : '—'} />
        <OsKpiCard label={isAr ? 'متوسط قيمة المهجور' : 'Avg Abandoned Value'} value={fmtLE(ab?.avgAbandonedValue, finHidden)} />
        <OsKpiCard
          label={isAr ? 'متوسط الوقت قبل الترك' : 'Avg Time Before Abandon'}
          value={ab?.avgTimeBeforeAbandonMin ? `${ab.avgTimeBeforeAbandonMin}m` : '—'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="os-card rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">
            {isAr ? 'الترند اليومي (إضافة - شراء)' : 'Daily Trend (ATC - Purchases)'}
          </h3>
          <OsBarSeries items={daily} color="var(--os-warning)" height={150} />
        </div>
        <div className="os-card rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">
            {isAr ? 'الترند بالساعة (UTC)' : 'Hourly Trend (UTC)'}
          </h3>
          <OsBarSeries items={hourly} color="var(--os-danger)" height={150} />
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="os-card space-y-3 rounded-2xl p-4">
          <h4 className="text-xs font-bold text-[var(--os-text)]">{isAr ? 'المنتجات الأكثر هجراً' : 'Top Abandoned Products'}</h4>
          {(ab?.topAbandonedProducts || []).length === 0 ? (
            <p className="text-[11px] text-[var(--os-text-muted)]">—</p>
          ) : (
            ab!.topAbandonedProducts.slice(0, 6).map((p) => (
              <OsProgressRow key={p.name} label={p.name} valueText={String(p.count)} pct={(p.count / maxProd) * 100} color="var(--os-warning)" />
            ))
          )}
        </div>

        <div className="os-card space-y-3 rounded-2xl p-4">
          <h4 className="text-xs font-bold text-[var(--os-text)]">{isAr ? 'المقاسات الأكثر هجراً' : 'Top Abandoned Sizes'}</h4>
          {(ab?.topAbandonedSizes || []).length === 0 ? (
            <p className="text-[11px] text-[var(--os-text-muted)]">—</p>
          ) : (
            ab!.topAbandonedSizes.map((s) => (
              <OsProgressRow key={s.size} label={s.size} valueText={String(s.count)} pct={(s.count / Math.max(1, ab!.topAbandonedSizes[0].count)) * 100} color="var(--os-info)" />
            ))
          )}
        </div>

        <div className="os-card space-y-3 rounded-2xl p-4">
          <h4 className="text-xs font-bold text-[var(--os-text)]">{isAr ? 'حسب المصدر والجهاز' : 'By Source & Device'}</h4>
          {(ab?.bySource || []).map((s) => (
            <OsProgressRow key={s.source} label={s.source} valueText={String(s.count)} pct={(s.count / maxSrc) * 100} color="var(--os-accent)" />
          ))}
          {(ab?.byDevice || []).map((d) => (
            <OsProgressRow key={d.device} label={d.device} valueText={String(d.count)} pct={(d.count / maxDev) * 100} color="var(--os-text-secondary)" />
          ))}
          {!(ab?.bySource?.length || ab?.byDevice?.length) && <p className="text-[11px] text-[var(--os-text-muted)]">—</p>}
        </div>

        <div className="os-card space-y-3 rounded-2xl p-4">
          <h4 className="text-xs font-bold text-[var(--os-text)]">{isAr ? 'حسب المحافظة' : 'By Governorate'}</h4>
          {(ab?.byGovernorate || []).length === 0 ? (
            <p className="text-[11px] text-[var(--os-text-muted)]">—</p>
          ) : (
            ab!.byGovernorate.slice(0, 6).map((g) => (
              <OsProgressRow key={g.governorate} label={g.governorate} valueText={String(g.count)} pct={(g.count / maxGeo) * 100} color="var(--os-danger)" />
            ))
          )}
        </div>
      </div>

      {/* Honest Hypotheses & Privacy Note */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="os-card rounded-2xl p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--os-text)]">
            <HelpCircle className="h-4 w-4 text-[var(--os-warning)]" />
            {isAr ? 'فرضيات مبنية على البيانات (ليست أسباباً مؤكدة)' : 'Data-Backed Hypotheses (Not Confirmed Causes)'}
          </div>
          {hypotheses.length === 0 ? (
            <p className="text-xs text-[var(--os-text-secondary)]">
              {isAr ? 'لا توجد أنماط كافية بعد لطرح فرضيات دقيقة.' : 'Not enough behavioral data yet to suggest reliable hypotheses.'}
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs text-[var(--os-text-secondary)]">
              {hypotheses.map((h, i) => (
                <li key={i}>• {isAr ? h.ar : h.en}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="os-card rounded-2xl p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--os-text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--os-success)]" />
            {isAr ? 'الخصوصية والرسائل' : 'Privacy & Messaging Rules'}
          </div>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'جميع السلات المجهولة تبقى مجهولة تماماً بدون بصمة جهاز أو تخزين أرقام غير مصرح بها. لا يتم إرسال أي رسائل استرداد تلقائية بدون إذن وموافقة صريحة من العميل.'
              : 'Anonymous carts remain strictly anonymous with zero fingerprinting. No automatic recovery messages are sent without explicit customer permission.'}
          </p>
        </div>
      </div>
    </div>
  );
};
