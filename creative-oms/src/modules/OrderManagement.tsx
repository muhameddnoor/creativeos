import React, { useEffect, useState } from 'react';
import { Plus, Search, Eye, X, Printer, MessageCircle, Check, Loader2 } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { ORDER_STAGES, STAGE_LABELS } from '../lib/workflow';
import { Order, OrderStage, PaymentMethod } from '../types/oms';
import { WaybillModal } from '../components/WaybillModal';
import { getDisplayFullAddress } from '../lib/address';

function formatWaPhone(raw: string): string {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('20')) return d;
  if (d.startsWith('0')) return `2${d}`;
  if (d.startsWith('1') && d.length === 10) return `20${d}`;
  return d;
}

export const OrderManagement: React.FC = () => {
  const { orders, storeConfig, lang, setSelectedOrderId, createManualOrder, notify } = useOms();
  const isAr = lang === 'ar';
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [waybillOrders, setWaybillOrders] = useState<Order[]>([]);
  const [waConfigured, setWaConfigured] = useState(false);
  const [sendingWaId, setSendingWaId] = useState<string | null>(null);
  const [sentWaIds, setSentWaIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/whatsapp/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.configured === 'boolean') setWaConfigured(d.configured); })
      .catch(() => {});
  }, []);

  const sendDepositDirect = async (o: Order, msg: string, waPhone: string) => {
    if (!waConfigured) {
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    setSendingWaId(o.id);
    try {
      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: waPhone, message: msg, orderNumber: o.orderNumber }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.ok) {
        setSentWaIds((prev) => ({ ...prev, [o.id]: true }));
        notify(isAr ? `✓ تم إرسال طلب الديبوزت للعميل ${o.customerName} عبر Meta WhatsApp` : `✓ Sent 25% deposit message to ${o.customerName}`);
      } else {
        notify(data?.error || (isAr ? 'تعذر الإرسال عبر Meta API' : 'Failed to send via Meta API'));
      }
    } catch {
      notify(isAr ? 'تعذر الاتصال بالسيرفر للإرسال' : 'Network error sending WhatsApp');
    } finally {
      setSendingWaId(null);
    }
  };

  const [form, setForm] = useState({
    customerName: '', phone: '', country: 'Egypt', governorate: 'Cairo', fullAddress: '', notes: '',
    itemName: 'Melting Chrome Crewneck', sku: 'CR-01', color: 'Washed Black', size: 'L', qty: 1, unitPrice: 950,
    paymentMethod: 'COD' as PaymentMethod,
  });

  const filtered = orders.filter((o) => {
    const matchStage = stageFilter === 'ALL' || o.stage === stageFilter;
    const q = query.trim().toLowerCase();
    const fullAddr = getDisplayFullAddress(o.shippingAddress);
    const matchQ = !q || `${o.orderNumber} ${o.trackingCode || ''} ${o.courier || ''} ${o.customerName} ${o.phone} ${o.shippingAddress.governorate} ${fullAddr}`.toLowerCase().includes(q);
    return matchStage && matchQ;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const toggleAll = () => {
    if (selectedIds.length === filtered.length && filtered.length > 0) setSelectedIds([]);
    else setSelectedIds(filtered.map((o) => o.id));
  };

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    await createManualOrder({
      ...form,
      area: '',
      street: form.fullAddress,
      building: '',
      apartment: '',
    });
    setShowAdd(false);
    setForm({ ...form, customerName: '', phone: '', fullAddress: '', notes: '' });
  };

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'بحث برقم الطلب أو رقم التتبع أو الاسم أو الموبايل...' : 'Search order #, tracking #, name, phone, area...'}
            className="oms-input"
            style={{ paddingInlineStart: '2.4rem' }}
          />
        </div>
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="oms-input w-auto min-w-[190px]">
          <option value="ALL">{isAr ? 'كل المراحل (12)' : 'All Stages (12)'}</option>
          {ORDER_STAGES.map((st: OrderStage) => (
            <option key={st} value={st}>{isAr ? STAGE_LABELS[st].ar : STAGE_LABELS[st].en}</option>
          ))}
        </select>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setWaybillOrders(orders.filter((o) => selectedIds.includes(o.id)))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Printer className="h-4 w-4" />
            {isAr ? `طباعة بوالص المحدد (${selectedIds.length})` : `Print Selected (${selectedIds.length})`}
          </button>
        )}
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
          <Plus className="h-4 w-4" /> {isAr ? 'إضافة طلب يدوي' : 'New Manual Order'}
        </button>
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[880px] text-start text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-start text-xs text-zinc-500">
              <th className="w-10 px-4 py-3">
                <input type="checkbox" checked={filtered.length > 0 && selectedIds.length === filtered.length} onChange={toggleAll} className="accent-[#0b0d10]" />
              </th>
              <th className="px-4 py-3 text-start">{isAr ? 'الطلب' : 'Order'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'العميل' : 'Customer'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'المحافظة / المنطقة' : 'Governorate / Area'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'القطع' : 'Items'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'المرحلة' : 'Stage'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'الإجمالي / COD' : 'Total / COD'}</th>
              <th className="px-4 py-3 text-start">{isAr ? 'إجراء' : 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const meta = STAGE_LABELS[o.stage];
              const pcs = o.items.reduce((s, it) => s + it.qty, 0);
              return (
                <tr key={o.id} onClick={() => setSelectedOrderId(o.id)} className="cursor-pointer border-b border-slate-200/70 transition hover:bg-slate-50 last:border-none">
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selectedIds.includes(o.id)} onChange={() => toggleSelect(o.id)} className="accent-[#0b0d10]" />
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#0b0d10]">
                    <div>
                      {o.orderNumber}
                      {o.isDemo && <span className="ms-1.5 rounded bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-800">DEMO</span>}
                    </div>
                    {o.trackingCode && (
                      <div className="mt-0.5 text-[10px] font-medium text-emerald-700">
                        {o.trackingCode}{o.courier ? ` · ${o.courier}` : ''}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0b0d10]">{o.customerName}</div>
                    <div className="font-mono text-[11px] text-zinc-500">{o.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700">
                    <div>{o.shippingAddress.governorate}</div>
                    <div className="max-w-[210px] truncate text-[11px] text-zinc-500" title={getDisplayFullAddress(o.shippingAddress)}>
                      {getDisplayFullAddress(o.shippingAddress) || '—'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700">
                    <span className="font-mono font-bold text-[#0b0d10]">{pcs} pcs</span>
                    <div className="max-w-[160px] truncate text-[11px] text-zinc-500">
                      {o.items.map((it) => `${it.size}×${it.qty}`).join(', ')}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] whitespace-nowrap ${meta.color}`}>
                      {isAr ? meta.ar : meta.en}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#0b0d10] whitespace-nowrap">
                    <div className="font-semibold">LE {o.total.toLocaleString()}</div>
                    <div className="text-[10px] text-zinc-500">{o.codAmount > 0 ? `COD: LE ${o.codAmount}` : 'PREPAID'}</div>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      {(() => {
                        const dep25 = Math.round(Number(o.total || 0) * 0.25);
                        const remCod = Math.max(0, Number(o.total || 0) - dep25);
                        const payNum = storeConfig.vodafoneCashNumber || '01027078745';
                        const waPhone = formatWaPhone(o.phone);
                        const msg = [
                          `أهلاً ${o.customerName} 🖤`,
                          `شكراً لطلبك من CREATIVE® (طلب رقم ${o.orderNumber}).`,
                          ``,
                          `لتأكيد الطلب وبدء التجهيز، يرجى تحويل ديبوزيت 25% بقيمة *${dep25} ج.م* (من إجمالي ${o.total} ج.م)، والباقي *${remCod} ج.م* عند الاستلام.`,
                          ``,
                          `📲 فودافون كاش / إنستاباي: ${payNum}`,
                          `وبعد التحويل ابعتلنا صورة الإيصال هنا لتأكيد الأوردر فوراً ✓`,
                        ].join('\n');
                        const isSending = sendingWaId === o.id;
                        const isSent = Boolean(sentWaIds[o.id]);
                        return (
                          <button
                            type="button"
                            disabled={isSending}
                            onClick={() => sendDepositDirect(o, msg, waPhone)}
                            title={
                              waConfigured
                                ? (isAr ? `إرسال مباشر لطلب ديبوزت 25% (${dep25} ج.م) عبر Meta WhatsApp` : `Direct send 25% deposit (LE ${dep25}) via Meta API`)
                                : (isAr ? `طلب ديبوزت 25% (${dep25} ج.م) عبر واتساب` : `Request 25% deposit (LE ${dep25}) via WhatsApp`)
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition disabled:opacity-60 ${
                              isSent
                                ? 'border-emerald-600/40 bg-emerald-600 text-white'
                                : 'border-emerald-500/30 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {isSending ? (
                              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                            ) : isSent ? (
                              <Check className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>
                              {isSent
                                ? (isAr ? `تم الإرسال (${dep25} ج.م)` : `Sent (LE ${dep25})`)
                                : (isAr ? `ديبوزت ${dep25} ج.م` : `25% · LE ${dep25}`)}
                            </span>
                          </button>
                        );
                      })()}
                      <button onClick={() => setWaybillOrders([o])} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2 py-1 text-xs text-zinc-800 hover:border-emerald-400/50 hover:text-emerald-800" title={isAr ? 'طباعة البوليصة' : 'Print Waybill'}>
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setSelectedOrderId(o.id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-zinc-800 hover:border-[#0b0d10]/60">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-zinc-500">{isAr ? 'لا توجد طلبات مطابقة.' : 'No matching orders.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {waybillOrders.length > 0 && (
        <WaybillModal orders={waybillOrders} isAr={isAr} onClose={() => setWaybillOrders([])} />
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-md">
          <form onSubmit={submitManual} className="glass-card w-full max-w-xl space-y-3 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0b0d10]">{isAr ? 'إضافة طلب يدوي جديد' : 'Create Manual Order'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-zinc-500 hover:text-[#0b0d10]"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required className="oms-input" placeholder={isAr ? 'اسم العميل' : 'Full Name'} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              <input required className="oms-input" placeholder={isAr ? 'رقم الموبايل' : 'Mobile Number'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input required className="oms-input sm:col-span-2" placeholder={isAr ? 'المحافظة / المدينة' : 'Governorate / City'} value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} />
              <textarea required rows={3} className="oms-input sm:col-span-2" placeholder="Enter street name, building number, floor, apartment number, and a nearby landmark." value={form.fullAddress} onChange={(e) => setForm({ ...form, fullAddress: e.target.value })} />
              <textarea rows={2} className="oms-input sm:col-span-2" placeholder={isAr ? 'ملاحظات الطلب (اختياري)' : 'Order Notes (optional)'} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <input required className="oms-input" placeholder="Product Name" value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <select className="oms-input" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
                  {['M', 'L', 'XL', '2XL'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="oms-input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}>
                  <option value="COD">COD</option>
                  <option value="INSTAPAY">InstaPay</option>
                  <option value="VODAFONE_CASH">VF Cash</option>
                  <option value="ONLINE">Online</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#0b0d10] py-2.5 text-sm font-semibold text-white hover:bg-zinc-800">
              {isAr ? 'حفظ الطلب وإضافته للطابور' : 'Save Manual Order'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
