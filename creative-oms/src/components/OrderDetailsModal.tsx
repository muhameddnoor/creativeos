import React, { useEffect, useState } from 'react';
import { X, Printer, MapPin, CheckCircle2, RotateCcw, ExternalLink, AlertTriangle, Truck, Copy, Check, Download, RefreshCw } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { ORDER_STAGES, STAGE_LABELS, getNextStage, validateStageTransition } from '../lib/workflow';
import { getDisplayFullAddress, getMissingAddressFields, getRealMapUrl, hasLegacyStructuredAddress } from '../lib/address';
import { computeShipmentHash, generateShippingLabelsPdf } from '../lib/shippingLabel';
import { ExtraOrderStatus, OrderStage } from '../types/oms';
import { WaybillModal } from './WaybillModal';

const EXTRA_LIST: ExtraOrderStatus[] = [
  'DEPOSIT_PENDING', 'DEPOSIT_PAID', 'DELIVERY_NO_ANSWER', 'CUSTOMER_REPLIED',
  'RESCHEDULE_REQUESTED', 'DELIVERY_ISSUE', 'NEEDS_REVIEW', 'CANCELLED', 'RETURNED',
];

export const OrderDetailsModal: React.FC = () => {
  const {
    orders, selectedOrderId, setSelectedOrderId, lang, notify,
    transitionOrderStage, toggleExtraStatus, toggleItemProduction, updateOrderTracking,
    generateOrderLabel, recordLabelPrint,
  } = useOms();
  const [showWaybill, setShowWaybill] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const [courier, setCourier] = useState('');
  const [trackNote, setTrackNote] = useState('');
  const [trackStage, setTrackStage] = useState<OrderStage>('01_NEW_ORDER');
  const [savingTrack, setSavingTrack] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const order = orders.find((o) => o.id === selectedOrderId);

  useEffect(() => {
    if (!order) return;
    setTrackCode(order.trackingCode || '');
    setCourier(order.courier || '');
    setTrackNote(order.trackingNote || '');
    setTrackStage(order.stage);
    setCopiedLink(false);
  }, [order?.id, order?.trackingCode, order?.courier, order?.trackingNote, order?.stage]);

  if (!order) return null;

  const isAr = lang === 'ar';
  const nextStage = getNextStage(order.stage);
  const nextCheck = nextStage ? validateStageTransition(order, nextStage) : null;
  const stageMeta = STAGE_LABELS[order.stage];
  const hasRealAwb = Boolean((order.trackingCode || '').trim());
  const hasPrintedBefore = Boolean(order.shippingLabel && order.shippingLabel.printCount > 0);
  const labelDataChanged = Boolean(order.shippingLabel && order.shippingLabel.dataHash !== computeShipmentHash(order));

  const handleOpenLabel = async () => {
    if (!hasRealAwb) {
      notify(isAr ? 'لا يوجد رقم تتبع (AWB) حقيقي — أنشئ الشحنة عبر QP أو أدخل رقم البوليصة أولاً.' : 'No real AWB yet — dispatch shipment or enter tracking code first.');
      return;
    }
    await generateOrderLabel(order.id, false);
    setShowWaybill(true);
  };

  const handleDownloadPdf = async () => {
    if (!hasRealAwb) {
      notify(isAr ? 'لا يوجد رقم تتبع (AWB) حقيقي — أنشئ الشحنة أولاً.' : 'No real AWB yet — create shipment first.');
      return;
    }
    setPdfBusy(true);
    try {
      await generateOrderLabel(order.id, false);
      const file = await generateShippingLabelsPdf([order]);
      await recordLabelPrint([order], 'PDF');
      notify(isAr ? `✓ تم تحميل PDF البوليصة (${file})` : `✓ Downloaded ${file}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'PDF failed');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSaveTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTrack(true);
    try {
      await updateOrderTracking(order.id, {
        trackingCode: trackCode,
        courier,
        trackingNote: trackNote,
        stage: trackStage,
      });
    } finally {
      setSavingTrack(false);
    }
  };

  const handleCopyTrackLink = async () => {
    const url = `${window.location.origin}/?track=${encodeURIComponent(order.orderNumber)}#support`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      notify(isAr ? 'تم نسخ رابط التتبع للعميل ✓' : 'Tracking link copied ✓');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      notify(url);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-md">
      <div className="glass-card relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-lg font-bold text-[#0b0d10]">{order.orderNumber}</span>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${stageMeta.color}`}>
                {isAr ? stageMeta.ar : stageMeta.en}
              </span>
              {order.isDemo && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] text-amber-800">
                  DEMO
                </span>
              )}
              {order.shippingLabel && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] text-emerald-700">
                  {order.shippingLabel.billNumber} · {isAr ? `طباعة ${order.shippingLabel.printCount}` : `Prints ${order.shippingLabel.printCount}`}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {order.customerName} · <span className="font-mono">{order.phone}</span> · {order.source}
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            {labelDataChanged && hasRealAwb && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await generateOrderLabel(order.id, true);
                  if (ok) notify(isAr ? '✓ تم تحديث بيانات البوليصة' : '✓ Label regenerated');
                }}
                className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <RefreshCw className="h-3.5 w-3.5" /> {isAr ? 'تحديث البوليصة' : 'Regenerate Label'}
              </button>
            )}
            <button
              type="button"
              disabled={!hasRealAwb || pdfBusy}
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b0d10] hover:bg-slate-100 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" /> {pdfBusy ? '...' : (isAr ? 'تحميل PDF' : 'Download PDF')}
            </button>
            <button
              type="button"
              disabled={!hasRealAwb}
              onClick={handleOpenLabel}
              className="flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              {hasPrintedBefore ? <RotateCcw className="h-3.5 w-3.5" /> : <Printer className="h-3.5 w-3.5" />}
              {hasPrintedBefore ? (isAr ? 'إعادة طباعة البوليصة' : 'Reprint Label') : (isAr ? 'طباعة البوليصة' : 'Print Shipping Label')}
            </button>
            <button onClick={() => setSelectedOrderId(null)} className="rounded-xl border border-slate-200 bg-slate-100 p-2 text-zinc-500 hover:text-[#0b0d10]">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        {showWaybill && <WaybillModal orders={[order]} isAr={isAr} isReprint={hasPrintedBefore} onClose={() => setShowWaybill(false)} />}

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          {/* Customer & Complete Delivery Address */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-2">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-700 uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#0b0d10]" /> {isAr ? 'بيانات التوصيل والمقاس' : 'Shipping & Fit Profile'}
            </h4>
            {(() => {
              const addr = order.shippingAddress;
              const missing = getMissingAddressFields(addr, isAr);
              const realMapUrl = getRealMapUrl(addr);
              const isLegacy = hasLegacyStructuredAddress(addr);
              const fullText = getDisplayFullAddress(addr);
              const rows: Array<{ label: string; value?: string | null }> = [
                { label: isAr ? 'العميل' : 'Customer', value: order.customerName },
                { label: isAr ? 'الهاتف' : 'Phone', value: order.phone },
                { label: isAr ? 'المحافظة / المدينة' : 'Governorate / City', value: isAr && addr.governorateAr ? `${addr.governorateAr} (${addr.governorate})` : addr.governorate },
                ...(isLegacy ? [
                  { label: isAr ? 'الدولة' : 'Country', value: addr.country },
                  { label: isAr ? 'المدينة' : 'City', value: addr.city },
                  { label: isAr ? 'الحي / المنطقة' : 'Area / District', value: addr.area },
                  { label: isAr ? 'الشارع' : 'Street', value: addr.street },
                  { label: isAr ? 'عمارة' : 'Building', value: addr.building },
                  { label: isAr ? 'الدور' : 'Floor', value: addr.floor },
                  { label: isAr ? 'الشقة' : 'Apartment', value: addr.apartment },
                  { label: isAr ? 'علامة مميزة' : 'Landmark', value: addr.landmark },
                  { label: isAr ? 'الرمز البريدي' : 'Postal Code', value: addr.postalCode },
                ] : []),
              ].filter((r) => r.value !== undefined && r.value !== null && String(r.value).trim() !== '');

              return (
                <>
                  <ul className="space-y-1.5 text-sm text-[#0b0d10]">
                    {rows.map((r) => (
                      <li key={r.label} className="flex flex-wrap items-baseline gap-1.5 text-xs">
                        <span className="font-semibold text-zinc-500">{r.label}:</span>
                        <span className="font-medium text-[#0b0d10]">{r.value}</span>
                      </li>
                    ))}
                  </ul>
                  {!isLegacy && fullText && (
                    <div className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0b0d10]">
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                        {isAr ? 'العنوان الكامل للتوصيل' : 'Full Delivery Address'}
                      </div>
                      <div className="whitespace-pre-line font-medium leading-relaxed">{fullText}</div>
                    </div>
                  )}
                  {order.notes && (
                    <div className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-zinc-700">
                      <span className="font-semibold text-[#0b0d10]">{isAr ? 'ملاحظات الطلب:' : 'Order Notes:'}</span>{' '}
                      <span className="whitespace-pre-line">{order.notes}</span>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {missing.length === 0 ? (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] text-emerald-700">
                        {isAr ? '✓ العنوان مكتمل وموثّق' : '✓ Complete Address'}
                      </span>
                    ) : (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] text-amber-700">
                        {isAr
                          ? `⚠ بيانات ناقصة: ${missing.join('، ')}`
                          : `⚠ Missing: ${missing.join(', ')}`}
                      </span>
                    )}
                    {order.fitProfile && (
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-zinc-700">
                        {order.fitProfile.heightCm} cm / {order.fitProfile.weightKg} kg
                      </span>
                    )}
                    {realMapUrl && (
                      <a href={realMapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-[#0b0d10] hover:underline">
                        Google Maps <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </>
              );
            })()}
          </div>

          {/* Financial Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="mb-3 text-xs font-semibold text-zinc-700 uppercase">{isAr ? 'الملخص المالي' : 'Financial Summary'}</h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-500"><span>{isAr ? 'المنتجات' : 'Subtotal'}</span><span className="font-mono">LE {order.subtotal}</span></div>
              <div className="flex justify-between text-zinc-500"><span>{isAr ? 'الخصم' : 'Discount'}</span><span className="font-mono text-emerald-700">- LE {order.discount}</span></div>
              <div className="flex justify-between text-zinc-500"><span>{isAr ? 'الشحن' : 'Shipping'}</span><span className="font-mono">LE {order.shippingFee}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#0b0d10]"><span>{isAr ? 'الإجمالي' : 'Total'}</span><span className="font-mono">LE {order.total}</span></div>
              <div className="flex justify-between text-zinc-700"><span>{isAr ? 'مدفوع / مقدم' : 'Paid / Deposit'}</span><span className="font-mono text-[#0b0d10]">LE {order.depositAmount}</span></div>
              <div className="flex justify-between text-zinc-700"><span>{isAr ? 'المتبقي COD' : 'COD Balance'}</span><span className="font-mono">LE {order.codAmount}</span></div>
              <div className="pt-1 font-mono text-[10px] text-zinc-500">{order.paymentMethod} · {order.depositStatus}</div>
            </div>
          </div>
        </div>

        {/* Order Items + Per-Item Production Toggle */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h4 className="mb-3 text-xs font-semibold text-zinc-700 uppercase">{isAr ? 'القطع وحالة الإنتاج' : 'Items & Production Status'}</h4>
          <div className="space-y-2">
            {order.items.map((it) => (
              <div key={it.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#0b0d10]">{it.sku}</span>
                    <strong className="text-sm text-[#0b0d10]">{it.name}</strong>
                    {it.isCustom && <span className="rounded bg-slate-900/10 px-1.5 py-0.5 text-[10px] text-slate-700">CUSTOM</span>}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {it.color} · {it.size} · ×{it.qty} · LE {it.unitPrice} {it.customNote ? `· ${it.customNote}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => toggleItemProduction(order.id, it.id)}
                  className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    it.productionStatus === 'DONE'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'border-[#0b0d10]/50 bg-slate-900/10 text-slate-700 hover:bg-slate-900/15'
                  }`}
                >
                  {it.productionStatus === 'DONE' ? <><RotateCcw className="h-3.5 w-3.5" /> UNDO DONE</> : <><CheckCircle2 className="h-3.5 w-3.5" /> DONE</>}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Live Customer Tracking Control */}
        <form onSubmit={handleSaveTracking} className="no-print mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-700 uppercase">
              <Truck className="h-3.5 w-3.5 text-[#0b0d10]" />
              {isAr ? 'إدارة التتبع للعميل (مباشر على الموقع)' : 'Customer Tracking (Live on Website)'}
            </h4>
            <button
              type="button"
              onClick={handleCopyTrackLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0b0d10] hover:bg-slate-100"
            >
              {copiedLink ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              {isAr ? 'نسخ رابط التتبع' : 'Copy Track Link'}
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10px] font-semibold text-zinc-500">
                {isAr ? 'رقم التتبع / البوليصة' : 'Tracking Number'}
              </label>
              <input
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="e.g. ENJ-902841"
                className="oms-input font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold text-zinc-500">
                {isAr ? 'شركة الشحن / المندوب' : 'Courier'}
              </label>
              <input
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                list="cr-couriers"
                placeholder={isAr ? 'QP / Bosta / مندوب' : 'QP / Bosta / Rider'}
                className="oms-input text-xs"
              />
              <datalist id="cr-couriers">
                <option value="QP" />
                <option value="Bosta" />
                <option value="Mylerz" />
                <option value="Aramex" />
                <option value="مندوب خاص" />
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold text-zinc-500">
                {isAr ? 'حالة التتبع الظاهرة للعميل' : 'Live Order Status'}
              </label>
              <select
                value={trackStage}
                onChange={(e) => setTrackStage(e.target.value as OrderStage)}
                className="oms-input text-xs"
              >
                {ORDER_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {isAr ? STAGE_LABELS[st].ar : STAGE_LABELS[st].en}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1 block text-[10px] font-semibold text-zinc-500">
                {isAr ? 'رسالة للعميل عند البحث (اختياري)' : 'Customer Status Note (optional)'}
              </label>
              <input
                value={trackNote}
                onChange={(e) => setTrackNote(e.target.value)}
                placeholder={isAr ? 'مثال: الشحنة خرجت مع المندوب وستصل غداً' : 'e.g. Dispatched — expected delivery tomorrow'}
                className="oms-input text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingTrack}
              className="rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
            >
              {savingTrack ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ ونشر للعميل' : 'Save & Publish Tracking')}
            </button>
          </div>
        </form>

        {/* Strict Stage Advancement & Extra Statuses */}
        <div className="no-print mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="mb-3 text-xs font-semibold text-zinc-700 uppercase">{isAr ? 'التحكم الصارم بالمرحلة' : 'Strict Stage Control'}</h4>
            <div className="flex flex-wrap gap-2">
              <select
                value={order.stage}
                onChange={(e) => transitionOrderStage(order.id, e.target.value as typeof order.stage)}
                className="oms-input flex-1"
              >
                {ORDER_STAGES.map((st) => (
                  <option key={st} value={st}>{isAr ? STAGE_LABELS[st].ar : STAGE_LABELS[st].en} ({st})</option>
                ))}
              </select>
              {nextStage && (
                <button
                  onClick={() => transitionOrderStage(order.id, nextStage)}
                  className="rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  {isAr ? `التالي: ${STAGE_LABELS[nextStage].ar}` : `Advance → ${STAGE_LABELS[nextStage].en}`}
                </button>
              )}
            </div>
            {nextCheck && !nextCheck.allowed && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {isAr ? nextCheck.reasonAr : nextCheck.reasonEn}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="mb-3 text-xs font-semibold text-zinc-700 uppercase">{isAr ? 'حالات إضافية' : 'Extra Status Tags'}</h4>
            <div className="flex flex-wrap gap-1.5">
              {EXTRA_LIST.map((st) => {
                const active = order.extraStatuses.includes(st);
                return (
                  <button
                    key={st}
                    onClick={() => toggleExtraStatus(order.id, st)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                      active ? 'border-[#0b0d10]/60 bg-slate-900/10 text-violet-100' : 'border-slate-200 bg-slate-50 text-zinc-500 hover:text-[#0b0d10]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h4 className="mb-3 text-xs font-semibold text-zinc-700 uppercase">{isAr ? 'سجل المراحل (Timeline)' : 'Order Timeline'}</h4>
          <div className="space-y-2">
            {order.timeline.map((ev, i) => (
              <div key={i} className="flex items-start justify-between gap-3 border-b border-slate-200/70 pb-2 text-xs last:border-none last:pb-0">
                <div>
                  <span className="font-medium text-[#0b0d10]">{isAr ? ev.labelAr : ev.label}</span>
                  <span className="ms-2 text-zinc-500">· {ev.actor}</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-500">{new Date(ev.at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
