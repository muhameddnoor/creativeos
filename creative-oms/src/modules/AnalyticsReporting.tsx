import React from 'react';
import { Printer, Download } from 'lucide-react';
import { useOms } from '../context/OmsContext';

export const AnalyticsReporting: React.FC = () => {
  const { orders, lang, notify } = useOms();
  const isAr = lang === 'ar';

  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const collected = orders.reduce((s, o) => s + o.depositAmount, 0);
  const pendingCod = orders.reduce((s, o) => s + o.codAmount, 0);
  const aov = orders.length ? Math.round(revenue / orders.length) : 0;

  const exportCsv = () => {
    const header = 'OrderNumber,Customer,Phone,Governorate,Stage,PaymentMethod,Deposit,COD,Total\n';
    const rows = orders.map((o) =>
      `${o.orderNumber},"${o.customerName}",${o.phone},${o.shippingAddress.governorate},${o.stage},${o.paymentMethod},${o.depositAmount},${o.codAmount},${o.total}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `creative-oms-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    notify(isAr ? 'تم تصدير التقرير CSV ✓' : 'CSV report exported ✓');
  };

  return (
    <div className="space-y-4">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-[#0b0d10]">{isAr ? 'التقارير المالية والتحليلات' : 'Financial Analytics & Reporting'}</h3>
        <div className="no-print flex gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-[#0b0d10] hover:bg-slate-200/80">
            <Printer className="h-3.5 w-3.5" /> {isAr ? 'طباعة' : 'Print'}
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
            <Download className="h-3.5 w-3.5" /> {isAr ? 'تصدير CSV' : 'Export CSV'}
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: isAr ? 'إجمالي المبيعات' : 'Gross Revenue', v: `LE ${revenue.toLocaleString()}` },
          { k: isAr ? 'المحصل مقدماً' : 'Collected Deposits/Prepaid', v: `LE ${collected.toLocaleString()}` },
          { k: isAr ? 'معلّق عند الاستلام (COD)' : 'Pending COD', v: `LE ${pendingCod.toLocaleString()}` },
          { k: isAr ? 'متوسط قيمة الطلب' : 'Avg Order Value', v: `LE ${aov.toLocaleString()}` },
        ].map((item) => (
          <div key={item.k} className="glass-card rounded-2xl p-4">
            <span className="text-xs text-zinc-500">{item.k}</span>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0b0d10]">{item.v}</div>
          </div>
        ))}
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl p-4">
        <table className="w-full min-w-[680px] text-start text-xs">
          <thead><tr className="border-b border-slate-200 text-zinc-500"><th className="py-2 text-start">Order</th><th className="py-2 text-start">Method</th><th className="py-2 text-start">Deposit</th><th className="py-2 text-start">COD</th><th className="py-2 text-start">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-slate-200/70 last:border-none">
                <td className="py-2.5 font-mono text-[#0b0d10]">{o.orderNumber}</td>
                <td className="py-2.5 font-mono text-zinc-700">{o.paymentMethod}</td>
                <td className="py-2.5 font-mono text-emerald-700">LE {o.depositAmount}</td>
                <td className="py-2.5 font-mono text-amber-700">LE {o.codAmount}</td>
                <td className="py-2.5 font-mono font-bold text-[#0b0d10]">LE {o.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
