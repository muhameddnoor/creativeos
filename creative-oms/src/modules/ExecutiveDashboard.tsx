import React, { useEffect, useState } from 'react';
import { Package, Clock, CheckCircle2, MapPinOff, Hammer, Truck, TrendingUp, Banknote, Users, Eye, DollarSign } from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { ORDER_STAGES, STAGE_LABELS } from '../lib/workflow';

function readLiveVisitors(): { liveNow: number; todayUnique: number } {
  try {
    const now = Date.now();
    const rawPresence = localStorage.getItem('cr_presence_v1');
    const presence = rawPresence ? (JSON.parse(rawPresence) as Record<string, { ts?: number }>) : {};
    const liveNow = Object.values(presence).filter((v) => v && now - (v.ts || 0) <= 120000).length;

    const todayStr = new Date().toISOString().slice(0, 10);
    const rawDaily = localStorage.getItem('cr_visitors_daily_v1');
    const daily = rawDaily ? (JSON.parse(rawDaily) as Record<string, string[]>) : {};
    const todayUnique = Array.isArray(daily[todayStr]) ? daily[todayStr].length : 0;
    return { liveNow, todayUnique };
  } catch {
    return { liveNow: 0, todayUnique: 0 };
  }
}

export const ExecutiveDashboard: React.FC = () => {
  const { orders, storeConfig, lang, setSelectedOrderId } = useOms();
  const isAr = lang === 'ar';
  const [visitors, setVisitors] = useState(readLiveVisitors);

  useEffect(() => {
    const tick = () => setVisitors(readLiveVisitors());
    tick();
    const id = setInterval(tick, 10000);
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'cr_presence_v1' || e.key === 'cr_visitors_daily_v1') tick();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(id);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const costPerUnit = Number(storeConfig.costPerUnit || 600);
  const todayStr = new Date().toISOString().slice(0, 10);
  const totalOrders = orders.length;
  const todayList = orders.filter((o) => o.createdAt.slice(0, 10) === todayStr);
  const todayOrders = todayList.length;
  const todayRevenue = todayList.reduce((s, o) => s + o.total, 0);
  const todayProfit = todayList.reduce((s, o) => {
    const qty = o.items.reduce((q, it) => q + it.qty, 0);
    return s + Math.max(0, (o.total - o.shippingFee) - qty * costPerUnit);
  }, 0);

  const bundleOrders = orders.filter((o) => o.items.reduce((q, it) => q + it.qty, 0) >= 2).length;
  const bundlePct = totalOrders ? Math.round((bundleOrders / totalOrders) * 100) : 0;

  const confirmed = orders.filter((o) => o.stage === '04_CONFIRMED').length;
  const needsAddr = orders.filter((o) => o.stage === '02_NEEDS_ADDRESS_CONFIRMATION' || !o.addressVerified).length;
  const inProd = orders.filter((o) => ['05_WAITING_PRODUCTION', '06_IN_PRODUCTION'].includes(o.stage)).length;
  const readyShip = orders.filter((o) => ['08_READY_TO_PACK', '09_READY_TO_SHIP'].includes(o.stage)).length;
  const shipped = orders.filter((o) => ['10_SENT_TO_ENJAD', '11_SHIPPED'].includes(o.stage)).length;
  const delivered = orders.filter((o) => o.stage === '12_DELIVERED').length;

  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const totalProfit = orders.reduce((s, o) => {
    const qty = o.items.reduce((q, it) => q + it.qty, 0);
    return s + ((o.total - o.shippingFee) - qty * costPerUnit);
  }, 0);
  const codTotal = orders.reduce((s, o) => s + o.codAmount, 0);
  const onlineTotal = orders.reduce((s, o) => s + o.depositAmount, 0);
  const codPct = revenue > 0 ? Math.round((codTotal / revenue) * 100) : 0;

  const govMap: Record<string, number> = {};
  orders.forEach((o) => {
    const g = o.shippingAddress.governorate || 'Cairo';
    govMap[g] = (govMap[g] || 0) + 1;
  });
  const govList = Object.entries(govMap).sort((a, b) => b[1] - a[1]);

  const liveKpis = [
    {
      label: isAr ? 'زوار الآن (Live)' : 'Live Visitors Now',
      value: visitors.liveNow,
      sub: isAr ? 'آخر دقيقتين' : 'Active in last 2m',
      icon: Eye,
      accent: 'border-emerald-200 bg-emerald-50/70',
      color: 'text-emerald-700',
      pulse: true,
    },
    {
      label: isAr ? 'زوار اليوم' : 'Visitors Today',
      value: visitors.todayUnique,
      sub: isAr ? 'جلسات فريدة' : 'Unique sessions',
      icon: Users,
      accent: 'border-sky-200 bg-sky-50/70',
      color: 'text-sky-700',
    },
    {
      label: isAr ? 'أوردرات اليوم' : 'Orders Today',
      value: todayOrders,
      sub: isAr ? `إيراد اليوم: LE ${todayRevenue.toLocaleString()}` : `Today rev: LE ${todayRevenue.toLocaleString()}`,
      icon: Clock,
      accent: 'border-violet-500/25 bg-violet-500/[0.06]',
      color: 'text-[#0b0d10]',
    },
    {
      label: isAr ? 'صافي ربح اليوم' : 'Profit Today',
      value: `LE ${todayProfit.toLocaleString()}`,
      sub: isAr ? `التكلفة LE ${costPerUnit}/قطعة` : `Unit cost LE ${costPerUnit}`,
      icon: DollarSign,
      accent: 'border-amber-200 bg-amber-50/70',
      color: 'text-amber-700',
    },
  ];

  const kpis = [
    { label: isAr ? 'إجمالي الطلبات' : 'Total Orders', value: totalOrders, icon: Package, color: 'text-[#0b0d10]' },
    { label: isAr ? 'نسبة الباكدجات' : 'Bundle Orders', value: `${bundlePct}%`, icon: TrendingUp, color: 'text-emerald-700' },
    { label: isAr ? 'مؤكّدة' : 'Confirmed', value: confirmed, icon: CheckCircle2, color: 'text-indigo-700' },
    { label: isAr ? 'مراجعة العنوان' : 'Needs Address', value: needsAddr, icon: MapPinOff, color: 'text-amber-700' },
    { label: isAr ? 'قيد الإنتاج' : 'In Production', value: inProd, icon: Hammer, color: 'text-slate-700' },
    { label: isAr ? 'جاهز للشحن' : 'Ready To Ship', value: readyShip, icon: Truck, color: 'text-cyan-700' },
    { label: isAr ? 'مشحونة /Enjad' : 'Shipped', value: shipped, icon: Truck, color: 'text-teal-700' },
    { label: isAr ? 'تم التسليم' : 'Delivered', value: delivered, icon: CheckCircle2, color: 'text-emerald-700' },
  ];

  return (
    <div className="space-y-6">
      {/* Live Traffic & Today Profit Strip */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {liveKpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`glass-card rounded-2xl border p-4 ${k.accent}`}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                  {k.pulse && <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
                  {k.label}
                </span>
                <Icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#0b0d10]">{k.value}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Operational KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-card glass-card-hover rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">{k.label}</span>
                <Icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#0b0d10]">{k.value}</div>
            </div>
          );
        })}
      </div>

      {/* Revenue, Profit & COD Split */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-zinc-500">{isAr ? 'الإيرادات الإجمالية' : 'Gross Revenue'}</span>
              <div className="mt-1 flex items-center gap-2 font-mono text-3xl font-bold text-[#0b0d10]">
                LE {revenue.toLocaleString()}
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-end">
              <span className="block text-[10px] text-emerald-800">{isAr ? 'صافي الربح التقديري (قبل الشحن)' : 'Est. Net Profit (ex-shipping)'}</span>
              <strong className="font-mono text-lg text-emerald-700">LE {totalProfit.toLocaleString()}</strong>
            </div>
            <Banknote className="hidden h-7 w-7 text-[#0b0d10] sm:block" />
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs text-zinc-700">
              <span>{isAr ? `الدفع عند الاستلام COD (${codPct}%)` : `COD Balance (${codPct}%)`} — LE {codTotal.toLocaleString()}</span>
              <span>{isAr ? `مدفوع أونلاين (${100 - codPct}%)` : `Prepaid Online (${100 - codPct}%)`} — LE {onlineTotal.toLocaleString()}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200/80">
              <div className="h-full bg-gradient-to-r from-[#0b0d10] to-zinc-600" style={{ width: `${100 - codPct}%` }} />
            </div>
          </div>

          <h4 className="mt-6 mb-3 text-xs font-semibold text-zinc-500 uppercase">{isAr ? 'مؤشرات الـ Pipeline (12 مرحلة)' : '12-Stage Pipeline Distribution'}</h4>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ORDER_STAGES.map((st) => {
              const cnt = orders.filter((o) => o.stage === st).length;
              return (
                <div key={st} className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs">
                  <span className="truncate text-zinc-700">{isAr ? STAGE_LABELS[st].ar : STAGE_LABELS[st].en}</span>
                  <span className={`font-mono font-bold ${cnt > 0 ? 'text-[#0b0d10]' : 'text-zinc-600'}`}>{cnt}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Governorate Split + Recent */}
        <div className="glass-card rounded-2xl p-5">
          <h4 className="mb-3 text-sm font-semibold text-[#0b0d10]">{isAr ? 'توزيع المحافظات' : 'Orders by Governorate'}</h4>
          <div className="space-y-2.5">
            {govList.map(([gov, cnt]) => {
              const pct = totalOrders ? Math.round((cnt / totalOrders) * 100) : 0;
              return (
                <div key={gov}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-700">{gov}</span>
                    <span className="font-mono text-zinc-500">{cnt} ({pct}%)</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200/70">
                    <div className="h-full rounded-full bg-[#0b0d10]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <h4 className="mt-6 mb-2 text-sm font-semibold text-[#0b0d10]">{isAr ? 'آخر الطلبات' : 'Recent Orders'}</h4>
          <div className="space-y-2">
            {orders.slice(0, 4).map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedOrderId(o.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-start text-xs hover:border-[#0b0d10]/50"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <strong className="font-mono text-[#0b0d10] shrink-0">{o.orderNumber}</strong>
                  <span className="truncate text-zinc-500">{o.customerName}</span>
                </div>
                <span className="font-mono text-[#0b0d10]">LE {o.total}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
