import React from 'react';
import { MessageSquare, Lock } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const WhatsAppCenter: React.FC = () => {
  const { lang } = useOms();
  const isAr = lang === 'ar';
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
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز واتساب (Meta Cloud API Architecture)' : 'WhatsApp Cloud API Center'}</h3>
            <p className="text-xs text-zinc-500">
              {isAr ? 'لا يتم إرسال أي رسائل آلية قبل ربط متغيرات السيرفر.' : 'Architecture-ready — no live outbound messages sent until server credentials are provided.'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[10px] text-amber-800">
          <Lock className="h-3 w-3" /> AWAITING_CREDENTIALS
        </span>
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
    </div>
  );
};
