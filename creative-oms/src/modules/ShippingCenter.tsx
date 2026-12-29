import React, { useEffect, useState } from 'react';
import { Truck, PackageCheck, Send, Printer } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { STAGE_LABELS } from '../lib/workflow';
import { Order } from '../types/oms';
import { WaybillModal } from '../components/WaybillModal';
import { getDisplayFullAddress } from '../lib/address';

export const ShippingCenter: React.FC = () => {
  const { orders, shipments, lang, dispatchToEnjad, transitionOrderStage } = useOms();
  const isAr = lang === 'ar';
  const [waybillOrders, setWaybillOrders] = useState<Order[]>([]);
  const [qpConfigured, setQpConfigured] = useState(false);

  useEffect(() => {
    fetch('/api/qp/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.configured === 'boolean') setQpConfigured(d.configured); })
      .catch(() => {});
  }, []);

  const shipQueue = orders.filter((o) =>
    ['04_CONFIRMED', '07_PRODUCTION_DONE', '08_READY_TO_PACK', '09_READY_TO_SHIP', '10_SENT_TO_ENJAD', '11_SHIPPED'].includes(o.stage)
  );

  return (
    <div className="space-y-5">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-[#0b0d10]" />
          <div>
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز التغليف والشحن وطباعة البوالص (QP)' : 'Packing, Shipping & Waybills (QP)'}</h3>
            <p className="text-xs text-zinc-500">{isAr ? 'اطبع بوالص A6 جاهزة أو أرسل الأوردرات مباشرة لشركة QP عبر الـ API.' : 'Print thermal-ready A6 waybills or dispatch directly to QP via API.'}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {shipQueue.length > 0 && (
            <button
              type="button"
              onClick={() => setWaybillOrders(shipQueue)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              {isAr ? `طباعة كل البوالص (${shipQueue.length})` : `Print All Waybills (${shipQueue.length})`}
            </button>
          )}
          <span className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold ${
            qpConfigured
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}>
            {qpConfigured ? 'QP API: CONNECTED ✓' : 'QP API: AWAITING_CREDENTIALS'}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {shipQueue.map((o) => (
          <div key={o.id} className="glass-card space-y-3 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <strong className="font-mono text-[#0b0d10]">{o.orderNumber}</strong>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${STAGE_LABELS[o.stage].color}`}>
                {isAr ? STAGE_LABELS[o.stage].ar : STAGE_LABELS[o.stage].en}
              </span>
            </div>
            <div className="text-xs text-zinc-700">
              <div className="font-semibold text-[#0b0d10]">
                {o.customerName} · <span className="font-mono">{o.phone}</span> · {o.shippingAddress.governorate}
              </div>
              {getDisplayFullAddress(o.shippingAddress) && (
                <div className="mt-1 whitespace-pre-line text-[11px] leading-snug text-zinc-600">
                  {getDisplayFullAddress(o.shippingAddress)}
                </div>
              )}
              {o.notes && (
                <div className="mt-1 whitespace-pre-line rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-zinc-600">
                  <strong className="text-[#0b0d10]">{isAr ? 'ملاحظات:' : 'Notes:'}</strong> {o.notes}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs">
              <span className="text-zinc-500">COD</span>
              <strong className={o.codAmount > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                {o.codAmount > 0 ? `LE ${o.codAmount}` : 'PREPAID (LE 0)'}
              </strong>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setWaybillOrders([o])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <Printer className="h-3.5 w-3.5" /> {isAr ? 'طباعة البوليصة' : 'Print Waybill'}
              </button>
              {o.stage === '07_PRODUCTION_DONE' && (
                <button onClick={() => transitionOrderStage(o.id, '08_READY_TO_PACK')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-[#0b0d10] hover:bg-slate-200/80">
                  <PackageCheck className="h-3.5 w-3.5" /> {isAr ? 'جاهز للتغليف' : 'Mark Ready To Pack'}
                </button>
              )}
              {o.stage === '08_READY_TO_PACK' && (
                <button onClick={() => transitionOrderStage(o.id, '09_READY_TO_SHIP')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-[#0b0d10] hover:bg-slate-200/80">
                  <PackageCheck className="h-3.5 w-3.5" /> {isAr ? 'جاهز للشحن' : 'Mark Ready To Ship'}
                </button>
              )}
              {['04_CONFIRMED', '08_READY_TO_PACK', '09_READY_TO_SHIP'].includes(o.stage) && (
                <button onClick={() => dispatchToEnjad(o.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
                  <Send className="h-3.5 w-3.5" /> {isAr ? 'إرسال لـ QP (API)' : 'Send To QP'}
                </button>
              )}
              {o.trackingCode && <span className="self-center font-mono text-xs text-[#0b0d10]">AWB: {o.trackingCode}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl p-4">
        <h4 className="mb-3 text-xs font-semibold text-zinc-500 uppercase">{isAr ? 'سجل الشحنات (Shipments)' : 'Shipment Log'}</h4>
        <table className="w-full min-w-[540px] text-start text-xs">
          <thead><tr className="border-b border-slate-200 text-zinc-500"><th className="py-2 text-start">Order</th><th className="py-2 text-start">Carrier</th><th className="py-2 text-start">AWB</th><th className="py-2 text-start">COD</th><th className="py-2 text-start">Status</th></tr></thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s.id} className="border-b border-slate-200/70 last:border-none">
                <td className="py-2.5 font-mono text-[#0b0d10]">{s.orderNumber}</td>
                <td className="py-2.5 text-zinc-700">{s.carrier}</td>
                <td className="py-2.5 font-mono text-[#0b0d10]">{s.trackingNumber || '—'}</td>
                <td className="py-2.5 font-mono text-zinc-800">LE {s.codAmount}</td>
                <td className="py-2.5 font-mono text-zinc-700">{s.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {waybillOrders.length > 0 && (
        <WaybillModal orders={waybillOrders} isAr={isAr} onClose={() => setWaybillOrders([])} />
      )}
    </div>
  );
};
