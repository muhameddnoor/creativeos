import React, { Suspense, lazy, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  GitFork,
  ShoppingCart,
  Package,
  Ruler,
  Radio,
  Globe2,
  MapPin,
  Lightbulb,
  ShoppingBag,
  Users,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
  ExternalLink,
  Moon,
  Sun,
  Truck,
  Layers,
  PhoneCall,
  LayoutGrid,
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useOms } from './context/OmsContext';
import { OmsModuleId } from './types/oms';
import { LoginScreen } from './components/LoginScreen';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { LaunchpadHome } from './modules/LaunchpadHome';
import { OsOverview } from './modules/os/OsOverview';

const OsFunnel = lazy(() => import('./modules/os/OsFunnel').then((m) => ({ default: m.OsFunnel })));
const OsAbandonment = lazy(() => import('./modules/os/OsAbandonment').then((m) => ({ default: m.OsAbandonment })));
const OsProductIntel = lazy(() => import('./modules/os/OsProductIntel').then((m) => ({ default: m.OsProductIntel })));
const OsSizes = lazy(() => import('./modules/os/OsSizes').then((m) => ({ default: m.OsSizes })));
const OsLiveVisitors = lazy(() => import('./modules/os/OsLiveVisitors').then((m) => ({ default: m.OsLiveVisitors })));
const OsTraffic = lazy(() => import('./modules/os/OsTraffic').then((m) => ({ default: m.OsTraffic })));
const OsLocations = lazy(() => import('./modules/os/OsLocations').then((m) => ({ default: m.OsLocations })));
const OsInsights = lazy(() => import('./modules/os/OsInsights').then((m) => ({ default: m.OsInsights })));
const OsSettings = lazy(() => import('./modules/os/OsSettings').then((m) => ({ default: m.OsSettings })));
const OrderManagement = lazy(() => import('./modules/OrderManagement').then((m) => ({ default: m.OrderManagement })));
const ProductionManager = lazy(() => import('./modules/ProductionManager').then((m) => ({ default: m.ProductionManager })));
const ShippingCenter = lazy(() => import('./modules/ShippingCenter').then((m) => ({ default: m.ShippingCenter })));
const DeliveryRecovery = lazy(() => import('./modules/DeliveryRecovery').then((m) => ({ default: m.DeliveryRecovery })));
const CustomerManagement = lazy(() => import('./modules/CustomerManagement').then((m) => ({ default: m.CustomerManagement })));
const NotificationsCenter = lazy(() => import('./modules/NotificationsCenter').then((m) => ({ default: m.NotificationsCenter })));

interface NavEntry {
  id: OmsModuleId;
  en: string;
  ar: string;
  group: 'core' | 'analytics' | 'operations' | 'system';
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'launchpad', en: 'Launchpad', ar: 'الرئيسية', group: 'core', icon: LayoutGrid },
  { id: 'overview', en: 'Overview', ar: 'نظرة عامة', group: 'core', icon: LayoutDashboard },
  { id: 'live', en: 'Live Visitors', ar: 'الزوار الآن', group: 'core', icon: Radio },
  { id: 'insights', en: 'Smart Insights', ar: 'ملاحظات ذكية', group: 'core', icon: Lightbulb },

  { id: 'funnel', en: 'Customer Journey', ar: 'رحلة العميل', group: 'analytics', icon: GitFork },
  { id: 'abandonment', en: 'Cart Abandonment', ar: 'هجر السلة', group: 'analytics', icon: ShoppingCart },
  { id: 'products', en: 'Products & Stock', ar: 'المنتجات والمخزون', group: 'analytics', icon: Package },
  { id: 'sizes', en: 'Size Analytics', ar: 'تحليل المقاسات', group: 'analytics', icon: Ruler },
  { id: 'traffic', en: 'Traffic Sources', ar: 'مصادر الزيارات', group: 'analytics', icon: Globe2 },
  { id: 'locations', en: 'Locations', ar: 'المحافظات والعناوين', group: 'analytics', icon: MapPin },

  { id: 'orders', en: 'Orders', ar: 'الطلبات', group: 'operations', icon: ShoppingBag },
  { id: 'production', en: 'Production', ar: 'الإنتاج والتجهيز', group: 'operations', icon: Layers },
  { id: 'shipping', en: 'Shipping · QP', ar: 'شركة الشحن · QP', group: 'operations', icon: Truck },
  { id: 'recovery', en: 'Delivery Recovery', ar: 'متابعة التسليم', group: 'operations', icon: PhoneCall },
  { id: 'customers', en: 'Customers', ar: 'العملاء', group: 'operations', icon: Users },
  { id: 'notifications', en: 'Alerts', ar: 'التنبيهات', group: 'operations', icon: Bell },

  { id: 'settings', en: 'Settings', ar: 'الإعدادات', group: 'system', icon: Settings },
];

