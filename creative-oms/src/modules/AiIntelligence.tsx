import React, { useState } from 'react';
import { Sparkles, ShieldAlert, Check } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const AiIntelligence: React.FC = () => {
  const { orders, lang, notify } = useOms();
  const isAr = lang === 'ar';
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const findings = [
    ...orders
      .filter((o) => !o.addressVerified)
      .map((o) => ({
        id: `ai-addr-${o.id}`,
        orderNumber: o.orderNumber,
        risk: 'HIGH' as const,
        title: isAr ? 'عنوان ناقص قبل الإنتاج' : 'Incomplete Shipping Address',
        detail: isAr ? `الطلب ${o.orderNumber} ينقصه رقم الشارع أو العمارة. يُنصح بإرسال رسالة تأكيد واتساب قبل التصنيع.` : `Order ${o.orderNumber} is missing street or building number. Recommend WhatsApp verification before manufacturing.`,
      })),
    ...orders
      .filter((o) => o.paymentMethod === 'COD' && o.total >= 1000 && o.depositAmount === 0)
      .map((o) => ({
        id: `ai-cod-${o.id}`,
        orderNumber: o.orderNumber,
        risk: 'MEDIUM' as const,
        title: isAr ? 'خطر إلغاء COD بدون مقدم 25%' : 'Unverified COD Cancellation Risk',
        detail: isAr ? `الطلب ${o.orderNumber} بقيمة LE ${o.total} بدون مقدم. اقترح تحويل 25% (LE ${Math.round(o.total * 0.25)}) عبر InstaPay.` : `Order ${o.orderNumber} (LE ${o.total}) has 0 deposit. Suggest 25% (LE ${Math.round(o.total * 0.25)}) deposit via InstaPay.`,
      })),
  ];

  const approve = (id: string) => {
    setApprovedIds((prev) => [...prev, id]);
    notify(isAr ? 'تم اعتماد التوصية يدوياً (لا تنفيذ تلقائي بدون موافقة بشرية)' : 'Recommendation approved manually (human-in-the-loop)');
  };

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-900/10 p-2.5 text-[#0b0d10]"><Sparkles className="h-5 w-5" /></div>
          <div>
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز الذكاء والتحليل (Gemini AI Proxy)' : 'AI Order Intelligence'}</h3>
            <p className="text-xs text-zinc-500">
              {isAr ? 'مهيّأ للربط بـ GEMINI_API_KEY على السيرفر فقط — الموافقة البشرية إلزامية قبل أي إجراء.' : 'Server-side GEMINI_API_KEY architecture — mandatory human approval before any action.'}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[10px] text-amber-800">
          GEMINI_API_KEY: AWAITING_CREDENTIALS
        </span>
      </div>

      <div className="grid gap-3">
        {findings.map((f) => {
          const done = approvedIds.includes(f.id);
          return (
            <div key={f.id} className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldAlert className={`h-4 w-4 ${f.risk === 'HIGH' ? 'text-[#d92d20]' : 'text-amber-700'}`} />
                  <strong className="text-sm text-[#0b0d10]">{f.title}</strong>
                  <span className="font-mono text-xs text-[#0b0d10]">{f.orderNumber}</span>
                </div>
                <p className="text-xs text-zinc-500">{f.detail}</p>
              </div>
              <button
                disabled={done}
                onClick={() => approve(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${done ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#0b0d10] text-white hover:bg-zinc-800'}`}
              >
                <Check className="h-3.5 w-3.5" /> {done ? (isAr ? 'تم الاعتماد' : 'Approved') : (isAr ? 'موافقة بشرية' : 'Human Approve')}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
