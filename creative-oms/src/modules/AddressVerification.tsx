import React, { useState } from 'react';
import { MapPin, CheckCircle2, MessageCircle } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { Order, ShippingAddress } from '../types/oms';
import { getDisplayFullAddress, hasLegacyStructuredAddress } from '../lib/address';

export const AddressVerification: React.FC = () => {
  const { orders, lang, verifyOrderAddress } = useOms();
  const isAr = lang === 'ar';
  const queue = orders.filter((o) => !o.addressVerified || o.stage === '02_NEEDS_ADDRESS_CONFIRMATION');
  const [drafts, setDrafts] = useState<Record<string, ShippingAddress>>({});

  const getDraft = (o: Order): ShippingAddress => drafts[o.id] || { ...o.shippingAddress };
  const patch = (id: string, o: Order, field: keyof ShippingAddress, val: string) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...getDraft(o),
        [field]: val,
        ...(field === 'fullAddress' ? { rawAddress: val, street: val } : {}),
      },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl p-4">
        <h3 className="text-base font-semibold text-[#0b0d10]">
          {isAr ? 'طابور مراجعة وتأكيد العناوين' : 'Address Verification Queue'} ({queue.length})
        </h3>
        <p className="mt-1 text-xs text-zinc-500">
          {isAr
            ? 'لا يُسمح ببدء الإنتاج أو التأكيد النهائي قبل اكتمال المحافظة والعنوان الكامل للتوصيل.'
            : 'Orders cannot advance to confirmation or production until governorate and full delivery address are verified.'}
        </p>
      </div>

      {!queue.length && (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-emerald-700">
          {isAr ? '✓ جميع العناوين موثّقة ومكتملة!' : '✓ All addresses are verified and complete!'}
        </div>
      )}

      {queue.map((o) => {
        const d = getDraft(o);
        const waText = encodeURIComponent(
          `أهلاً ${o.customerName}، معاك فريق CREATIVE® بخصوص طلبك ${o.orderNumber}. يا ريت تأكدلنا العنوان بالتفصيل (الشارع، رقم العمارة، الدور، الشقة) عشان نبدأ تجهيز وشحن الطلب.`
        );
        return (
          <div key={o.id} className="glass-card space-y-4 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-700" />
                <strong className="font-mono text-[#0b0d10]">{o.orderNumber}</strong>
                <span className="text-sm text-zinc-700">· {o.customerName} ({o.phone})</span>
              </div>
              <a
                href={`https://wa.me/2${o.phone.replace(/^0/, '0')}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" /> {isAr ? 'تجهيز رسالة تأكيد واتساب' : 'Draft WhatsApp Confirm'}
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="oms-input" placeholder={isAr ? 'المحافظة / المدينة *' : 'Governorate / City *'} value={d.governorate || ''} onChange={(e) => patch(o.id, o, 'governorate', e.target.value)} />
              <input className="oms-input" placeholder={isAr ? 'الدولة' : 'Country'} value={d.country || 'Egypt'} onChange={(e) => patch(o.id, o, 'country', e.target.value)} />
              <textarea
                rows={3}
                className="oms-input sm:col-span-2"
                placeholder={isAr ? 'العنوان الكامل للتوصيل *' : 'Full Delivery Address * (street, building, floor, apartment, landmark)'}
                value={d.fullAddress ?? d.rawAddress ?? getDisplayFullAddress(d)}
                onChange={(e) => patch(o.id, o, 'fullAddress', e.target.value)}
              />
              {hasLegacyStructuredAddress(d) && (
                <>
                  <input className="oms-input" placeholder={isAr ? 'المدينة' : 'City'} value={d.city || ''} onChange={(e) => patch(o.id, o, 'city', e.target.value)} />
                  <input className="oms-input" placeholder={isAr ? 'الحي / المنطقة' : 'Area / District'} value={d.area || ''} onChange={(e) => patch(o.id, o, 'area', e.target.value)} />
                  <input className="oms-input" placeholder={isAr ? 'رقم العمارة' : 'Building'} value={d.building || ''} onChange={(e) => patch(o.id, o, 'building', e.target.value)} />
                  <input className="oms-input" placeholder={isAr ? 'الدور' : 'Floor'} value={d.floor || ''} onChange={(e) => patch(o.id, o, 'floor', e.target.value)} />
                  <input className="oms-input" placeholder={isAr ? 'رقم الشقة' : 'Apartment'} value={d.apartment || ''} onChange={(e) => patch(o.id, o, 'apartment', e.target.value)} />
                  <input className="oms-input" placeholder={isAr ? 'علامة مميزة' : 'Landmark'} value={d.landmark || ''} onChange={(e) => patch(o.id, o, 'landmark', e.target.value)} />
                </>
              )}
            </div>
            <button onClick={() => verifyOrderAddress(o.id, d)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
              <CheckCircle2 className="h-4 w-4" /> {isAr ? 'حفظ وتوثيق العنوان' : 'Save & Verify Address'}
            </button>
          </div>
        );
      })}
    </div>
  );
};
