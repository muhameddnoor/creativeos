import React, { useEffect, useRef, useState } from 'react';
import { Truck, PackageCheck, Send, Printer, Download, Upload } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { STAGE_LABELS } from '../lib/workflow';
import { Order, OrderStage } from '../types/oms';
import { WaybillModal } from '../components/WaybillModal';
import { getDisplayFullAddress } from '../lib/address';
import { exportOrdersToQpExcel, mapQpStatusToStage, parseQpExcelFile } from '../lib/qpExcel';
import { generateShippingLabelsPdf } from '../lib/shippingLabel';

export const ShippingCenter: React.FC = () => {
  const {
    orders,
    shipments,
    lang,
    dispatchToEnjad,
    transitionOrderStage,
    createManualOrder,
    updateOrderTracking,
    notify,
  } = useOms();
  const isAr = lang === 'ar';
  const [waybillOrders, setWaybillOrders] = useState<Order[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [qpConfigured, setQpConfigured] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch('/api/qp/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.configured === 'boolean') setQpConfigured(d.configured); })
      .catch(() => {});
  }, []);

  const shipQueue = orders.filter((o) =>
    ['04_CONFIRMED', '07_PRODUCTION_DONE', '08_READY_TO_PACK', '09_READY_TO_SHIP', '10_SENT_TO_ENJAD', '11_SHIPPED', '12_DELIVERED'].includes(o.stage)
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    if (selectedIds.length === shipQueue.length && shipQueue.length > 0) setSelectedIds([]);
    else setSelectedIds(shipQueue.map((o) => o.id));
  };

  const handleExportQp = async () => {
    const targets = selectedIds.length > 0 ? shipQueue.filter((o) => selectedIds.includes(o.id)) : shipQueue;
    if (!targets.length) {
      notify(isAr ? 'لا توجد أوردرات للتصدير' : 'No orders to export');
      return;
    }
    await exportOrdersToQpExcel(targets, `SHEET_ORDERS_${new Date().toISOString().slice(0, 10)}.xlsx`);
    notify(isAr ? `✓ تم تصدير ${targets.length} أوردر بصيغة شيت QP (XLSX)` : `✓ Exported ${targets.length} orders to QP Excel`);
  };

  const handleImportQp = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      const rows = await parseQpExcelFile(file);
      if (!rows.length) {
        notify(isAr ? 'الملف فارغ أو غير مطابق لصيغة QP' : 'Empty or unsupported file');
        return;
      }
      let updatedCnt = 0;
      let createdCnt = 0;
      for (const row of rows) {
        const match = orders.find(
          (o) =>
            (row.referenceId && o.orderNumber.toLowerCase() === row.referenceId.toLowerCase()) ||
            (row.serial && o.trackingCode && o.trackingCode === row.serial) ||
            (row.phone && o.phone.replace(/\D/g, '').endsWith(row.phone.replace(/\D/g, '').slice(-10)))
        );
        const stage = mapQpStatusToStage(row.status);
        if (match) {
          await updateOrderTracking(match.id, {
            trackingCode: row.serial || match.trackingCode || '',
            courier: 'QP',
            trackingNote: [row.status, row.statusNote].filter(Boolean).join(' — '),
            stage,
          });
          updatedCnt++;
        } else {
          await createManualOrder({
            orderNumber: row.referenceId || (row.serial ? `QP-${row.serial.slice(-5)}` : undefined),
            customerName: row.fullName || 'QP Customer',
            phone: row.phone || '01000000000',
            governorate: row.city || 'Cairo',
            area: '',
            street: row.address || row.city || 'Cairo',
            building: '',
            apartment: '',
            fullAddress: row.address,
            notes: [row.notes, row.statusNote].filter(Boolean).join(' | '),
            itemName: row.contents || 'CREATIVE® Crewneck',
            sku: 'CR-01',
            color: 'Washed Black',
            size: 'L',
            qty: 1,
            unitPrice: row.totalAmount || row.codAmount || 950,
            totalOverride: row.totalAmount || row.codAmount || 950,
            paymentMethod: 'COD',
            trackingCode: row.serial || '',
            courier: 'QP',
            stage,
          });
          createdCnt++;
        }
      }
      notify(
        isAr
          ? `✓ تم استيراد الشيت: ${createdCnt} جديد · ${updatedCnt} محدث`
          : `✓ Imported sheet: ${createdCnt} added · ${updatedCnt} updated`
      );
    } catch {
      notify(isAr ? 'تعذر قراءة ملف الإكسل' : 'Failed to parse Excel file');
    } finally {
      setImporting(false);
    }
  };

  const manualStages: Array<{ id: OrderStage; ar: string; en: string }> = [
    { id: '09_READY_TO_SHIP', ar: 'جاهز للشحن', en: 'Ready To Ship' },
    { id: '10_SENT_TO_ENJAD', ar: 'تم الإرسال لـ QP', en: 'Sent To QP' },
    { id: '11_SHIPPED', ar: 'تم الشحن / في الطريق', en: 'Shipped / In Transit' },
    { id: '12_DELIVERED', ar: 'تم التسليم', en: 'Delivered' },
  ];

  return (
    <div className="space-y-5">
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleImportQp}
        className="hidden"
      />

      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-[#0b0d10]" />
          <div>
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'مركز التغليف والشحن وتصدير/استيراد QP' : 'Packing, Shipping & QP Excel Sync'}</h3>
            <p className="text-xs text-zinc-500">{isAr ? 'حدد الأوردرات وصدّرها بنفس شيت QP (XLSX) أو استورد شيت شركة الشحن وحدد الحالات يدوياً.' : 'Select orders to export in QP SHEET_ORDERS.xlsx format, or import QP sheets and set statuses manually.'}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-slate-200/80"
          >
            {selectedIds.length === shipQueue.length && shipQueue.length > 0
              ? (isAr ? 'إلغاء التحديد' : 'Unselect All')
              : (isAr ? `تحديد الكل (${shipQueue.length})` : `Select All (${shipQueue.length})`)}
          </button>
          <button
            type="button"
            onClick={handleExportQp}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <Download className="h-3.5 w-3.5" />
            {isAr
              ? `تصدير شيت QP (${selectedIds.length || shipQueue.length})`
              : `Export QP Excel (${selectedIds.length || shipQueue.length})`}
          </button>
          <button
            type="button"
            disabled={importing}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {importing ? (isAr ? 'جاري الاستيراد...' : 'Importing...') : (isAr ? 'استيراد شيت QP' : 'Import QP Excel')}
          </button>
          {shipQueue.length > 0 && (
            <>
              <button
                type="button"
                onClick={async () => {
                  const targets = selectedIds.length ? shipQueue.filter((o) => selectedIds.includes(o.id)) : shipQueue;
                  try {
                    const file = await generateShippingLabelsPdf(targets);
                    notify(isAr ? `✓ تم تحميل PDF (${file})` : `✓ Downloaded ${file}`);
                  } catch (err) {
                    notify(err instanceof Error ? err.message : 'PDF failed');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0b0d10] hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" />
                {isAr ? `PDF البوالص (10×15)` : `Download PDF (10×15)`}
              </button>
              <button
                type="button"
                onClick={() => setWaybillOrders(selectedIds.length ? shipQueue.filter((o) => selectedIds.includes(o.id)) : shipQueue)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Printer className="h-3.5 w-3.5" />
                {isAr ? `طباعة البوالص (${selectedIds.length || shipQueue.length})` : `Print Waybills (${selectedIds.length || shipQueue.length})`}
              </button>
            </>
          )}
          <span className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold ${
            qpConfigured
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}>
            {qpConfigured ? 'QP API: CONNECTED ✓' : 'QP: EXCEL SYNC READY'}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {shipQueue.map((o) => {
          const isChecked = selectedIds.includes(o.id);
          return (
            <div key={o.id} className={`glass-card space-y-3 rounded-2xl p-5 transition ${isChecked ? 'ring-2 ring-emerald-500/50' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(o.id)}
                    className="h-4 w-4 accent-[#0b0d10]"
                  />
                  <strong className="font-mono text-[#0b0d10]">{o.orderNumber}</strong>
                </label>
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
                {(o.notes || o.trackingNote) && (
                  <div className="mt-1 whitespace-pre-line rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-zinc-600">
                    <strong className="text-[#0b0d10]">{isAr ? 'ملاحظات:' : 'Notes:'}</strong> {[o.trackingNote, o.notes].filter(Boolean).join(' · ')}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs">
                <span className="text-zinc-500">COD</span>
                <strong className={o.codAmount > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                  {o.codAmount > 0 ? `LE ${o.codAmount}` : 'PREPAID (LE 0)'}
                </strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={o.stage}
                  onChange={(e) => transitionOrderStage(o.id, e.target.value as OrderStage, 'Manual status update in Shipping Center')}
                  className="oms-input w-auto rounded-xl px-2.5 py-1.5 text-xs font-semibold"
                  title={isAr ? 'تحديد الحالة يدوياً' : 'Set status manually'}
                >
                  {manualStages.map((st) => (
                    <option key={st.id} value={st.id}>{isAr ? st.ar : st.en}</option>
                  ))}
                </select>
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
                {['04_CONFIRMED', '08_READY_TO_PACK', '09_READY_TO_SHIP'].includes(o.stage) && (
                  <button onClick={() => dispatchToEnjad(o.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
                    <Send className="h-3.5 w-3.5" /> {isAr ? 'إرسال لـ QP' : 'Send To QP'}
                  </button>
                )}
                {o.trackingCode && <span className="self-center font-mono text-xs text-[#0b0d10]">AWB: {o.trackingCode}</span>}
              </div>
            </div>
          );
        })}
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
