import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Layers, Plus } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { STAGE_LABELS } from '../lib/workflow';

export const ProductionManager: React.FC = () => {
  const { orders, batches, lang, toggleItemProduction, createProductionBatch } = useOms();
  const isAr = lang === 'ar';
  const [batchTitle, setBatchTitle] = useState('');

  const prodQueue = orders.filter((o) =>
    ['04_CONFIRMED', '05_WAITING_PRODUCTION', '06_IN_PRODUCTION', '07_PRODUCTION_DONE'].includes(o.stage)
  );

  const handleCreateBatch = async () => {
    const waiting = prodQueue.filter((o) => !o.batchId && o.stage === '04_CONFIRMED').map((o) => o.id);
    if (!batchTitle.trim()) return;
    await createProductionBatch(batchTitle.trim(), waiting.length ? waiting : prodQueue.slice(0, 1).map((o) => o.id));
    setBatchTitle('');
  };

  return (
    <div className="space-y-5">
      {/* Batches Row */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#0b0d10]" />
            <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'دفعات الإنتاج (Production Batches)' : 'Production Batches'}</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={batchTitle}
              onChange={(e) => setBatchTitle(e.target.value)}
              placeholder={isAr ? 'اسم الدفعة الجديدة...' : 'New batch title...'}
              className="oms-input w-56 py-1.5"
            />
            <button onClick={handleCreateBatch} className="inline-flex items-center gap-1 rounded-xl bg-[#0b0d10] px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
              <Plus className="h-3.5 w-3.5" /> {isAr ? 'إنشاء دفعة' : 'Create Batch'}
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((b) => (
            <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0b0d10]">{b.batchCode}</span>
                <span className="rounded-full bg-slate-200/70 px-2 py-0.5 font-mono text-[10px] text-zinc-700">{b.status}</span>
              </div>
              <p className="mt-1 text-sm font-medium text-[#0b0d10]">{b.title}</p>
              <p className="mt-1 text-xs text-zinc-500">{b.orderIds.length} {isAr ? 'طلبات مرتبطة' : 'linked orders'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Item Production Queue */}
      <div className="space-y-3">
        {prodQueue.map((o) => {
          const doneCount = o.items.filter((i) => i.productionStatus === 'DONE').length;
          return (
            <div key={o.id} className="glass-card rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="font-mono text-[#0b0d10]">{o.orderNumber}</strong>
                  <span className="text-sm text-zinc-700">· {o.customerName}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${STAGE_LABELS[o.stage].color}`}>
                    {isAr ? STAGE_LABELS[o.stage].ar : STAGE_LABELS[o.stage].en}
                  </span>
                </div>
                <span className="font-mono text-xs text-zinc-500">{doneCount} / {o.items.length} DONE</span>
              </div>

              <div className="mt-3 space-y-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#0b0d10]">{it.sku}</span>
                        <strong className="text-sm text-[#0b0d10]">{it.name}</strong>
                        <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700">{it.size} · ×{it.qty}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">{it.color}{it.customNote ? ` · ${it.customNote}` : ''}</p>
                    </div>
                    <button
                      onClick={() => toggleItemProduction(o.id, it.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                        it.productionStatus === 'DONE'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-[#0b0d10] bg-[#0b0d10] text-white hover:bg-zinc-800'
                      }`}
                    >
                      {it.productionStatus === 'DONE' ? <><RotateCcw className="h-3.5 w-3.5" /> UNDO DONE</> : <><CheckCircle2 className="h-3.5 w-3.5" /> DONE</>}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
