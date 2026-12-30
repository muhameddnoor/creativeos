import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLog,
  CatalogProduct,
  Customer,
  DeliveryRecoveryTask,
  ExtraOrderStatus,
  Lang,
  NotificationItem,
  Order,
  OrderStage,
  OsTheme,
  PaymentMethod,
  ProductionBatch,
  Shipment,
  ShippingAddress,
  StorefrontConfig,
} from '../types/oms';
import { DataAdapter } from '../lib/adapter';
import { validateStageTransition } from '../lib/workflow';
import { hasRequiredAddressFields, normalizeShippingAddress } from '../lib/address';
import { buildShippingLabelMeta, computeShipmentHash } from '../lib/shippingLabel';
import { DEFAULT_STORE_CONFIG } from '../data/catalogSeed';
import {
  DateRange,
  OsAnalyticsResponse,
  buildPresetRange,
  fetchOsAnalytics,
  totalProductStock,
} from '../lib/creativeOs';
import { useAuth } from './AuthContext';

interface OmsContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  theme: OsTheme;
  resolvedTheme: 'dark' | 'light';
  setTheme: (t: OsTheme) => void;
  dateRange: DateRange;
  setDateRange: (r: DateRange) => void;
  osData: OsAnalyticsResponse | null;
  osLoading: boolean;
  refreshOsAnalytics: () => Promise<void>;
  canSeeFinancials: boolean;
  browserAlertsEnabled: boolean;
  setBrowserAlertsEnabled: (v: boolean) => void;
  mode: 'FIRESTORE' | 'LOCAL_DEMO';
  showDemoData: boolean;
  setShowDemoData: (v: boolean) => void;
  orders: Order[];
  customers: Customer[];
  batches: ProductionBatch[];
  shipments: Shipment[];
  recovery: DeliveryRecoveryTask[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  products: CatalogProduct[];
  storeConfig: StorefrontConfig;
  toastMsg: string | null;
  notify: (msg: string) => void;
  playOrderSound: () => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  transitionOrderStage: (orderId: string, nextStage: OrderStage, note?: string) => Promise<boolean>;
  toggleExtraStatus: (orderId: string, status: ExtraOrderStatus) => Promise<void>;
  verifyOrderAddress: (orderId: string, addr: ShippingAddress) => Promise<void>;
  updateOrderTracking: (
    orderId: string,
    payload: { trackingCode: string; courier?: string; trackingNote?: string; stage?: OrderStage }
  ) => Promise<boolean>;
  toggleItemProduction: (orderId: string, itemId: string) => Promise<void>;
  createManualOrder: (payload: {
    customerName: string;
    phone: string;
    country?: string;
    governorate: string;
    city?: string;
    area: string;
    street: string;
    building: string;
    floor?: string;
    apartment: string;
    landmark?: string;
    postalCode?: string;
    fullAddress?: string;
    notes?: string;
    itemName: string;
    sku: string;
    color: string;
    size: string;
    qty: number;
    unitPrice: number;
    paymentMethod: PaymentMethod;
    orderNumber?: string;
    trackingCode?: string;
    courier?: string;
    stage?: OrderStage;
    totalOverride?: number;
  }) => Promise<void>;
  createProductionBatch: (title: string, orderIds: string[]) => Promise<void>;
  dispatchToEnjad: (orderId: string) => Promise<void>;
  generateOrderLabel: (orderId: string, forceRegenerate?: boolean) => Promise<boolean>;
  recordLabelPrint: (targetOrders: Order[], mode: 'PRINT' | 'PDF' | 'REPRINT') => Promise<void>;
  updateRecoveryTask: (taskId: string, status: DeliveryRecoveryTask['status'], note?: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  saveProduct: (product: CatalogProduct, isNew?: boolean) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  replaceAllProducts: (list: CatalogProduct[], auditAction?: string, details?: string) => Promise<void>;
  bulkSetPrice: (newPrice: number, compareAt: number | null) => Promise<void>;
  saveStoreConfig: (cfg: StorefrontConfig) => Promise<void>;
  syncCatalogToCloud: () => Promise<void>;
  resetCatalogToDefault: () => Promise<void>;
}

const OmsContext = createContext<OmsContextValue | null>(null);

export const OmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady } = useAuth();
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('cr_oms_lang') as Lang) || 'ar');
  const [theme, setThemeState] = useState<OsTheme>(() => {
    const saved = localStorage.getItem('cr_os_theme');
    return saved === 'light' || saved === 'auto' || saved === 'dark' ? saved : 'dark';
  });
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  const [dateRange, setDateRange] = useState<DateRange>(() => buildPresetRange('7d'));
  const [osData, setOsData] = useState<OsAnalyticsResponse | null>(null);
  const [osLoading, setOsLoading] = useState(false);
  const [browserAlertsEnabled, setBrowserAlertsState] = useState<boolean>(() => {
    const saved = localStorage.getItem('cr_os_browser_alerts');
    if (saved === '0') return false;
    if (saved === '1') return true;
    return typeof Notification !== 'undefined' && Notification.permission === 'granted';
  });
  const [mode, setMode] = useState<'FIRESTORE' | 'LOCAL_DEMO'>('LOCAL_DEMO');
  const [showDemoData, setShowDemoData] = useState(true);

  const [rawOrders, setRawOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [recovery, setRecovery] = useState<DeliveryRecoveryTask[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [storeConfig, setStoreConfig] = useState<StorefrontConfig>(DEFAULT_STORE_CONFIG);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2800);
  };

  const playOrderSound = () => {
    const playFallbackChime = () => {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
      } catch { /* ignore audio block */ }
    };

    try {
      const audio = new Audio('/admin/new-order.mp3');
      audio.volume = 0.85;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playFallbackChime());
      }
    } catch {
      playFallbackChime();
    }
  };

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('cr_oms_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  };

  const toggleLang = () => setLang(lang === 'ar' ? 'en' : 'ar');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setTheme = (t: OsTheme) => {
    setThemeState(t);
    localStorage.setItem('cr_os_theme', t);
  };

  useEffect(() => {
    const apply = () => {
      const next: 'dark' | 'light' =
        theme === 'auto'
          ? window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark'
          : theme;
      setResolvedTheme(next);
      document.documentElement.setAttribute('data-theme', next);
    };
    apply();
    if (theme === 'auto') {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  const setBrowserAlertsEnabled = (v: boolean) => {
    setBrowserAlertsState(v);
    localStorage.setItem('cr_os_browser_alerts', v ? '1' : '0');
    if (v && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  };

  const refreshOsAnalytics = async () => {
    setOsLoading(true);
    const data = await fetchOsAnalytics(dateRange, user?.role || 'PARTNER');
    if (data) setOsData(data);
    setOsLoading(false);
  };

  useEffect(() => {
    if (!authReady || !user) return;
    refreshOsAnalytics();
    // Lightweight refresh every 30s only when tab is visible
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') refreshOsAnalytics();
    }, 30000);
    return () => clearInterval(id);
  }, [authReady, user?.uid, user?.role, dateRange.from, dateRange.to]);

  const canSeeFinancials = user?.role === 'OWNER' || !(osData?.settings?.partnerHideFinancials ?? false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/admin/sw.js').catch(() => {});
    }
  }, []);

  // Smart deduplicated alerts for new orders & low stock
  useEffect(() => {
    if (!user || rawOrders.length === 0) return;
    const seenKey = 'cr_os_seen_order_alerts';
    let seen: string[] = [];
    try { seen = JSON.parse(localStorage.getItem(seenKey) || '[]'); } catch { seen = []; }
    const seenSet = new Set(seen);
    const freshAlerts: NotificationItem[] = [];
    const hvThreshold = osData?.settings?.highValueOrderThreshold || 2000;
    const lowStockTh = osData?.settings?.lowStockThreshold || 6;

    // Only notify genuinely new orders after initial snapshot has been recorded
    const newOrderAlerts: NotificationItem[] = [];
    if (seen.length > 0) {
      for (const o of rawOrders.slice(0, 15)) {
        if (seenSet.has(o.id)) continue;
        const isHigh = Number(o.total || 0) >= hvThreshold;
        const isRepeat = rawOrders.filter((x) => x.phone === o.phone).length > 1;
        const item: NotificationItem = {
          id: `os-ord-${o.id}`,
          title: isHigh ? `High-Value Order ${o.orderNumber}` : isRepeat ? `Repeat Customer ${o.orderNumber}` : `New Order ${o.orderNumber}`,
          titleAr: isHigh ? `طلب مرتفع القيمة ${o.orderNumber}` : isRepeat ? `عميل متكرر ${o.orderNumber}` : `طلب جديد ${o.orderNumber}`,
          body: `${o.customerName} · ${o.shippingAddress.governorate} · LE ${o.total}`,
          bodyAr: `${o.customerName} · ${o.shippingAddress.governorate} · ${o.total} ج.م`,
          severity: isHigh ? 'success' : 'info',
          read: false,
          orderId: o.id,
          createdAt: o.createdAt,
          isDemo: o.isDemo,
        };
        freshAlerts.push(item);
        newOrderAlerts.push(item);
        seenSet.add(o.id);
      }
      if (newOrderAlerts.length) {
        notify(
          lang === 'ar'
            ? `🔔 ${newOrderAlerts[0].titleAr}${newOrderAlerts.length > 1 ? ` (+${newOrderAlerts.length - 1})` : ''}`
            : `🔔 ${newOrderAlerts[0].title}${newOrderAlerts.length > 1 ? ` (+${newOrderAlerts.length - 1})` : ''}`
        );
        playOrderSound();

        if (browserAlertsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          for (const alert of newOrderAlerts) {
            const title = lang === 'ar' ? alert.titleAr : alert.title;
            const body = lang === 'ar' ? alert.bodyAr : alert.body;
            const tag = `cr-order-${alert.orderId || alert.id}`;
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker.ready
                .then((reg) => reg.showNotification(title, { body, tag, icon: '/admin/favicon.svg' }))
                .catch(() => {
                  try {
                    const notif = new Notification(title, { body, tag });
                    notif.onclick = () => {
                      window.focus();
                      if (alert.orderId) setSelectedOrderId(alert.orderId);
                      notif.close();
                    };
                  } catch { /* ignore */ }
                });
            } else {
              try {
                const notif = new Notification(title, { body, tag });
                notif.onclick = () => {
                  window.focus();
                  if (alert.orderId) setSelectedOrderId(alert.orderId);
                  notif.close();
                };
              } catch { /* ignore */ }
            }
          }
        }
        refreshOsAnalytics();
      }
    } else {
      for (const o of rawOrders) seenSet.add(o.id);
    }

    // Add deduplicated low/out-of-stock alert once per session
    const oosCount = products.filter((p) => totalProductStock(p) === 0).length;
    const lowCount = products.filter((p) => { const t = totalProductStock(p); return t > 0 && t <= lowStockTh; }).length;
    if ((oosCount > 0 || lowCount > 0) && !seenSet.has(`stock-${oosCount}-${lowCount}`)) {
      freshAlerts.push({
        id: `os-stock-${oosCount}-${lowCount}`,
        title: `Inventory Alert: ${oosCount} OOS · ${lowCount} Low`,
        titleAr: `تنبيه مخزون: ${oosCount} نافد · ${lowCount} منخفض`,
        body: `Threshold ≤ ${lowStockTh} units`,
        bodyAr: `الحد الأدنى ≤ ${lowStockTh} قطع`,
        severity: oosCount > 0 ? 'danger' : 'warning',
        read: false,
        createdAt: new Date().toISOString(),
        isDemo: false,
      });
      seenSet.add(`stock-${oosCount}-${lowCount}`);
    }

    try { localStorage.setItem(seenKey, JSON.stringify(Array.from(seenSet).slice(-400))); } catch { /* ignore */ }
    if (freshAlerts.length > 0) {
      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const toAdd = freshAlerts.filter((a) => !existingIds.has(a.id));
        return toAdd.length ? [...toAdd, ...prev].slice(0, 60) : prev;
      });
    }
  }, [rawOrders.length, products.length, user?.uid, browserAlertsEnabled]);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    const isAuthed = Boolean(user);

    DataAdapter.loadAll(isAuthed)
      .then((snap) => {
        if (!active) return;
        setMode(snap.mode);
        setRawOrders(snap.orders);
        setCustomers(snap.customers);
        setBatches(snap.batches);
        setShipments(snap.shipments);
        setRecovery(snap.recovery);
        setNotifications(snap.notifications);
        setAuditLogs(snap.auditLogs);
        setProducts(snap.products);
        setStoreConfig(snap.storeConfig);
      })
      .catch((err) => {
        console.error('Failed to load OMS data:', err);
        notify(lang === 'ar' ? 'تعذر تحميل بيانات Firestore — راجع الصلاحيات' : 'Failed to load Firestore data — check permissions');
      });

    if (!isAuthed) {
      return () => { active = false; };
    }

    const unsubOrders = DataAdapter.subscribeOrders((liveOrders) => {
      if (!active) return;
      setRawOrders(liveOrders);
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'cr_orders' || e.key === 'cr_oms_orders_v1') {
        DataAdapter.loadAll(isAuthed)
          .then((snap) => { if (active) setRawOrders(snap.orders); })
          .catch(() => {});
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      if (unsubOrders) unsubOrders();
    };
  }, [authReady, user?.uid]);

  const orders = showDemoData ? rawOrders : rawOrders.filter((o) => !o.isDemo);

  const logAction = async (
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    details: string,
    isDemo = false
  ) => {
    if (!user) return;
    const entry = await DataAdapter.appendAuditLog(
      { actorId: user.uid, actorName: user.displayName, actorRole: user.role, action, entityType, entityId, details, isDemo },
      user
    );
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const persistOrders = async (updated: Order, nextAll: Order[]) => {
    setRawOrders(nextAll);
    await DataAdapter.saveOrder(updated);
  };

  const transitionOrderStage = async (orderId: string, nextStage: OrderStage, note?: string): Promise<boolean> => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return false;
    const check = validateStageTransition(target, nextStage);
    if (!check.allowed) {
      notify(lang === 'ar' ? check.reasonAr || 'انتقال غير مسموح' : check.reasonEn || 'Transition blocked');
      return false;
    }

    const updated: Order = {
      ...target,
      stage: nextStage,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...target.timeline,
        {
          at: new Date().toISOString(),
          actor: user?.displayName || 'Staff',
          label: note || `Moved to ${nextStage}`,
          labelAr: note || `انتقل إلى ${nextStage}`,
          stage: nextStage,
        },
      ],
    };
    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await logAction('STAGE_CHANGE', 'ORDER', target.orderNumber, `${target.stage} → ${nextStage}`, target.isDemo);
    notify(lang === 'ar' ? `تم تحديث حالة ${target.orderNumber}` : `Updated ${target.orderNumber} stage`);
    return true;
  };

  const toggleExtraStatus = async (orderId: string, status: ExtraOrderStatus) => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return;
    const has = target.extraStatuses.includes(status);
    const nextExtras = has ? target.extraStatuses.filter((s) => s !== status) : [...target.extraStatuses, status];
    const updated: Order = {
      ...target,
      extraStatuses: nextExtras,
      depositStatus:
        status === 'DEPOSIT_PAID' && !has ? 'DEPOSIT_PAID' : status === 'DEPOSIT_PENDING' && !has ? 'DEPOSIT_PENDING' : target.depositStatus,
      updatedAt: new Date().toISOString(),
    };
    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await logAction('EXTRA_STATUS_TOGGLE', 'ORDER', target.orderNumber, `${has ? 'Removed' : 'Added'} ${status}`, target.isDemo);

    if (status === 'DELIVERY_NO_ANSWER' && !has) {
      const task: DeliveryRecoveryTask = {
        id: `rec-${Date.now()}`,
        orderId: target.id,
        orderNumber: target.orderNumber,
        customerName: target.customerName,
        phone: target.phone,
        reason: 'DELIVERY_NO_ANSWER',
        attempts: 1,
        status: 'OPEN',
        nextActionAt: new Date(Date.now() + 2 * 3600_000).toISOString(),
        notes: 'Auto-created recovery task after no-answer status.',
        isDemo: target.isDemo,
      };
      const nextRec = [task, ...recovery];
      setRecovery(nextRec);
      await DataAdapter.saveRecoveryTask(task);
      await DataAdapter.saveCollectionLocal('recovery', nextRec);
    }
  };

  const verifyOrderAddress = async (orderId: string, addr: ShippingAddress) => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return;
    const normalizedAddr = normalizeShippingAddress({ shippingAddress: addr });
    const complete = hasRequiredAddressFields(normalizedAddr);
    const updated: Order = {
      ...target,
      shippingAddress: normalizedAddr,
      addressVerified: complete,
      stage: complete && target.stage === '02_NEEDS_ADDRESS_CONFIRMATION' ? '03_PENDING_CONFIRMATION' : target.stage,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...target.timeline,
        {
          at: new Date().toISOString(),
          actor: user?.displayName || 'Staff',
          label: complete ? 'Address verified & confirmed' : 'Address updated (incomplete)',
          labelAr: complete ? 'تم توثيق العنوان بنجاح' : 'تم تحديث العنوان (ناقص بيانات)',
        },
      ],
    };
    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    const summaryParts = [
      normalizedAddr.country,
      normalizedAddr.governorate,
      normalizedAddr.fullAddress || normalizedAddr.rawAddress || [
        normalizedAddr.city,
        normalizedAddr.area,
        normalizedAddr.street,
        normalizedAddr.building ? `Bldg ${normalizedAddr.building}` : '',
        normalizedAddr.floor ? `Floor ${normalizedAddr.floor}` : '',
        normalizedAddr.apartment ? `Apt ${normalizedAddr.apartment}` : '',
        normalizedAddr.landmark ? `Landmark: ${normalizedAddr.landmark}` : '',
        normalizedAddr.postalCode ? `ZIP ${normalizedAddr.postalCode}` : '',
      ].filter(Boolean).join(', '),
    ].filter(Boolean);
    await logAction('ADDRESS_VERIFIED', 'ORDER', target.orderNumber, summaryParts.join(', '), target.isDemo);
    notify(lang === 'ar' ? (complete ? 'تم تأكيد العنوان ✓' : 'تم الحفظ — أكمل الحقول المطلوبة') : (complete ? 'Address verified ✓' : 'Saved — complete required fields'));
  };

  const updateOrderTracking: OmsContextValue['updateOrderTracking'] = async (orderId, payload) => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return false;
    const cleanCode = payload.trackingCode.trim().toUpperCase().slice(0, 64);
    const cleanCourier = (payload.courier || '').trim().slice(0, 64);
    const cleanNote = (payload.trackingNote || '').trim().slice(0, 400);
    const requestedStage = payload.stage && payload.stage !== target.stage ? payload.stage : target.stage;

    // Firestore enforces addressVerified for stages 05/06/07
    if (
      requestedStage !== target.stage &&
      ['05_WAITING_PRODUCTION', '06_IN_PRODUCTION', '07_PRODUCTION_DONE'].includes(requestedStage) &&
      !target.addressVerified
    ) {
      notify(lang === 'ar' ? 'وثّق العنوان أولاً قبل نقل الطلب للإنتاج' : 'Verify address first before production stages');
      return false;
    }

    const nowIso = new Date().toISOString();
    const parts = [
      cleanCode ? `Tracking: ${cleanCode}` : '',
      cleanCourier ? `Courier: ${cleanCourier}` : '',
      requestedStage !== target.stage ? `Stage → ${requestedStage}` : '',
    ].filter(Boolean);
    const labelEn = parts.length ? parts.join(' · ') : 'Tracking info updated';
    const labelAr = cleanCode
      ? `تم تحديث التتبع: ${cleanCode}${cleanCourier ? ` (${cleanCourier})` : ''}`
      : cleanNote
        ? `تم تحديث ملاحظة التتبع للعميل`
        : `تم تحديث حالة الطلب`;

    const tempUpdated: Order = {
      ...target,
      stage: requestedStage,
      trackingCode: cleanCode,
      courier: cleanCourier,
      trackingNote: cleanNote,
      updatedAt: nowIso,
    };
    const nextLabel = cleanCode
      ? buildShippingLabelMeta(tempUpdated, cleanCode, target.trackingUrl, target.shippingLabel)
      : target.shippingLabel;

    const updated: Order = {
      ...tempUpdated,
      ...(nextLabel ? { shippingLabel: nextLabel, trackingUrl: nextLabel.trackingUrl } : {}),
      timeline: [
        ...target.timeline,
        {
          at: nowIso,
          actor: user?.displayName || 'Admin',
          label: cleanNote ? `${labelEn} — ${cleanNote}` : labelEn,
          labelAr: cleanNote ? `${labelAr} — ${cleanNote}` : labelAr,
          stage: requestedStage,
        },
      ],
    };

    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await logAction('TRACKING_UPDATED', 'ORDER', target.orderNumber, labelEn, target.isDemo);
    notify(
      lang === 'ar'
        ? `تم حفظ التتبع وتحديث حالة العميل للطلب ${target.orderNumber} ✓`
        : `Tracking saved & live status synced for ${target.orderNumber} ✓`
    );
    return true;
  };

  // Per-item DONE / UNDO DONE with automatic order stage transition!
  const toggleItemProduction = async (orderId: string, itemId: string) => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return;
    const stageIdx = ['01_NEW_ORDER', '02_NEEDS_ADDRESS_CONFIRMATION', '03_PENDING_CONFIRMATION'].includes(target.stage);
    if (stageIdx || !target.addressVerified) {
      notify(lang === 'ar' ? 'ممنوع الإنتاج قبل تأكيد الطلب وتوثيق العنوان' : 'Confirm order & verify address before production');
      return;
    }

    const nextItems = target.items.map((it) => {
      if (it.id !== itemId) return it;
      const toDone = it.productionStatus !== 'DONE';
      return {
        ...it,
        productionStatus: toDone ? 'DONE' : 'PENDING',
        completedAt: toDone ? new Date().toISOString() : undefined,
        completedBy: toDone ? user?.displayName : undefined,
      } as typeof it;
    });

    const changedItem = nextItems.find((i) => i.id === itemId)!;
    const allDone = nextItems.every((i) => i.productionStatus === 'DONE');
    let nextStage: OrderStage = target.stage;

    if (allDone && ['04_CONFIRMED', '05_WAITING_PRODUCTION', '06_IN_PRODUCTION'].includes(target.stage)) {
      nextStage = '07_PRODUCTION_DONE';
    } else if (!allDone && ['07_PRODUCTION_DONE', '08_READY_TO_PACK'].includes(target.stage)) {
      nextStage = '06_IN_PRODUCTION';
    } else if (target.stage === '04_CONFIRMED' || target.stage === '05_WAITING_PRODUCTION') {
      nextStage = '06_IN_PRODUCTION';
    }

    const updated: Order = {
      ...target,
      items: nextItems,
      stage: nextStage,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...target.timeline,
        {
          at: new Date().toISOString(),
          actor: user?.displayName || 'Production',
          label: `${changedItem.sku} marked ${changedItem.productionStatus}${allDone ? ' (All DONE)' : ''}`,
          labelAr: `تم تعليم ${changedItem.sku} بـ ${changedItem.productionStatus === 'DONE' ? 'DONE' : 'UNDO DONE'}`,
          stage: nextStage,
        },
      ],
    };

    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await logAction(
      changedItem.productionStatus === 'DONE' ? 'PRODUCTION_ITEM_DONE' : 'PRODUCTION_ITEM_UNDO',
      'PRODUCTION',
      target.orderNumber,
      `${changedItem.name} (${changedItem.size}) → ${changedItem.productionStatus}`,
      target.isDemo
    );
    notify(
      lang === 'ar'
        ? allDone ? `اكتمل كل قطع ${target.orderNumber} → جاهز بعد الإنتاج` : `تم تحديث حالة القطعة (${changedItem.productionStatus})`
        : allDone ? `All pieces DONE for ${target.orderNumber} → 07_PRODUCTION_DONE` : `Item marked ${changedItem.productionStatus}`
    );
  };

  const createManualOrder: OmsContextValue['createManualOrder'] = async (p) => {
    const subtotal = p.qty * p.unitPrice;
    const ship = p.paymentMethod === 'ONLINE' ? 0 : 75;
    const total = typeof p.totalOverride === 'number' && p.totalOverride > 0 ? p.totalOverride : subtotal + ship;
    const dep = p.paymentMethod === 'COD' ? 0 : Math.round(total * 0.25);
    const num = (p.orderNumber || '').trim() || `CR-${Math.floor(5000 + Math.random() * 4999)}`;
    const fullText = (p.fullAddress || '').trim();
    const addr: ShippingAddress = {
      country: (p.country || 'Egypt').trim(),
      governorate: (p.governorate || '').trim(),
      city: (p.city || '').trim(),
      area: (p.area || '').trim(),
      street: (fullText || p.street || '').trim(),
      building: (p.building || '').trim(),
      floor: (p.floor || '').trim(),
      apartment: (p.apartment || '').trim(),
      landmark: (p.landmark || '').trim(),
      postalCode: (p.postalCode || '').trim(),
      ...(fullText ? { fullAddress: fullText, rawAddress: fullText } : {}),
    };
    const hasFullAddr = hasRequiredAddressFields(addr);
    const cleanTrack = (p.trackingCode || '').trim();
    const cleanCourier = (p.courier || '').trim();
    const chosenStage: OrderStage = p.stage || (hasFullAddr ? '03_PENDING_CONFIRMATION' : '02_NEEDS_ADDRESS_CONFIRMATION');

    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderNumber: num,
      customerId: `cust-${p.phone.replace(/\W/g, '')}`,
      customerName: p.customerName,
      phone: p.phone,
      shippingAddress: addr,
      addressVerified: hasFullAddr || Boolean(cleanTrack),
      stage: chosenStage,
      extraStatuses: p.paymentMethod === 'COD' ? [] : ['DEPOSIT_PENDING'],
      paymentMethod: p.paymentMethod,
      depositStatus: p.paymentMethod === 'COD' ? 'NONE' : 'DEPOSIT_PENDING',
      depositAmount: dep,
      codAmount: Math.max(0, total - dep),
      subtotal, discount: 0, shippingFee: ship, total,
      source: 'MANUAL',
      ...(cleanTrack ? { trackingCode: cleanTrack } : {}),
      ...(cleanCourier ? { courier: cleanCourier } : {}),
      notes: (p.notes || '').trim() || undefined,
      items: [
        {
          id: `it-${Date.now()}`, sku: p.sku || 'CR-01', name: p.itemName,
          color: p.color, size: p.size, qty: p.qty, unitPrice: p.unitPrice,
          productionStatus: cleanTrack ? 'DONE' : 'PENDING',
        },
      ],
      timeline: [
        {
          at: new Date().toISOString(),
          actor: user?.displayName || 'Admin',
          label: cleanTrack ? `Added in shipping (${cleanCourier || 'Courier'} #${cleanTrack})` : 'Manual order created',
          labelAr: cleanTrack ? `تمت إضافة الأوردر بشركة الشحن (${cleanCourier || 'شركة الشحن'} #${cleanTrack})` : 'تم إنشاء طلب يدوي',
          stage: chosenStage,
        },
      ],
      isDemo: mode === 'LOCAL_DEMO',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await persistOrders(newOrder, [newOrder, ...rawOrders]);
    await DataAdapter.syncPublicTracking(newOrder);
    await logAction('ORDER_CREATED_MANUAL', 'ORDER', num, `${p.customerName} — LE ${total}${cleanTrack ? ` · AWB ${cleanTrack}` : ''}`, newOrder.isDemo);
    notify(lang === 'ar' ? `تمت إضافة ${num} وتفعيل التتبع على الموقع ✓` : `Created order ${num} & synced tracking ✓`);
  };

  const createProductionBatch = async (title: string, orderIds: string[]) => {
    const batch: ProductionBatch = {
      id: `batch-${Date.now()}`,
      batchCode: `B-${Math.floor(100 + Math.random() * 899)}`,
      title,
      status: 'IN_PROGRESS',
      orderIds,
      createdAt: new Date().toISOString(),
      isDemo: mode === 'LOCAL_DEMO',
    };
    const nextBatches = [batch, ...batches];
    setBatches(nextBatches);
    await DataAdapter.saveBatch(batch);
    await DataAdapter.saveCollectionLocal('batches', nextBatches);

    const affectedOrders = rawOrders
      .filter((o) => orderIds.includes(o.id))
      .map((o) => ({ ...o, batchId: batch.id, stage: '06_IN_PRODUCTION' as OrderStage }));
    const nextOrders = rawOrders.map((o) =>
      orderIds.includes(o.id) ? { ...o, batchId: batch.id, stage: '06_IN_PRODUCTION' as OrderStage } : o
    );
    setRawOrders(nextOrders);
    await Promise.all(affectedOrders.map((o) => DataAdapter.saveOrder(o)));
    await DataAdapter.saveCollectionLocal('orders', nextOrders);
    await logAction('BATCH_CREATED', 'PRODUCTION', batch.batchCode, `${title} (${orderIds.length} orders)`, batch.isDemo);
    notify(lang === 'ar' ? `تم إنشاء دفعة الإنتاج ${batch.batchCode}` : `Created batch ${batch.batchCode}`);
  };

  const dispatchToEnjad = async (orderId: string) => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return;
    if ((target.trackingCode || '').trim()) {
      notify(lang === 'ar' ? `الطلب ${target.orderNumber} لديه بوليصة بالفعل (${target.trackingCode}) — استخدم إعادة الطباعة.` : `${target.orderNumber} already has AWB ${target.trackingCode} — use Reprint Label.`);
      return;
    }
    const allDone = target.items.every((i) => i.productionStatus === 'DONE');
    if (!allDone) {
      notify(lang === 'ar' ? 'يجب إكمال كل القطع في الإنتاج أولاً' : 'All items must be DONE first');
      return;
    }

    let tracking = '';
    let trackingUrl = '';
    try {
      const resp = await fetch('/api/qp/ship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: target.orderNumber,
          customerName: target.customerName,
          phone: target.phone,
          governorate: target.shippingAddress.governorate,
          address: target.shippingAddress.fullAddress || target.shippingAddress.street || target.shippingAddress.governorate,
          codAmount: target.codAmount,
          total: target.total,
          notes: target.notes || '',
          items: target.items,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || !String(data.trackingCode || '').trim()) {
        const errText = data?.error || (lang === 'ar' ? 'فشل إنشاء الشحنة لدى شركة الشحن — لم يتم إنشاء بوليصة وهمية.' : 'Courier shipment creation failed — no label created.');
        await logAction('SHIPMENT_CREATE_FAILED', 'SHIPMENT', target.orderNumber, errText, target.isDemo);
        notify(errText);
        return;
      }
      tracking = String(data.trackingCode).trim();
      trackingUrl = String(data.trackingUrl || '').trim();
    } catch {
      const errText = lang === 'ar' ? 'تعذر الاتصال بخدمة الشحن — لم يتم إنشاء بوليصة.' : 'Network error creating shipment — no label created.';
      await logAction('SHIPMENT_CREATE_FAILED', 'SHIPMENT', target.orderNumber, errText, target.isDemo);
      notify(errText);
      return;
    }

    const tempOrder: Order = {
      ...target,
      stage: '10_SENT_TO_ENJAD',
      courier: 'QP',
      trackingCode: tracking,
      ...(trackingUrl ? { trackingUrl } : {}),
    };
    const labelMeta = buildShippingLabelMeta(tempOrder, tracking, trackingUrl, target.shippingLabel);

    const updated: Order = {
      ...tempOrder,
      trackingUrl: labelMeta.trackingUrl,
      shippingLabel: labelMeta,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...target.timeline,
        {
          at: new Date().toISOString(),
          actor: user?.displayName || 'Shipping',
          label: `Dispatched via QP API (${tracking}) · Label ${labelMeta.billNumber}`,
          labelAr: `تم الإرسال لشركة QP (${tracking}) · بوليصة ${labelMeta.billNumber}`,
          stage: '10_SENT_TO_ENJAD',
        },
      ],
    };
    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await DataAdapter.syncPublicTracking(updated);
    const newShipment: Shipment = {
      id: `shp-${Date.now()}`,
      orderId: target.id,
      orderNumber: target.orderNumber,
      carrier: 'QP',
      trackingNumber: tracking,
      codAmount: target.codAmount,
      status: 'SENT_TO_QP',
      dispatchedAt: new Date().toISOString(),
      isDemo: target.isDemo,
    };
    const nextShip: Shipment[] = [newShipment, ...shipments];
    setShipments(nextShip);
    await DataAdapter.saveShipment(newShipment);
    await DataAdapter.saveCollectionLocal('shipments', nextShip);
    await logAction('LABEL_CREATED', 'SHIPMENT', target.orderNumber, `AWB ${tracking} · ${labelMeta.pdfRef} (COD LE ${target.codAmount})`, target.isDemo);
    notify(lang === 'ar' ? `✓ تم إنشاء الشحنة والبوليصة ${tracking}` : `✓ Shipment & Label created: ${tracking}`);
  };

  const generateOrderLabel = async (orderId: string, forceRegenerate = false): Promise<boolean> => {
    const target = rawOrders.find((o) => o.id === orderId);
    if (!target) return false;
    const awb = (target.trackingCode || '').trim();
    if (!awb) {
      notify(lang === 'ar' ? 'لا يوجد رقم تتبع (AWB) حقيقي — أنشئ الشحنة أولاً.' : 'No real AWB yet — create shipment first.');
      return false;
    }
    const currentHash = computeShipmentHash(target);
    if (target.shippingLabel && target.shippingLabel.dataHash === currentHash && !forceRegenerate) {
      return true;
    }
    const labelMeta = buildShippingLabelMeta(target, awb, target.trackingUrl, target.shippingLabel);
    const updated: Order = {
      ...target,
      trackingUrl: labelMeta.trackingUrl,
      shippingLabel: labelMeta,
      updatedAt: new Date().toISOString(),
    };
    await persistOrders(updated, rawOrders.map((o) => (o.id === orderId ? updated : o)));
    await logAction(
      target.shippingLabel ? 'LABEL_REGENERATED' : 'LABEL_CREATED',
      'SHIPMENT',
      target.orderNumber,
      `AWB ${awb} · ${labelMeta.pdfRef}`,
      target.isDemo
    );
    return true;
  };

  const recordLabelPrint = async (targetOrders: Order[], printMode: 'PRINT' | 'PDF' | 'REPRINT') => {
    const nowIso = new Date().toISOString();
    const updatedMap = new Map<string, Order>();
    for (const ord of targetOrders) {
      if (!(ord.trackingCode || '').trim()) continue;
      const baseMeta = buildShippingLabelMeta(ord, ord.trackingCode, ord.trackingUrl, ord.shippingLabel);
      const nextMeta = {
        ...baseMeta,
        printCount: (ord.shippingLabel?.printCount || 0) + 1,
        ...(printMode === 'REPRINT' ? { reprintedAt: nowIso } : {}),
      };
      const upd: Order = { ...ord, trackingUrl: nextMeta.trackingUrl, shippingLabel: nextMeta, updatedAt: nowIso };
      updatedMap.set(ord.id, upd);
      await DataAdapter.saveOrder(upd);
      await logAction(
        printMode === 'PDF' ? 'LABEL_PDF_DOWNLOADED' : printMode === 'REPRINT' ? 'LABEL_REPRINTED' : 'LABEL_PRINTED',
        'SHIPMENT',
        ord.orderNumber,
        `AWB ${ord.trackingCode} · Print #${nextMeta.printCount}`,
        ord.isDemo
      );
    }
    if (updatedMap.size > 0) {
      setRawOrders((prev) => prev.map((o) => updatedMap.get(o.id) || o));
    }
  };

  const updateRecoveryTask = async (taskId: string, status: DeliveryRecoveryTask['status'], note?: string) => {
    const next = recovery.map((r) =>
      r.id === taskId ? { ...r, status, attempts: status === 'OPEN' ? r.attempts + 1 : r.attempts, notes: note ?? r.notes } : r
    );
    const updatedTask = next.find((r) => r.id === taskId);
    setRecovery(next);
    if (updatedTask) await DataAdapter.saveRecoveryTask(updatedTask);
    await DataAdapter.saveCollectionLocal('recovery', next);
    await logAction('RECOVERY_UPDATED', 'RECOVERY', taskId, `Status → ${status}`);
    notify(lang === 'ar' ? 'تم تحديث مهمة إعادة التوصيل' : 'Recovery task updated');
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await DataAdapter.markNotificationRead(id);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    DataAdapter.saveCollectionLocal('notifications', next);
  };

  const persistProductsList = async (next: CatalogProduct[], action: string, entityId: string, details: string) => {
    const ok = await DataAdapter.saveCatalog(next);
    if (!ok) {
      notify(lang === 'ar' ? 'المساحة ممتلئة — صغّر حجم الصور أو استخدم رابط' : 'Storage full — compress images or use URL');
      return false;
    }
    setProducts(next);
    await logAction(action, 'PRODUCT', entityId, details);
    return true;
  };

  const saveProduct = async (product: CatalogProduct, isNew = false) => {
    const exists = products.some((p) => p.id === product.id);
    const next = exists
      ? products.map((p) => (p.id === product.id ? product : p))
      : [...products, { ...product, featured: product.featured || products.length + 1 }];
    const ok = await persistProductsList(
      next,
      isNew || !exists ? 'PRODUCT_CREATED' : 'PRODUCT_UPDATED',
      product.sku,
      `${product.nameEn} — LE ${product.price} (Stock: ${(product.stock.M || 0) + (product.stock.L || 0) + (product.stock.XL || 0) + (product.stock['2XL'] || 0)})`
    );
    if (ok) {
      notify(lang === 'ar' ? `تم حفظ ${product.nameAr} ومزامنته مع المتجر ✓` : `Saved ${product.nameEn} & synced to storefront ✓`);
    }
  };

  const deleteProduct = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    await DataAdapter.deleteProduct(productId);
    const next = products.filter((p) => p.id !== productId).map((p, i) => ({ ...p, featured: i + 1 }));
    const ok = await persistProductsList(next, 'PRODUCT_DELETED', target.sku, `Deleted ${target.nameEn}`);
    if (ok) {
      notify(lang === 'ar' ? `تم حذف ${target.nameAr}` : `Deleted ${target.nameEn}`);
    }
  };

  const replaceAllProducts = async (list: CatalogProduct[], auditAction = 'CATALOG_REPLACED', details = '') => {
    const normalized = list.map((p, i) => ({ ...p, featured: i + 1 }));
    const ok = await persistProductsList(normalized, auditAction, 'CATALOG', details || `${normalized.length} products`);
    if (ok && auditAction !== 'PRODUCTS_REORDERED') {
      notify(lang === 'ar' ? 'تم تحديث الكتالوج بالكامل ✓' : 'Catalog updated ✓');
    }
  };

  const bulkSetPrice = async (newPrice: number, compareAt: number | null) => {
    const next = products.map((p) => ({ ...p, price: newPrice, compareAt }));
    const ok = await persistProductsList(
      next,
      'BULK_PRICE_UPDATED',
      'ALL_PRODUCTS',
      `All ${next.length} products → LE ${newPrice}${compareAt ? ` (was LE ${compareAt})` : ''}`
    );
    if (ok) {
      notify(lang === 'ar' ? `تم تحديث سعر كل المنتجات إلى ${newPrice} ج.م ✓` : `Updated all product prices to LE ${newPrice} ✓`);
    }
  };

  const saveStoreConfig = async (cfg: StorefrontConfig) => {
    const ok = await DataAdapter.saveStoreConfig(cfg);
    if (!ok) {
      notify(lang === 'ar' ? 'فشل حفظ الإعدادات' : 'Failed to save store settings');
      return;
    }
    setStoreConfig(cfg);
    await logAction('STORE_CONFIG_UPDATED', 'SYSTEM', 'STORE_CONFIG', `Dep ${Math.round(cfg.depositPercent * 100)}% · FreeShip ${cfg.freeShippingThreshold} · VF/IP ${cfg.vodafoneCashNumber}`);
    notify(lang === 'ar' ? 'تم حفظ إعدادات المتجر والأسعار والشحن ✓' : 'Saved store payment & shipping settings ✓');
  };

  const syncCatalogToCloud = async () => {
    const okCat = await DataAdapter.saveCatalog(products);
    const okCfg = await DataAdapter.saveStoreConfig(storeConfig);
    if (okCat && okCfg) {
      await logAction('CATALOG_SYNCED_CLOUD', 'SYSTEM', 'FIRESTORE', `Synced ${products.length} products + config to Firestore`);
      notify(lang === 'ar' ? `تم رفع ${products.length} منتج وإعدادات المتجر إلى Firestore ✓` : `Synced ${products.length} products & config to Firestore ✓`);
    } else {
      notify(lang === 'ar' ? 'تعذر الرفع إلى Firestore — تأكد من صلاحية OWNER/ADMIN' : 'Cloud sync failed — check OWNER/ADMIN permissions');
    }
  };

  const resetCatalogToDefault = async () => {
    const { DEFAULT_CATALOG } = await import('../data/catalogSeed');
    await persistProductsList(DEFAULT_CATALOG, 'CATALOG_RESET', 'CATALOG', `Restored ${DEFAULT_CATALOG.length} default CREATIVE products`);
    await saveStoreConfig(DEFAULT_STORE_CONFIG);
    notify(lang === 'ar' ? 'تم استرجاع الكتالوج الأصلي' : 'Restored default catalog');
  };

  return (
    <OmsContext.Provider
      value={{
        lang, setLang, toggleLang,
        theme, resolvedTheme, setTheme,
        dateRange, setDateRange,
        osData, osLoading, refreshOsAnalytics,
        canSeeFinancials,
        browserAlertsEnabled, setBrowserAlertsEnabled,
        mode, showDemoData, setShowDemoData,
        orders, customers, batches, shipments, recovery, notifications, auditLogs,
        products, storeConfig,
        toastMsg, notify, playOrderSound, selectedOrderId, setSelectedOrderId,
        transitionOrderStage, toggleExtraStatus, verifyOrderAddress, updateOrderTracking, toggleItemProduction,
        createManualOrder, createProductionBatch, dispatchToEnjad, generateOrderLabel, recordLabelPrint, updateRecoveryTask,
        markNotificationRead, markAllNotificationsRead,
        saveProduct, deleteProduct, replaceAllProducts, bulkSetPrice, saveStoreConfig, syncCatalogToCloud, resetCatalogToDefault,
      }}
    >
      {children}
    </OmsContext.Provider>
  );
};

export const useOms = () => {
  const ctx = useContext(OmsContext);
  if (!ctx) throw new Error('useOms must be used inside OmsProvider');
  return ctx;
};