const GROUP_LABELS: Record<NavEntry['group'], { ar: string; en: string }> = {
  core: { ar: 'أساسي', en: 'Core' },
  analytics: { ar: 'تحليلات المتجر', en: 'Analytics' },
  operations: { ar: 'العمليات', en: 'Operations' },
  system: { ar: 'النظام', en: 'System' },
};

export const App: React.FC = () => {
  const { user, loading, logout, isLiveAuth, isFirebaseSignedIn, loginWithGoogle } = useAuth();
  const { lang, toggleLang, resolvedTheme, setTheme, notifications, toastMsg, mode, osData, orders, notify } = useOms();
  const [active, setActive] = useState<OmsModuleId>('launchpad');
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--os-bg)] font-mono text-xs text-[var(--os-text-secondary)]">
        Loading CREATIVE OS...
      </div>
    );
  }
  if (!user) return <LoginScreen />;

  const isAr = lang === 'ar';
  const unreadCount = notifications.filter((n) => !n.read).length;
  const liveCount = osData?.abandonment?.activeSessionsCount || 0;
  const activeMeta = NAV_ITEMS.find((n) => n.id === active) || NAV_ITEMS[0];

  const renderModule = () => {
    const view = (() => {
      switch (active) {
        case 'launchpad': return <LaunchpadHome onNavigate={setActive} />;
        case 'overview': return <OsOverview onNavigate={setActive} />;
        case 'funnel': return <OsFunnel />;
        case 'abandonment': return <OsAbandonment />;
        case 'products': return <OsProductIntel />;
        case 'sizes': return <OsSizes />;
        case 'live': return <OsLiveVisitors />;
        case 'traffic': return <OsTraffic />;
        case 'locations': return <OsLocations />;
        case 'insights': return <OsInsights />;
        case 'settings': return <OsSettings />;
        case 'orders': return <div className="os-legacy-scope"><OrderManagement /></div>;
        case 'production': return <div className="os-legacy-scope"><ProductionManager /></div>;
        case 'shipping': return <div className="os-legacy-scope"><ShippingCenter /></div>;
        case 'recovery': return <div className="os-legacy-scope"><DeliveryRecovery /></div>;
        case 'customers': return <div className="os-legacy-scope"><CustomerManagement /></div>;
        case 'notifications': return <div className="os-legacy-scope"><NotificationsCenter /></div>;
        default: return <LaunchpadHome onNavigate={setActive} />;
      }
    })();
    return (
      <Suspense fallback={<div className="py-12 text-center font-mono text-xs text-[var(--os-text-muted)]">Loading...</div>}>
        {view}
      </Suspense>
    );
  };

  const groups: NavEntry['group'][] = ['core', 'analytics', 'operations', 'system'];

  return (
    <div className="flex min-h-screen bg-[var(--os-bg)] text-[var(--os-text)]">
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Minimal Dark Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 start-0 z-40 flex w-60 flex-col border-e border-[var(--os-border)] bg-[var(--os-sidebar)] p-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : isAr ? 'translate-x-full' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--os-text)]" />
              <span className="font-mono text-sm font-extrabold tracking-[0.18em] text-[var(--os-text)]">
                CREATIVE OS
              </span>
            </div>
            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-wider text-[var(--os-text-muted)]">
              {mode === 'FIRESTORE' ? 'LIVE · TWO-PERSON' : 'LOCAL SYNC · ADMIN'}
            </span>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-[var(--os-text-secondary)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto pe-1">
          {groups.map((grp) => {
            const entries = NAV_ITEMS.filter((n) => n.group === grp);
            return (
              <div key={grp} className="space-y-1">
                <div className="px-2.5 pb-1 font-mono text-[9px] font-semibold uppercase tracking-widest text-[var(--os-text-muted)]">
                  {isAr ? GROUP_LABELS[grp].ar : GROUP_LABELS[grp].en}
                </div>
                {entries.map((item) => {
                  const Icon = item.icon;
                  const isAct = active === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActive(item.id); setMobileOpen(false); }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-xs font-medium transition ${
                        isAct
                          ? 'bg-[var(--os-accent)] font-semibold text-[var(--os-accent-ink)]'
                          : 'text-[var(--os-text-secondary)] hover:bg-[var(--os-surface)] hover:text-[var(--os-text)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{isAr ? item.ar : item.en}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="rounded-full bg-[var(--os-danger)] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                      {item.id === 'live' && liveCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--os-success)]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--os-success)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--os-success)]" />
                          {liveCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2 border-t border-[var(--os-border)] pt-3">
          <a
            href="/"
            className="os-btn-ghost flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium"
          >
            <span>{isAr ? 'العودة للمتجر' : 'Storefront'}</span>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--os-text-muted)]" />
          </a>
          <div className="flex items-center justify-between rounded-xl border border-[var(--os-border)] bg-[var(--os-card)] px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--os-text)]">{user.displayName}</div>
              <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                {user.role}
              </div>
            </div>
            <button
              onClick={logout}
              title={isAr ? 'تسجيل خروج' : 'Sign out'}
              className="rounded-lg p-1.5 text-[var(--os-text-muted)] transition hover:bg-[var(--os-danger)]/15 hover:text-[var(--os-danger)]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--os-border)] px-4 backdrop-blur-xl sm:px-6"
          style={{ background: 'var(--os-header)' }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="os-btn-ghost rounded-xl p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <h1 className="text-sm font-bold text-[var(--os-text)] sm:text-base">
                {isAr ? activeMeta.ar : activeMeta.en}
              </h1>
              {liveCount > 0 && (
                <button
                  onClick={() => setActive('live')}
                  className="hidden items-center gap-1.5 rounded-full border border-[var(--os-success)]/30 bg-[var(--os-success)]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--os-success)] sm:inline-flex"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--os-success)]" />
                  {liveCount} {isAr ? 'نشط' : 'live'}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {active !== 'launchpad' && (
              <button
                onClick={() => setActive('launchpad')}
                className="os-btn-ghost inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                title={isAr ? 'الرئيسية' : 'Launchpad'}
              >
                <LayoutGrid className="h-3.5 w-3.5 text-[#ff6b00]" />
                <span className="hidden sm:inline">{isAr ? 'الرئيسية' : 'Launchpad'}</span>
              </button>
            )}
            <button
              onClick={() => setActive('notifications')}
              className="os-btn-ghost relative rounded-xl p-2"
              title={isAr ? 'التنبيهات' : 'Alerts'}
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#ff6b00]" />
              )}
            </button>
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="os-btn-ghost rounded-xl p-2"
              title={isAr ? 'تبديل المظهر' : 'Toggle theme'}
            >
              {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={toggleLang}
              className="os-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
            >
              <Globe className="h-3.5 w-3.5" /> {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 pb-24 sm:p-6 lg:pb-6">
          {isLiveAuth && !isFirebaseSignedIn && (
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ff6b00]/35 bg-[#ff6b00]/10 px-4 py-3 text-xs">
              <div className="text-[var(--os-text)]">
                <strong>{isAr ? 'الوضع المحلي نشط:' : 'Local mode active:'}</strong>{' '}
                {isAr
                  ? 'لعرض طلباتك الحية المحفوظة على الموقع (Firestore) واسترجاع كل الأوردرات، اربط حساب Google مرة واحدة.'
                  : 'Connect your Google account once to load all live storefront orders from Firestore.'}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await loginWithGoogle();
                  if (!res.ok) notify(res.error || 'Failed to link Google');
                }}
                className="rounded-xl bg-[#ff6b00] px-3.5 py-1.5 text-[11px] font-bold text-white hover:opacity-90"
              >
                {isAr ? 'ربط حساب Google لعرض الطلبات الحية' : 'Connect Google for Live Orders'}
              </button>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14 }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Mobile Dark-Glass Dock (Notion Launchpad Style) */}
      <nav
        aria-label="Quick Dock"
        className="no-print fixed bottom-4 start-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-3xl border border-white/12 bg-zinc-950/80 p-2 shadow-[0_18px_45px_rgba(0,0,0,0.75)] backdrop-blur-2xl lg:hidden"
      >
        {([
          { id: 'launchpad', icon: LayoutGrid, label: isAr ? 'الرئيسية' : 'Home' },
          { id: 'orders', icon: ShoppingBag, label: isAr ? 'الطلبات' : 'Orders', badge: orders.length },
          { id: 'shipping', icon: Truck, label: isAr ? 'الشحن' : 'QP' },
          { id: 'notifications', icon: Bell, label: isAr ? 'التنبيهات' : 'Alerts', badge: unreadCount || undefined },
        ] as const).map((d) => {
          const Icon = d.icon;
          const isAct = active === d.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setActive(d.id)}
              title={d.label}
              className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border transition active:scale-95 ${
                isAct
                  ? 'border-[#ff6b00]/60 bg-[#ff6b00] text-white shadow-[0_0_20px_rgba(255,107,0,0.45)]'
                  : 'border-white/8 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              {'badge' in d && d.badge ? (
                <span className="absolute -end-1 -top-1 rounded-full bg-[#ff6b00] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white ring-2 ring-zinc-950">
                  {d.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="os-legacy-scope">
        <OrderDetailsModal />
      </div>

      {toastMsg && (
        <div className="no-print fixed bottom-20 start-1/2 z-[60] -translate-x-1/2 rounded-full border border-[var(--os-border-strong)] bg-[var(--os-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--os-text)] shadow-2xl lg:bottom-5">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

export default App;
