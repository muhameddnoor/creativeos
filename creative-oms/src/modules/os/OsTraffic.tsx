import React from 'react';
import { Globe } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { DateRangeBar } from '../../components/DateRangeBar';
import { OsBarSeries, OsProgressRow } from '../../components/OsCharts';
import { fmtLE } from '../../lib/creativeOs';

export const OsTraffic: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics, canSeeFinancials } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);
  const sources = osData?.current?.sources || [];
  const devices = osData?.current?.devices || [];
  const maxSess = Math.max(1, ...sources.map((s) => s.sessions));
  const maxDev = Math.max(1, ...devices.map((d) => d.sessions));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'مصادر الزيارات (UTM / Attribution)' : 'Traffic Sources & Attribution'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'يُصنَّف المصدر كـ "Paid" فقط عند وجود UTM أو علامة إعلان صريحة — غير ذلك يُعرض كـ Direct أو Unknown.'
              : 'Traffic is marked Paid only when explicitly attributed via UTM parameters. Unknown sources stay Unknown.'}
          </p>
        </div>
        <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />
      </div>

      {sources.length === 0 ? (
        <div className="os-card rounded-2xl p-10 text-center">
          <Globe className="mx-auto h-6 w-6 text-[var(--os-text-muted)]" />
          <p className="mt-2 text-sm font-semibold text-[var(--os-text)]">
            {isAr ? 'لا توجد بيانات مصادر مسجلة في هذه الفترة' : 'No attributed traffic recorded yet'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="os-card rounded-2xl p-5 lg:col-span-2">
              <h3 className="mb-3 text-sm font-bold text-[var(--os-text)]">
                {isAr ? 'الجلسات حسب المصدر' : 'Sessions by Source'}
              </h3>
              <OsBarSeries
                items={sources.map((s) => ({ label: s.source, value: s.sessions }))}
                color="var(--os-info)"
                height={170}
              />
            </div>

            <div className="os-card space-y-3 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-[var(--os-text)]">{isAr ? 'الأجهزة' : 'Devices'}</h3>
              {devices.map((d) => (
                <OsProgressRow
                  key={d.device}
                  label={d.device}
                  valueText={`${d.sessions}`}
                  sub={`${d.purchaseSessions} ord`}
                  pct={(d.sessions / maxDev) * 100}
                  color="var(--os-accent)"
                />
              ))}
            </div>
          </div>

          <div className="os-card overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[680px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--os-border)] text-[10px] uppercase tracking-wider text-[var(--os-text-muted)]">
                  <th className="p-3 text-start">{isAr ? 'المصدر' : 'Source'}</th>
                  <th className="p-3 text-end">{isAr ? 'الجلسات' : 'Sessions'}</th>
                  <th className="p-3 text-end">{isAr ? 'مشاهدات' : 'Prod Views'}</th>
                  <th className="p-3 text-end">{isAr ? 'إضافة للسلة' : 'ATC'}</th>
                  <th className="p-3 text-end">{isAr ? 'Checkout' : 'Checkout'}</th>
                  <th className="p-3 text-end">{isAr ? 'شراء' : 'Orders'}</th>
                  <th className="p-3 text-end">{isAr ? 'التحويل' : 'CVR'}</th>
                  <th className="p-3 text-end">{isAr ? 'الإيراد' : 'Revenue'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--os-border)]">
                {sources.map((s) => {
                  const cvr = s.sessions > 0 ? ((s.purchaseSessions / s.sessions) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={s.source} className="hover:bg-[var(--os-card-strong)]">
                      <td className="p-3 font-semibold capitalize text-[var(--os-text)]">
                        {s.source}
                        <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-[var(--os-border)]">
                          <div className="h-full bg-[var(--os-info)]" style={{ width: `${(s.sessions / maxSess) * 100}%` }} />
                        </div>
                      </td>
                      <td className="p-3 text-end font-mono font-bold text-[var(--os-text)]">{s.sessions}</td>
                      <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{s.productViews}</td>
                      <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{s.addToCartSessions}</td>
                      <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{s.checkoutSessions}</td>
                      <td className="p-3 text-end font-mono font-bold text-[var(--os-success)]">{s.purchaseSessions}</td>
                      <td className="p-3 text-end font-mono text-[var(--os-info)]">{cvr}%</td>
                      <td className="p-3 text-end font-mono text-[var(--os-text)]">{fmtLE(s.revenue, finHidden)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
