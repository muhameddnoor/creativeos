import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const NotificationsCenter: React.FC = () => {
  const { notifications, lang, markNotificationRead, markAllNotificationsRead, setSelectedOrderId } = useOms();
  const isAr = lang === 'ar';

  const sevCls: Record<string, string> = {
    info: 'border-sky-400/25 bg-sky-500/10 text-sky-800',
    warning: 'border-amber-400/25 bg-amber-50 text-amber-800',
    danger: 'border-rose-400/25 bg-rose-50 text-rose-800',
    success: 'border-emerald-400/25 bg-emerald-50 text-emerald-800',
  };

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#0b0d10]" />
          <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز الإشعارات الداخلي' : 'Notifications Center'}</h3>
        </div>
        <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-zinc-800 hover:bg-slate-200/80">
          <CheckCheck className="h-3.5 w-3.5" /> {isAr ? 'تحديد الكل كمقروء' : 'Mark All Read'}
        </button>
      </div>

      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => { markNotificationRead(n.id); if (n.orderId) setSelectedOrderId(n.orderId); }}
            className={`glass-card flex cursor-pointer items-start justify-between gap-4 rounded-2xl p-4 transition hover:border-[#0b0d10]/50 ${n.read ? 'opacity-60' : ''}`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {!n.read && <span className="h-2 w-2 rounded-full bg-[#0b0d10]" />}
                <strong className="text-sm text-[#0b0d10]">{isAr ? n.titleAr : n.title}</strong>
                <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${sevCls[n.severity]}`}>{n.severity.toUpperCase()}</span>
              </div>
              <p className="text-xs text-zinc-500">{isAr ? n.bodyAr : n.body}</p>
            </div>
            <span className="font-mono text-[10px] text-zinc-500">{new Date(n.createdAt).toLocaleTimeString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
