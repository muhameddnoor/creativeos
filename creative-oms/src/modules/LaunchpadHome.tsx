import React from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Truck,
  Radio,
  Layers,
  Package,
  Ruler,
  GitFork,
  ShoppingCart,
  Globe2,
  MapPin,
  Bell,
  Users,
  PhoneCall,
  Lightbulb,
  Settings,
} from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { OmsModuleId } from '../types/oms';

interface TileItem {
  id: OmsModuleId;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  highlight?: boolean;
  pulse?: boolean;
}

export const LaunchpadHome: React.FC<{ onNavigate: (id: OmsModuleId) => void }> = ({ onNavigate }) => {
  const { lang, orders, notifications, osData } = useOms();
  const isAr = lang === 'ar';

  const unreadCount = notifications.filter((n) => !n.read).length;
  const liveCount = osData?.abandonment?.activeSessionsCount || 0;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === todayStr).length;
  const shipQueueCount = orders.filter((o) =>
    ['04_CONFIRMED', '07_PRODUCTION_DONE', '08_READY_TO_PACK', '09_READY_TO_SHIP', '10_SENT_TO_ENJAD', '11_SHIPPED'].includes(o.stage)
  ).length;
  const prodCount = orders.filter((o) => ['05_WAITING_PRODUCTION', '06_IN_PRODUCTION'].includes(o.stage)).length;

  const tiles: TileItem[] = [
    {
      id: 'orders',
      ar: 'الطلبات',
      en: 'Orders',
      subAr: `${todayOrders} طلب اليوم`,
      subEn: `${todayOrders} today`,
      icon: ShoppingBag,
      badge: orders.length,
      highlight: true,
    },
    {
      id: 'shipping',
      ar: 'شركة الشحن · QP',
      en: 'Shipping · QP',
      subAr: 'بوالص 10×15 وإكسل',
      subEn: '10×15 Labels & Excel',
      icon: Truck,
      badge: shipQueueCount,
      highlight: true,
    },
    {
      id: 'overview',
      ar: 'نظرة عامة',
      en: 'Overview',
      subAr: 'المبيعات والتحويل',
      subEn: 'Sales & Analytics',
      icon: LayoutDashboard,
    },
    {
      id: 'live',
      ar: 'الزوار الآن',
      en: 'Live Visitors',
      subAr: 'متصل بالموقع',
      subEn: 'Live Storefront',
      icon: Radio,
      badge: liveCount,
      pulse: liveCount > 0,
    },
    {
      id: 'production',
      ar: 'الإنتاج والتجهيز',
      en: 'Production',
      subAr: 'تجهيز القطع',
      subEn: 'Item Prep',
      icon: Layers,
      badge: prodCount || undefined,
    },
    {
      id: 'notifications',
      ar: 'التنبيهات',
      en: 'Alerts',
      subAr: 'إشعارات الطلبات',
      subEn: 'Order Alerts',
      icon: Bell,
      badge: unreadCount || undefined,
      highlight: unreadCount > 0,
    },
    {
      id: 'products',
      ar: 'المنتجات والمخزون',
      en: 'Products & Stock',
      subAr: 'تحليلات القطع',
      subEn: 'Product Intel',
      icon: Package,
    },
    {
      id: 'sizes',
      ar: 'تحليل المقاسات',
      en: 'Size Analytics',
      subAr: 'M · L · XL · 2XL',
      subEn: 'Size Demand',
      icon: Ruler,
    },
    {
      id: 'funnel',
      ar: 'رحلة العميل',
      en: 'Customer Journey',
      subAr: 'مراحل الشراء',
      subEn: 'Conversion Funnel',
      icon: GitFork,
    },
    {
      id: 'abandonment',
      ar: 'هجر السلة',
      en: 'Cart Abandonment',
      subAr: 'سلات غير مكتملة',
      subEn: 'Dropped Carts',
      icon: ShoppingCart,
    },
    {
      id: 'traffic',
      ar: 'مصادر الزيارات',
      en: 'Traffic Sources',
      subAr: 'Instagram · Direct',
      subEn: 'Channels & UTM',
      icon: Globe2,
    },
    {
      id: 'locations',
      ar: 'المحافظات',
      en: 'Locations',
      subAr: 'توزيع الطلبات',
      subEn: 'Governorates',
      icon: MapPin,
    },
    {
      id: 'customers',
      ar: 'العملاء',
      en: 'Customers',
      subAr: 'سجل العملاء',
      subEn: 'CRM Directory',
      icon: Users,
    },
    {
      id: 'recovery',
      ar: 'متابعة التسليم',
      en: 'Delivery Recovery',
      subAr: 'استرجاع الشحنات',
      subEn: 'Missed Deliveries',
      icon: PhoneCall,
    },
    {
      id: 'insights',
      ar: 'ملاحظات ذكية',
      en: 'Smart Insights',
      subAr: 'توصيات فورية',
      subEn: 'Actionable Tips',
      icon: Lightbulb,
    },
    {
      id: 'settings',
      ar: 'الإعدادات',
      en: 'Settings',
      subAr: 'النظام والربط',
      subEn: 'System & Sync',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Dark Glass Header Strip */}
      <div className="os-card flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b00] shadow-[0_0_12px_#ff6b00]" />
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#ff6b00] uppercase">
              CREATIVE OS · LAUNCHPAD
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--os-text-secondary)]">
            {isAr ? 'اختر أي أداة للدخول الفوري — كل النظام مربوط بالموقع لحظياً.' : 'Tap any tile to launch — live synced with storefront.'}
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-2xl border border-white/10 bg-white/5 px-3 py-1.5 text-[var(--os-text)]">
            {orders.length} {isAr ? 'طلب' : 'Orders'}
          </span>
          <span className="rounded-2xl border border-[#ff6b00]/35 bg-[#ff6b00]/15 px-3 py-1.5 font-bold text-[#ff8c38]">
            {liveCount} {isAr ? 'زائر الآن' : 'Live'}
          </span>
        </div>
      </div>

      {/* Notion-Style Dark Glass Launchpad Bento Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onNavigate(t.id)}
              className={`group os-card os-card-hover relative flex min-h-[126px] flex-col justify-between rounded-3xl p-4 text-start transition-all active:scale-[0.98] ${
                t.highlight ? 'border-[#ff6b00]/30 hover:border-[#ff6b00]/70' : 'hover:border-white/25'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition ${
                    t.highlight
                      ? 'border-[#ff6b00]/35 bg-[#ff6b00]/15 text-[#ff6b00]'
                      : 'border-white/10 bg-white/5 text-zinc-300 group-hover:border-[#ff6b00]/40 group-hover:text-[#ff6b00]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                {t.badge !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      t.highlight || t.pulse
                        ? 'bg-[#ff6b00] text-white shadow-[0_0_12px_rgba(255,107,0,0.4)]'
                        : 'border border-white/10 bg-white/5 text-zinc-300'
                    }`}
                  >
                    {t.pulse && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
                    {t.badge}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <div className="text-sm font-bold tracking-tight text-[var(--os-text)] group-hover:text-white">
                  {isAr ? t.ar : t.en}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[var(--os-text-muted)]">
                  {isAr ? t.subAr : t.subEn}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
