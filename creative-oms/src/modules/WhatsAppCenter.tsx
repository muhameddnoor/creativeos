import React, { useEffect, useState } from 'react';
import { MessageSquare, Lock, CheckCircle2, RefreshCw } from 'lucide-react';
import { useOms } from '../context/OmsContext';

interface WaLogEntry {
  direction: 'inbound' | 'outbound' | 'outbound_failed' | 'status';
  from?: string;
  to?: string;
  orderNumber?: string;
  text?: string;
  status?: string;
  error?: string;
  ts: string;
}

export const WhatsAppCenter: React.FC = () => {
  const { lang } = useOms();
  const isAr = lang === 'ar';
  const [configured, setConfigured] = useState(false);
  const [hasVerify, setHasVerify] = useState(false);
  const [messages, setMessages] = useState<WaLogEntry[]>([]);

  const load = async () => {
    try {
      const [st, lg] = await Promise.all([
        fetch('/api/whatsapp/status').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/whatsapp/messages').then((r) => (r.ok ? r.json() : null)),
      ]);
      if (st) {
        setConfigured(Boolean(st.configured));
        setHasVerify(Boolean(st.hasVerifyToken));
      }
      if (lg && Array.isArray(lg.messages)) setMessages(lg.messages);
    } catch { /* ignore */ }
  };

  useEffect(() => { load(); }, []);

  const templates = [
    { name: 'address_confirm_eg', desc: isAr ? 'طلب تأكيد العنوان ورقم العمارة والشقة' : 'Request building & apartment confirmation' },
    { name: 'deposit_25_instapay', desc: isAr ? 'رابط دفع مقدم 25% عبر InstaPay / فودافون كاش' : 'Send 25% deposit transfer instructions' },
    { name: 'delivery_no_answer', desc: isAr ? 'إعادة جدولة التوصيل بعد عدم رد العميل' : 'Reschedule missed delivery attempt' },
    { name: 'order_dispatched_enjad', desc: isAr ? 'إشعار الشحن مع رقم بوليصة Enjad' : 'Notify shipment with Enjad AWB tracking' },
  ];

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><MessageSquare className="h-5 w-5" /></div>
          <div>
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز واتساب (Meta Cloud API + Webhook)' : 'WhatsApp Cloud API Center'}</h3>
            <p className="text-xs text-zinc-500">
              {configured
                ? (isAr ? 'متصل بـ Meta Cloud API — الإرسال المباشر من الطلبات مفعّل.' : 'Connected to Meta Cloud API — direct send enabled.')
                : (isAr ? 'أضف WHATSAPP_ACCESS_TOKEN و WHATSAPP_PHONE_NUMBER_ID لتفعيل الإرسال المباشر.' : 'Add WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID to enable direct send.')}
            </p>
            <div className="mt-1 font-mono text-[10px] text-zinc-500">
              Webhook: <code>/api/webhooks/whatsapp</code> · Verify Token: {hasVerify ? 'SET ✓' : 'NOT SET'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="rounded-xl border border-slate-200 bg-slate-100 p-2 text-zinc-700 hover:bg-slate-200" title="Refresh">
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          {configured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> CONNECTED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[10px] text-amber-800">
              <Lock className="h-3 w-3" /> AWAITING_CREDENTIALS
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {templates.map((tpl) => (
          <div key={tpl.name} className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <code className="text-xs font-semibold text-[#0b0d10]">{tpl.name}</code>
              <span className="rounded bg-slate-200/70 px-2 py-0.5 font-mono text-[10px] text-zinc-500">TEMPLATE</span>
            </div>
            <p className="mt-2 text-xs text-zinc-700">{tpl.desc}</p>
          </div>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="glass-card rounded-2xl p-4 space-y-2">
          <h4 className="text-xs font-semibold text-[#0b0d10]">{isAr ? 'سجل رسائل الـ Webhook الأخيرة' : 'Recent Webhook & Outbound Logs'}</h4>
          <div className="space-y-1.5 max-h-60 overflow-y-auto">
            {messages.map((m, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] font-bold uppercase text-emerald-700">{m.direction}</span>
                  <span className="mx-2 font-mono text-zinc-700">{m.from || m.to}</span>
                  {m.orderNumber && <span className="me-2 font-mono text-[10px] text-zinc-500">({m.orderNumber})</span>}
                  <span className="truncate text-zinc-600">{m.text || m.status || m.error}</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">{new Date(m.ts).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
