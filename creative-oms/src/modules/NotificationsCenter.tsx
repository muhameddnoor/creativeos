import React, { useState } from 'react';
import { Bell, BellRing, CheckCheck, Volume2 } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const NotificationsCenter: React.FC = () => {
  const {
    notifications,
    lang,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedOrderId,
    browserAlertsEnabled,
    setBrowserAlertsEnabled,
    playOrderSound,
    notify,
  } = useOms();
  const isAr = lang === 'ar';
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const handleEnablePush = async () => {
    if (typeof Notification === 'undefined') {
      notify(isAr ? 'المتصفح لا يدعم إشعارات سطح المكتب' : 'Browser notifications not supported');
      return;
    }
    if (browserAlertsEnabled && perm === 'granted') {
      setBrowserAlertsEnabled(false);
      notify(isAr ? 'تم إيقاف إشعارات المتصفح' : 'Browser alerts paused');
      return;
    }
    let nextPerm = Notification.permission;
    if (nextPerm === 'default') {
      try {
        nextPerm = await Notification.requestPermission();
        setPerm(nextPerm);
      } catch { /* ignore */ }
    }
    if (nextPerm === 'granted') {
      setBrowserAlertsEnabled(true);
      playOrderSound();
      notify(isAr ? 'تم تفعيل الإشعارات الفورية لكل طلب جديد ✓' : 'Live alerts enabled for every new order ✓');
      try {
        new Notification(isAr ? 'CREATIVE OS — الإشعارات مفعلة ✓' : 'CREATIVE OS — Alerts Active ✓', {
          body: isAr ? 'سيصلك إشعار فوري وصوت تنبيه مع كل طلب جديد من المتجر' : 'You will hear a sound and get a notification on every new storefront order',
          tag: 'cr-alerts-test',
        });
      } catch { /* ignore */ }
    } else {
      notify(isAr ? 'يرجى السماح بالإشعارات من إعدادات المتصفح' : 'Please allow notifications in browser settings');
    }
  };

  const sevCls: Record<string, string> = {
    info: 'border-sky-400/25 bg-sky-500/10 text-sky-800',
    warning: 'border-amber-400/25 bg-amber-50 text-amber-800',
    danger: 'border-rose-400/25 bg-rose-50 text-rose-800',
    success: 'border-emerald-400/25 bg-emerald-50 text-emerald-800',
  };

  const isPushActive = browserAlertsEnabled && perm === 'granted';

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#0b0d10]" />
          <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز الإشعارات الداخلي' : 'Notifications Center'}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              playOrderSound();
              notify(isAr ? '🔊 تم تشغيل صوت الطلب الجديد' : '🔊 Played new order sound');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-slate-200/80"
          >
            <Volume2 className="h-3.5 w-3.5" /> {isAr ? 'تجربة الصوت' : 'Test Sound'}
          </button>
          <button
            onClick={handleEnablePush}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isPushActive
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700'
                : 'border-[#0b0d10] bg-[#0b0d10] text-white hover:opacity-90'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            {isPushActive
              ? (isAr ? 'إشعارات الطلبات الجديدة: مفعلة ✓' : 'New Order Alerts: ON ✓')
              : (isAr ? 'تفعيل إشعار لكل طلب جديد' : 'Enable New Order Alerts')}
          </button>
          <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-zinc-800 hover:bg-slate-200/80">
            <CheckCheck className="h-3.5 w-3.5" /> {isAr ? 'تحديد الكل كمقروء' : 'Mark All Read'}
          </button>
        </div>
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
