import React from 'react';
import { Printer, X } from 'lucide-react';
import { Order } from '../types/oms';
import { getDisplayFullAddress, hasLegacyStructuredAddress } from '../lib/address';

interface WaybillModalProps {
  orders: Order[];
  isAr: boolean;
  onClose: () => void;
}

/** Deterministic SVG barcode bars from any order code */
const BarcodeSvg: React.FC<{ code: string }> = ({ code }) => {
  const clean = (code || 'CR-0000').toUpperCase();
  const bars: number[] = [2, 1, 2, 1];
  for (let i = 0; i < clean.length; i++) {
    const ch = clean.charCodeAt(i);
    bars.push((ch % 3) + 1, ((ch >> 2) % 2) + 1, ((ch >> 3) % 3) + 1, 1);
  }
  bars.push(2, 1, 2);

  let x = 4;
  const rects: React.ReactNode[] = [];
  bars.forEach((w, idx) => {
    const px = w * 2.2;
    if (idx % 2 === 0) {
      rects.push(<rect key={idx} x={x} y={2} width={px} height={38} fill="#000" />);
    }
    x += px;
  });

  return (
    <svg viewBox={`0 0 ${Math.ceil(x + 4)} 42`} className="h-11 w-full max-w-[260px]" preserveAspectRatio="none" aria-label={`Barcode ${clean}`}>
      {rects}
    </svg>
  );
};

export const WaybillModal: React.FC<WaybillModalProps> = ({ orders, isAr, onClose }) => {
  if (!orders.length) return null;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-900/45 backdrop-blur-md">
      {/* Toolbar (hidden during print) */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-3.5">
        <div>
          <h3 className="text-sm font-bold text-[#0b0d10]">
            {isAr ? `معاينة وطباعة بوالص الشحن (${orders.length})` : `Shipping Waybills Preview (${orders.length})`}
          </h3>
          <p className="text-[11px] text-zinc-500">
            {isAr ? 'مقاس A6 حراري جاهز للطباعة الفردية أو المجمّعة (Thermal / PDF).' : 'A6 thermal-ready layout — single or bulk print.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
          >
            <Printer className="h-4 w-4" />
            {isAr ? 'طباعة الآن' : 'Print Now'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-slate-100 p-2 text-zinc-600 hover:text-[#0b0d10]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Preview Sheet */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 waybill-print-root">
        <div className="mx-auto flex max-w-[440px] flex-col gap-6 waybill-stack">
          {orders.map((ord) => {
            const totalQty = ord.items.reduce((s, it) => s + it.qty, 0);
            const dateStr = ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-GB') : '';
            const addr = ord.shippingAddress;
            const isLegacy = hasLegacyStructuredAddress(addr);
            const fullAddr = getDisplayFullAddress(addr);
            const addrLine = isLegacy
              ? [
                  addr.street,
                  addr.building ? `Bldg ${addr.building}` : '',
                  addr.floor ? `Fl ${addr.floor}` : '',
                  addr.apartment ? `Apt ${addr.apartment}` : '',
                ].filter(Boolean).join(' · ')
              : fullAddr;
            const regionLine = isLegacy
              ? [
                  addr.governorate,
                  addr.city && addr.city !== addr.area ? addr.city : '',
                  addr.area,
                  addr.postalCode ? `ZIP ${addr.postalCode}` : '',
                  addr.country && addr.country !== 'Egypt' ? addr.country : '',
                ].filter(Boolean).join(' — ')
              : [addr.governorate, addr.country && addr.country !== 'Egypt' ? addr.country : ''].filter(Boolean).join(' — ');
            const isCod = ord.codAmount > 0;

            return (
              <article
                key={ord.id}
                dir="ltr"
                className="waybill-label rounded-lg border-2 border-black bg-white p-4 text-black shadow-2xl"
              >
                {/* Header */}
                <div className="flex items-start justify-between border-b-2 border-black pb-2.5">
                  <div>
                    <div className="text-xl font-black tracking-[0.14em]">CREATIVE®</div>
                    <div className="text-[10px] font-semibold tracking-wider text-zinc-600">@CREATIVESTORE_EG · 01027078745</div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-black px-2 py-0.5 text-[11px] font-extrabold uppercase text-white">
                      {ord.shippingAddress.governorate || 'EGYPT'}
                    </span>
                    <div className="mt-1 font-mono text-[10px] text-zinc-600">{dateStr}</div>
                  </div>
                </div>

                {/* Barcode + Order # */}
                <div className="flex flex-col items-center border-b border-dashed border-black py-2.5">
                  <BarcodeSvg code={ord.trackingCode || ord.orderNumber} />
                  <div className="mt-1 font-mono text-sm font-black tracking-[0.18em]">
                    {ord.orderNumber}
                    {ord.trackingCode ? ` · ${ord.trackingCode}` : ''}
                  </div>
                </div>

                {/* Recipient */}
                <div className="border-b-2 border-black py-2.5">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">SHIP TO / المستلم</div>
                  <div className="mt-0.5 text-base font-black leading-tight">{ord.customerName}</div>
                  <div className="mt-0.5 font-mono text-sm font-extrabold">{ord.phone}</div>
                  <div className="mt-1 text-xs font-semibold leading-snug text-zinc-800">
                    {regionLine || '—'}
                    {addrLine && <div className="mt-0.5 whitespace-pre-line">{addrLine}</div>}
                    {isLegacy && addr.landmark ? <div className="mt-0.5">Landmark: {addr.landmark}</div> : null}
                    {ord.notes ? <div className="mt-1 rounded bg-zinc-100 px-1.5 py-1 text-[10px] font-medium whitespace-pre-line">Notes: {ord.notes}</div> : null}
                  </div>
                </div>

                {/* Items Table */}
                <div className="border-b border-black py-2">
                  <div className="mb-1 flex justify-between text-[9px] font-bold uppercase tracking-widest text-zinc-500">
                    <span>CONTENTS / المحتويات</span>
                    <span>{totalQty} PCS</span>
                  </div>
                  <table className="w-full text-[11px]">
                    <tbody>
                      {ord.items.map((it) => (
                        <tr key={it.id} className="border-b border-zinc-200 last:border-none">
                          <td className="py-1 font-semibold">{it.name}</td>
                          <td className="py-1 text-center font-mono font-bold">{it.size}</td>
                          <td className="py-1 text-right font-mono font-bold">×{it.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* COD Box */}
                <div className={`mt-2.5 flex items-center justify-between rounded border-2 border-black px-3 py-2 ${isCod ? 'bg-zinc-100' : 'bg-black text-white'}`}>
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-widest opacity-80">
                      {isCod ? 'COLLECT ON DELIVERY / التحصيل' : 'PAYMENT STATUS'}
                    </div>
                    <div className="font-mono text-[10px] opacity-80">{ord.paymentMethod}</div>
                  </div>
                  <div className="font-mono text-xl font-black">
                    {isCod ? `LE ${ord.codAmount.toLocaleString()}` : 'PREPAID · LE 0'}
                  </div>
                </div>

                {/* Footer Policy */}
                <div className="mt-2.5 flex items-center justify-between text-[9px] font-semibold text-zinc-600">
                  <span>✓ Open &amp; inspect allowed before paying</span>
                  <span>10-Day Size Exchange</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
