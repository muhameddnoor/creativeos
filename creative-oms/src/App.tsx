import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, Package, ShoppingBag, MapPinCheck, Hammer, Truck, PhoneCall,
  Sparkles, Users, MessageSquare, Instagram, BarChart3, Bell, Settings,
  ShieldCheck, LogOut, Menu, X, Globe, ExternalLink,
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useOms } from './context/OmsContext';
import { OmsModuleId } from './types/oms';
import { LoginScreen } from './components/LoginScreen';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { ExecutiveDashboard } from './modules/ExecutiveDashboard';
import { ProductsManager } from './modules/ProductsManager';
import { OrderManagement } from './modules/OrderManagement';
import { AddressVerification } from './modules/AddressVerification';
import { ProductionManager } from './modules/ProductionManager';
import { ShippingCenter } from './modules/ShippingCenter';
import { DeliveryRecovery } from './modules/DeliveryRecovery';
import { AiIntelligence } from './modules/AiIntelligence';
import { CustomerManagement } from './modules/CustomerManagement';
import { WhatsAppCenter } from './modules/WhatsAppCenter';
import { InstagramHub } from './modules/InstagramHub';
import { AnalyticsReporting } from './modules/AnalyticsReporting';
import { NotificationsCenter } from './modules/NotificationsCenter';
import { SettingsRegistry } from './modules/SettingsRegistry';
import { AuditLogsView } from './modules/AuditLogsView';

const NAV_ITEMS: Array<{ id: OmsModuleId; en: string; ar: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'executive', en: 'Executive', ar: 'المؤشرات التنفيذية', icon: LayoutDashboard },
  { id: 'products', en: 'Products & Prices', ar: 'المنتجات والأسعار', icon: Package },
  { id: 'orders', en: 'Orders', ar: 'إدارة الطلبات', icon: ShoppingBag },
  { id: 'address', en: 'Address Verify', ar: 'مراجعة العناوين', icon: MapPinCheck },
  { id: 'production', en: 'Production', ar: 'طابور الإنتاج', icon: Hammer },
  { id: 'shipping', en: 'Shipping (Enjad)', ar: 'مركز الشحن', icon: Truck },
  { id: 'recovery', en: 'Delivery Recovery', ar: 'استرداد التوصيل', icon: PhoneCall },
  { id: 'ai', en: 'AI Intelligence', ar: 'تحليل الذكاء', icon: Sparkles },
  { id: 'customers', en: 'Customers CRM', ar: 'العملاء', icon: Users },
  { id: 'whatsapp', en: 'WhatsApp Center', ar: 'مركز واتساب', icon: MessageSquare },
  { id: 'instagram', en: 'Instagram Hub', ar: 'إنستغرام', icon: Instagram },
  { id: 'analytics', en: 'Analytics', ar: 'التقارير المالية', icon: BarChart3 },
  { id: 'notifications', en: 'Notifications', ar: 'الإشعارات', icon: Bell },
  { id: 'settings', en: 'Integrations', ar: 'التكاملات والإعدادات', icon: Settings },
  { id: 'audit', en: 'Audit Logs', ar: 'سجل التدقيق', icon: ShieldCheck },
];

export const App: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const { lang, toggleLang, notifications, toastMsg, mode } = useOms();
  const [active, setActive] = useState<OmsModuleId>('executive');
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center font-mono text-sm text-zinc-500">Loading CREATIVE® OMS...</div>;
  }
  if (!user) return <LoginScreen />;

  const isAr = lang === 'ar';
  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeMeta = NAV_ITEMS.find((n) => n.id === active)!;

  const renderModule = () => {
    switch (active) {
      case 'executive': return <ExecutiveDashboard />;
      case 'products': return <ProductsManager />;
      case 'orders': return <OrderManagement />;
      case 'address': return <AddressVerification />;
      case 'production': return <ProductionManager />;
      case 'shipping': return <ShippingCenter />;
      case 'recovery': return <DeliveryRecovery />;
      case 'ai': return <AiIntelligence />;
      case 'customers': return <CustomerManagement />;
      case 'whatsapp': return <WhatsAppCenter />;
      case 'instagram': return <InstagramHub />;
      case 'analytics': return <AnalyticsReporting />;
      case 'notifications': return <NotificationsCenter />;
      case 'settings': return <SettingsRegistry />;
      case 'audit': return <AuditLogsView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile scrim */}
      {mobileOpen && <div onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-sm lg:hidden" />}

      {/* Sidebar */}
      <aside className={`no-print fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-slate-200 bg-white/85 p-4 backdrop-blur-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : isAr ? 'translate-x-full' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0b0d10]" />
              <span className="font-mono text-sm font-extrabold tracking-[0.16em] text-[#0b0d10]">CREATIVE</span>
            </div>
            <span className="mt-0.5 block font-mono text-[10px] text-zinc-500">{mode === 'FIRESTORE' ? 'LIVE FIRESTORE' : 'LOCAL SYNC · ADMIN'}</span>
          </div>
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1 text-zinc-500 lg:hidden"><X className="h-4 w-4" /></button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pe-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isAct = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActive(item.id); setMobileOpen(false); }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-semibold transition ${
                  isAct
                    ? 'bg-[#0b0d10] text-white shadow-sm'
                    : 'text-zinc-600 hover:bg-slate-100 hover:text-[#0b0d10]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isAct ? 'text-white' : 'text-zinc-500'}`} />
                  {isAr ? item.ar : item.en}
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-[#d92d20] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
          <a href="/" className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0b0d10] hover:border-[#0b0d10]">
            <span>{isAr ? 'العودة للمتجر' : 'Back To Storefront'}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#0b0d10]">{user.displayName}</div>
              <div className="font-mono text-[10px] font-semibold text-zinc-500">{user.role}</div>
            </div>
            <button onClick={logout} title="Sign out" className="rounded-lg p-1.5 text-zinc-500 hover:bg-slate-200 hover:text-[#d92d20]">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-xl border border-slate-200 bg-white p-2 text-[#0b0d10] lg:hidden">
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-[#0b0d10]">{isAr ? activeMeta.ar : activeMeta.en}</h1>
              <span className="font-mono text-[10px] text-zinc-500">CREATIVE Operations · 12-Stage Pipeline</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b0d10] hover:border-[#0b0d10]">
              <Globe className="h-3.5 w-3.5 text-[#0b0d10]" /> {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <OrderDetailsModal />

      {toastMsg && (
        <div className="no-print fixed bottom-5 start-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#0b0d10] px-5 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
export default App;
