import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, lang } = useOms();
  const isAr = lang === 'ar';

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#0b0d10]" />
          <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'سجل التدقيق غير القابل للتعديل (Audit Logs)' : 'Immutable Audit Logs'}</h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] text-emerald-700">
          <Lock className="h-3 w-3" /> APPEND-ONLY
        </span>
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[760px] text-start text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-zinc-500">
              <th className="px-4 py-3 text-start">{isAr ? 'الوقت' : 'Timestamp'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'المنفّذ' : 'Actor'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'الإجراء' : 'Action'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'الكيان' : 'Entity'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'التفاصيل' : 'Details'}</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id} className="border-b border-slate-200/70 last:border-none">
                <td className="px-4 py-3 font-mono text-zinc-500 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <strong className="text-[#0b0d10]">{log.actorName}</strong>
                  <span className="ms-1.5 rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[9px] text-slate-700">{log.actorRole}</span>
                </td>
                <td className="px-4 py-3 font-mono text-[#0b0d10]">{log.action}</td>
                <td className="px-4 py-3 font-mono text-zinc-700">{log.entityType} · {log.entityId}</td>
                <td className="px-4 py-3 text-zinc-700">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
