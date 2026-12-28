import React from 'react';
import { Plug, ShieldCheck, Database } from 'lucide-react';
import { INTEGRATIONS_REGISTRY } from '../data/mockSeed';
import { useOms } from '../context/OmsContext';

export const SettingsRegistry: React.FC = () => {
  const { lang, mode, showDemoData, setShowDemoData } = useOms();
  const isAr = lang === 'ar';

  return (
    <div className="space-y-5">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-900/10 p-2.5 text-[#0b0d10]"><Database className="h-5 w-5" /></div>
          <div>
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'وضع قاعدة البيانات وفصل التجارب' : 'Database Mode & Demo Isolation'}</h3>
            <p className="text-xs text-zinc-500">
              {isAr ? `الوضع الحالي: ${mode} — لا توجد أي مفاتيح سرية مخزّنة في الواجهة.` : `Active mode: ${mode} — zero API secrets stored in frontend bundle.`}
            </p>
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-zinc-800">
          <input type="checkbox" checked={showDemoData} onChange={(e) => setShowDemoData(e.target.checked)} className="accent-[#0b0d10]" />
          {isAr ? 'عرض بيانات التجربة (isDemo)' : 'Show isDemo records'}
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {INTEGRATIONS_REGISTRY.map((svc) => (
          <div key={svc.id} className="glass-card space-y-3 rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Plug className="h-4 w-4 text-[#0b0d10]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#0b0d10]">{isAr ? svc.nameAr : svc.name}</h4>
                  <p className="text-xs text-zinc-500">{isAr ? svc.descriptionAr : svc.description}</p>
                </div>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                svc.status === 'CONNECTED'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}>
                {svc.status}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-zinc-500 uppercase">
                <ShieldCheck className="h-3 w-3 text-[#0b0d10]" /> Server-side Environment Variables
              </div>
              <div className="flex flex-wrap gap-1.5">
                {svc.envVars.map((v) => (
                  <code key={v} className="rounded border border-slate-200 bg-slate-100/80 px-2 py-0.5 font-mono text-[10px] text-slate-700">{v}</code>
                ))}
              </div>
              <p className="mt-2 font-mono text-[10px] text-zinc-500">{svc.webhookNote}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
