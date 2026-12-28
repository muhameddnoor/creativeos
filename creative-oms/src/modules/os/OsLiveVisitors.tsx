import React, { useEffect } from 'react';
import { Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { fmtLE } from '../../lib/creativeOs';

export const OsLiveVisitors: React.FC = () => {
  const { lang, osData, osLoading, refreshOsAnalytics, canSeeFinancials } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);
  const sessions = osData?.abandonment?.activeSessions || [];

  // Lightweight 15s heartbeat only while Live page is open and tab visible
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') refreshOsAnalytics();
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const DevIcon = (d: string) =>
    d === 'mobile' ? <Smartphone className="h-3.5 w-3.5" /> : d === 'tablet' ? <Tablet className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--os-text)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--os-success)] shadow-[0_0_10px_#22C55E]" />
            {isAr ? `الزوار النشطون الآن (${sessions.length})` : `Active Visitors Now (${sessions.length})`}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'جلسات مجهولة الهوية خلال آخر 5 دقائق — بدون بصمة جهاز أو بيانات شخصية. تتحدث كل 15 ثانية.'
              : 'Anonymous sessions active in the last 5 min — zero fingerprinting or PII. Refreshes every 15s.'}
          </p>
        </div>
        <button onClick={refreshOsAnalytics} className="os-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold">
          <RefreshCw className={`h-3.5 w-3.5 ${osLoading ? 'animate-spin' : ''}`} />
          {isAr ? 'تحديث الآن' : 'Refresh'}
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="os-card rounded-2xl p-10 text-center">
          <div className="mx-auto mb-2 h-2.5 w-2.5 rounded-full bg-[var(--os-text-muted)]" />
          <p className="text-sm font-semibold text-[var(--os-text)]">
            {isAr ? 'لا يوجد زوار نشطون مسجلون حالياً' : 'No active tracked sessions right now'}
          </p>
          <p className="mt-1 text-xs text-[var(--os-text-muted)]">
            {isAr
              ? 'تأكد من ربط سكربت التتبع بمتجر العملاء أو شغّل محاكي الاختبار من الإعدادات.'
              : 'Attach the tracker snippet from Settings or run the safe test simulator.'}
          </p>
        </div>
      ) : (
        <div className="os-card overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[740px] text-start text-xs">
            <thead>
              <tr className="border-b border-[var(--os-border)] text-[10px] uppercase tracking-wider text-[var(--os-text-muted)]">
                <th className="p-3 text-start">{isAr ? 'الجلسة' : 'Session'}</th>
                <th className="p-3 text-start">{isAr ? 'الصفحة / المنتج' : 'Page / Product'}</th>
                <th className="p-3 text-start">{isAr ? 'المرحلة' : 'Stage'}</th>
                <th className="p-3 text-start">{isAr ? 'المصدر' : 'Source'}</th>
                <th className="p-3 text-start">{isAr ? 'الجهاز' : 'Device'}</th>
                <th className="p-3 text-start">{isAr ? 'المحافظة' : 'Region'}</th>
                <th className="p-3 text-end">{isAr ? 'المدة' : 'Duration'}</th>
                <th className="p-3 text-end">{isAr ? 'السلة' : 'Cart'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--os-border)]">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-[var(--os-card-strong)]">
                  <td className="p-3 font-mono text-[11px] text-[var(--os-text-secondary)]">
                    {s.id}
                    {s.isTest && (
                      <span className="ms-1.5 rounded bg-[var(--os-warning)]/20 px-1 py-0.5 text-[9px] font-bold text-[var(--os-warning)]">
                        TEST
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-[var(--os-text)]">{s.productName || s.page}</div>
                    <div className="font-mono text-[10px] text-[var(--os-text-muted)]">{s.page}</div>
                  </td>
                  <td className="p-3">
                    <span className="rounded-md bg-[var(--os-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--os-text)]">
                      {s.stage}
                    </span>
                  </td>
                  <td className="p-3 capitalize text-[var(--os-text-secondary)]">{s.source}</td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-1 capitalize text-[var(--os-text-secondary)]">
                      {DevIcon(s.device)} {s.device}
                    </span>
                  </td>
                  <td className="p-3 text-[var(--os-text-secondary)]">{s.governorate || 'Unknown'}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">
                    {s.durationSec >= 60 ? `${Math.floor(s.durationSec / 60)}m ${s.durationSec % 60}s` : `${s.durationSec}s`}
                  </td>
                  <td className="p-3 text-end font-mono font-semibold text-[var(--os-text)]">
                    {s.cartCount > 0 ? `${s.cartCount} (${fmtLE(s.cartValue, finHidden)})` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
