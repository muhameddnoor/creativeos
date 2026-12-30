import React, { useEffect, useState } from 'react';
import { Printer, X, Download, AlertTriangle, RotateCcw } from 'lucide-react';
import { Order } from '../types/oms';
import { getDisplayFullAddress, hasLegacyStructuredAddress } from '../lib/address';
import { buildTrackingUrl, generateQrDataUrl, generateShippingLabelsPdf } from '../lib/shippingLabel';
import { useOms } from '../context/OmsContext';

interface WaybillModalProps {
  orders: Order[];
  isAr: boolean;
  onClose: () => void;
  isReprint?: boolean;
}

export const WaybillModal: React.FC<WaybillModalProps> = ({ orders, isAr, onClose, isReprint = false }) => {
  const { recordLabelPrint, notify } = useOms();
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [pdfBusy, setPdfBusy] = useState(false);

  const validOrders = orders.filter((o) => Boolean((o.trackingCode || '').trim()));
  const skippedCount = orders.length - validOrders.length;

  useEffect(() => {
    let active = true;
    (async () => {
      const next: Record<string, string> = {};
      for (const ord of validOrders) {
        const url = buildTrackingUrl(ord);
        try {
          next[ord.id] = await generateQrDataUrl(url, 240);
        } catch { /* ignore */ }
      }
      if (active) setQrMap(next);
    })();
    return () => { active = false; };
  }, [validOrders.map((o) => `${o.id}:${o.trackingCode || ''}`).join('|')]);

  if (!orders.length) return null;

  const handlePrint = async () => {
    if (!validOrders.length) return;
    window.print();
    await recordLabelPrint(validOrders, isReprint ? 'REPRINT' : 'PRINT');
  };

  const handleDownloadPdf = async () => {
    if (!validOrders.length) return;
    setPdfBusy(true);
    try {
      const file = await generateShippingLabelsPdf(validOrders);
      await recordLabelPrint(validOrders, 'PDF');
      notify(isAr ? `✓ تم تحميل ملف البوليصة (${file})` : `✓ Downloaded ${file}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'PDF generation failed');
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-900/55 backdrop-blur-md">
      {/* Toolbar (hidden during print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3.5">
        <div>
          <h3 className="text-sm font-bold text-[#0b0d10]">
            {isAr
              ? `بوالص الشحن الحرارية 100×150mm (${validOrders.length})`
              : `CREATIVE® 100×150mm Thermal Labels (${validOrders.length})`}
          </h3>
          <p className="text-[11px] text-zinc-500">
            {isAr
              ? 'مقاس إلزامي 100×150 مم (Thermal Portrait) مع QR حقيقي قابل للمسح لكل أوردر.'
              : 'Exact 100×150mm Portrait thermal layout with unique scannable QR per order.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!validOrders.length || pdfBusy}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0b0d10] hover:bg-slate-100 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {pdfBusy ? (isAr ? 'جاري التجهيز...' : 'Generating...') : (isAr ? 'تحميل PDF (10×15)' : 'Download PDF')}
          </button>
          <button
            type="button"
            disabled={!validOrders.length}
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {isReprint ? <RotateCcw className="h-4 w-4" /> : <Printer className="h-4 w-4" />}
            {isReprint ? (isAr ? 'إعادة طباعة البوليصة' : 'Reprint Label') : (isAr ? 'طباعة البوليصة' : 'Print Shipping Label')}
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

      {/* Warning if orders lack real AWB */}
      {skippedCount > 0 && (
        <div className="no-print mx-auto mt-4 flex max-w-[440px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {isAr
              ? `تم استبعاد ${skippedCount} طلب لعدم وجود رقم تتبع (AWB) حقيقي من شركة الشحن.`
              : `Skipped ${skippedCount} order(s) without a real courier AWB / tracking number.`}
          </span>
        </div>
      )}

      {/* Scrollable Preview Sheet */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 waybill-print-root">
        {!validOrders.length ? (
          <div className="no-print mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-zinc-700">
            {isAr
              ? 'لا توجد بوالص جاهزة للطباعة — أنشئ الشحنة عبر شركة الشحن أولاً للحصول على رقم AWB حقيقي.'
              : 'No labels ready — dispatch shipment via courier first to obtain a real AWB.'}
          </div>
        ) : (
          <div className="mx-auto flex max-w-[100mm] flex-col gap-6 waybill-stack">
            {validOrders.map((ord) => {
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
                    addr.country && addr.country !== 'Egypt' ? addr.country : '',
                  ].filter(Boolean).join(' — ')
                : [addr.governorate, addr.country && addr.country !== 'Egypt' ? addr.country : ''].filter(Boolean).join(' — ');
              const isCod = ord.codAmount > 0;
              const awb = (ord.trackingCode || '').trim();
              const billNo = ord.shippingLabel?.billNumber || `BILL-${ord.orderNumber.replace(/^CR-?/i, '')}`;
              const qrSrc = qrMap[ord.id];
              const trackUrl = buildTrackingUrl(ord);

              return (
                <article
                  key={ord.id}
                  dir="ltr"
                  className="waybill-label flex flex-col justify-between border-2 border-black bg-white p-3.5 text-black shadow-2xl"
                >
                  <div>
                    {/* 1-3. CREATIVE® Logo + Instagram + Phone */}
                    <div className="flex items-start justify-between border-b-2 border-black pb-2">
                      <div>
                        <div className="text-xl font-black tracking-[0.14em] leading-none">CREATIVE®</div>
                        <div className="mt-1 text-[9.5px] font-bold tracking-wider text-black">
                          @CREATIVESTORE_EG · 01027078745
                        </div>
                      </div>
                      <span className="inline-block bg-black px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                        {ord.shippingAddress.governorate || 'EGYPT'}
                      </span>
                    </div>

                    {/* 4-6. Real Scannable QR + Large Tracking Number + Bill Number & Date */}
                    <div className="flex items-center gap-3 border-b-2 border-black py-2">
                      <a
                        href={trackUrl}
                        target="_blank"
                        rel="noreferrer"
                        title={trackUrl}
                        className="shrink-0 border border-black p-0.5"
                      >
                        {qrSrc ? (
                          <img src={qrSrc} alt={`QR ${awb}`} className="h-[74px] w-[74px] block" />
                        ) : (
                          <div className="flex h-[74px] w-[74px] items-center justify-center font-mono text-[9px]">QR</div>
                        )}
                      </a>
                      <div className="min-w-0 flex-1">
                        <div className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-600">
                          TRACKING NUMBER ({ord.courier || 'QP'})
                        </div>
                        <div className="truncate font-mono text-lg font-black tracking-wider leading-tight">
                          {awb}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-[9.5px] font-bold">
                          <span>BILL: {billNo}</span>
                          <span>DATE: {dateStr}</span>
                        </div>
                      </div>
                    </div>

                    {/* 7. SHIP TO */}
                    <div className="border-b-2 border-black py-2">
                      <div className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-600">SHIP TO:</div>
                      <div className="mt-0.5 text-sm font-black leading-tight">{ord.customerName}</div>
                      <div className="mt-0.5 font-mono text-xs font-extrabold">{ord.phone}</div>
                      <div className="mt-0.5 text-[10.5px] font-semibold leading-snug text-zinc-900">
                        {regionLine || '—'}
                        {addrLine && <div className="mt-0.5 whitespace-pre-line">{addrLine}</div>}
                        {isLegacy && addr.landmark ? <div className="mt-0.5">Landmark: {addr.landmark}</div> : null}
                      </div>
                    </div>

                    {/* 8. SHIPMENT CONTENTS */}
                    <div className="border-b border-black py-1.5">
                      <div className="mb-0.5 flex justify-between text-[8.5px] font-bold uppercase tracking-widest text-zinc-600">
                        <span>SHIPMENT CONTENTS</span>
                        <span>TOTAL: {totalQty} PCS</span>
                      </div>
                      <table className="w-full text-[10px]">
                        <tbody>
                          {ord.items.slice(0, 5).map((it) => (
                            <tr key={it.id} className="border-b border-zinc-200 last:border-none">
                              <td className="py-0.5 font-semibold">{it.name}</td>
                              <td className="py-0.5 text-center font-mono font-bold">{it.size}</td>
                              <td className="py-0.5 text-right font-mono font-bold">×{it.qty}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* 9. NOTES */}
                    <div className="py-1.5 text-[9.5px]">
                      <div className="font-bold uppercase tracking-wider text-zinc-600">
                        NOTES · ORDER #{ord.orderNumber}
                      </div>
                      <div className="mt-0.5 font-medium leading-tight text-zinc-900 whitespace-pre-line">
                        {[ord.notes, ord.trackingNote].filter(Boolean).join(' | ') || 'Open & inspect allowed before paying'}
                      </div>
                    </div>
                  </div>

                  {/* 10. COLLECT ON DELIVERY (COD) */}
                  <div>
                    <div className={`flex items-center justify-between border-2 border-black px-2.5 py-1.5 ${isCod ? 'bg-zinc-100' : 'bg-black text-white'}`}>
                      <div>
                        <div className="text-[8.5px] font-bold uppercase tracking-widest">
                          {isCod ? 'COLLECT ON DELIVERY (COD)' : 'PREPAID'}
                        </div>
                        <div className="font-mono text-[9px]">{ord.paymentMethod}</div>
                      </div>
                      <div className="font-mono text-xl font-black">
                        {isCod ? `LE ${ord.codAmount.toLocaleString()}` : 'LE 0'}
                      </div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-zinc-700">
                      <span>✓ Open &amp; inspect allowed</span>
                      <span>10-Day Size Exchange</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
