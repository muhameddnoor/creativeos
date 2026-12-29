import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  query,
  limit,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, handleFirestoreError, OperationType } from './firebase';
import {
  AuditLog,
  CatalogProduct,
  Customer,
  DeliveryRecoveryTask,
  NotificationItem,
  Order,
  ProductionBatch,
  Shipment,
  StaffUser,
  StorefrontConfig,
} from '../types/oms';
import {
  MOCK_AUDIT_LOGS,
  MOCK_BATCHES,
  MOCK_CUSTOMERS,
  MOCK_NOTIFICATIONS,
  MOCK_ORDERS,
  MOCK_RECOVERY,
  MOCK_SHIPMENTS,
} from '../data/mockSeed';
import { DEFAULT_CATALOG, DEFAULT_STORE_CONFIG } from '../data/catalogSeed';
import { hasRequiredAddressFields, normalizeOrderRecord, normalizeShippingAddress } from './address';
import { buildPublicTrackingPayload, normalizeTrackingKey } from './tracking';

const STORAGE_KEYS = {
  orders: 'cr_oms_orders_v1',
  customers: 'cr_oms_customers_v1',
  batches: 'cr_oms_batches_v1',
  shipments: 'cr_oms_shipments_v1',
  recovery: 'cr_oms_recovery_v1',
  notifications: 'cr_oms_notifications_v1',
  audit: 'cr_oms_audit_v1',
  storefrontOrders: 'cr_orders',
  storefrontCatalog: 'cr_catalog_v3',
  storefrontConfig: 'cr_store_config_v2',
};

export interface OmsSnapshot {
  orders: Order[];
  customers: Customer[];
  batches: ProductionBatch[];
  shipments: Shipment[];
  recovery: DeliveryRecoveryTask[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  products: CatalogProduct[];
  storeConfig: StorefrontConfig;
  mode: 'FIRESTORE' | 'LOCAL_DEMO';
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
}

function sanitizeId(raw: string): string {
  return String(raw || `id-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}

function mergeStorefrontOrders(existing: Order[]): Order[] {
  const sfOrders = readJson<Array<Record<string, unknown>>>(STORAGE_KEYS.storefrontOrders, []);
  if (!sfOrders.length) return existing;
  const known = new Set(existing.map((o) => o.orderNumber));
  const imported: Order[] = [];

  for (const raw of sfOrders) {
    const num = String(raw.code || '').trim();
    if (!num || known.has(num)) continue;
    known.add(num);
    const normalizedAddr = normalizeShippingAddress(raw);
    const addrComplete = hasRequiredAddressFields(normalizedAddr);
    const payMethodRaw = String(raw.payMethod || 'cod').toUpperCase();
    const method = payMethodRaw.includes('INSTA')
      ? 'INSTAPAY'
      : payMethodRaw.includes('VF') || payMethodRaw.includes('VODA')
        ? 'VODAFONE_CASH'
        : 'COD';
    const total = Number(raw.total || 950);
    const subtotal = Number(raw.subtotal ?? total);
    const discount = Number(raw.discount ?? 0);
    const shippingFee = Number(raw.shippingFee ?? 0);
    const isCod = method === 'COD';
    const dep = Number(raw.depositAmount ?? raw.depositAmt ?? (isCod ? 0 : total));
    const codAmt = Number(raw.codAmount ?? raw.remainingAmt ?? (isCod ? Math.max(0, total - dep) : 0));
    const createdAt = String(raw.createdAt || new Date().toISOString());

    const rawItems = raw.items;
    const parsedItems = Array.isArray(rawItems)
      ? rawItems.map((it: Record<string, unknown>, i: number) => ({
          id: sanitizeId(`sf-it-${num}-${i}`),
          sku: String(it.sku || (it.custom ? 'CUST' : `CR-0${(i % 9) + 1}`)),
          name: String(it.name || 'CREATIVE Crewneck'),
          color: String(it.colorName || 'Washed Black'),
          size: String(it.size || 'L'),
          qty: Math.max(1, Number(it.qty || 1)),
          unitPrice: Number(it.price || 950),
          isCustom: Boolean(it.custom),
          productionStatus: 'PENDING' as const,
        }))
      : String(rawItems || 'CREATIVE Crewneck (L) x1')
          .split(',')
          .map((seg, i) => ({
            id: sanitizeId(`sf-it-${num}-${i}`),
            sku: seg.includes('CUSTOM') ? 'CUST' : `CR-0${(i % 9) + 1}`,
            name: seg.trim(),
            color: 'Washed Black',
            size: seg.match(/\((M|L|XL|2XL|XXL)\)/)?.[1] || 'L',
            qty: Number(seg.match(/x(\d+)/i)?.[1] || 1),
            unitPrice: 950,
            isCustom: seg.includes('CUSTOM'),
            productionStatus: 'PENDING' as const,
          }));

    imported.push({
      id: sanitizeId(`sf-${num}`),
      orderNumber: num,
      customerId: sanitizeId(`cust-sf-${String(raw.phone || num).replace(/\W/g, '')}`),
      customerName: String(raw.name || 'Storefront Customer'),
      phone: String(raw.phone || ''),
      shippingAddress: normalizedAddr,
      addressVerified: addrComplete,
      stage: !addrComplete ? '02_NEEDS_ADDRESS_CONFIRMATION' : isCod ? '03_PENDING_CONFIRMATION' : '02_NEEDS_ADDRESS_CONFIRMATION',
      extraStatuses: isCod ? [] : ['DEPOSIT_PENDING'],
      paymentMethod: method,
      depositStatus: isCod ? 'NONE' : dep >= total ? 'FULL_PAID' : 'DEPOSIT_PENDING',
      depositAmount: dep,
      codAmount: codAmt,
      subtotal,
      discount,
      shippingFee,
      total,
      source: 'STOREFRONT',
      items: parsedItems,
      notes: typeof raw.notes === 'string' && raw.notes.trim() ? raw.notes.trim() : undefined,
      timeline: [
        { at: createdAt, actor: 'Storefront Sync', label: 'Synced from live checkout', labelAr: 'تم استيراد الطلب من صفحة الدفع', stage: '01_NEW_ORDER' },
      ],
      isDemo: false,
      createdAt,
      updatedAt: createdAt,
    });
  }

  return [...imported, ...existing];
}

export const DataAdapter = {
  async loadAll(isAuthenticated = false): Promise<OmsSnapshot> {
    if (isFirebaseConfigured && db && isAuthenticated) {
      try {
        const [oSnap, cSnap, bSnap, sSnap, rSnap, nSnap, aSnap, pSnap, cfgSnap] = await Promise.all([
          getDocs(query(collection(db, 'orders'), limit(250))),
          getDocs(query(collection(db, 'customers'), limit(100))),
          getDocs(query(collection(db, 'production_batches'), limit(100))),
          getDocs(query(collection(db, 'shipments'), limit(100))),
          getDocs(query(collection(db, 'delivery_recovery_tasks'), limit(100))),
          getDocs(query(collection(db, 'notifications'), limit(100))),
          getDocs(query(collection(db, 'audit_logs'), limit(100))),
          getDocs(query(collection(db, 'products'), limit(100))),
          getDoc(doc(db, 'store_config', 'default')),
        ]);

        const fsProducts = pSnap.docs.map((d) => d.data() as CatalogProduct).sort((a, b) => (a.featured || 99) - (b.featured || 99));
        const fsOrders = oSnap.docs
          .map((d) => normalizeOrderRecord(d.data() as Order))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        const fsAudit = aSnap.docs.map((d) => d.data() as AuditLog).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        const fsCfg = cfgSnap.exists() ? { ...DEFAULT_STORE_CONFIG, ...(cfgSnap.data() as Partial<StorefrontConfig>) } : { ...DEFAULT_STORE_CONFIG, ...readJson<Partial<StorefrontConfig>>(STORAGE_KEYS.storefrontConfig, {}) };

        return {
          orders: fsOrders,
          customers: cSnap.docs.map((d) => d.data() as Customer),
          batches: bSnap.docs.map((d) => d.data() as ProductionBatch),
          shipments: sSnap.docs.map((d) => d.data() as Shipment),
          recovery: rSnap.docs.map((d) => d.data() as DeliveryRecoveryTask),
          notifications: nSnap.docs.map((d) => d.data() as NotificationItem),
          auditLogs: fsAudit,
          products: fsProducts.length ? fsProducts : readJson<CatalogProduct[]>(STORAGE_KEYS.storefrontCatalog, DEFAULT_CATALOG),
          storeConfig: fsCfg,
          mode: 'FIRESTORE',
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'oms_bootstrap');
      }
    }

    const baseOrders = readJson<Order[]>(STORAGE_KEYS.orders, MOCK_ORDERS).map(normalizeOrderRecord);
    const mergedOrders = mergeStorefrontOrders(baseOrders);
    writeJson(STORAGE_KEYS.orders, mergedOrders);

    return {
      orders: mergedOrders,
      customers: readJson<Customer[]>(STORAGE_KEYS.customers, MOCK_CUSTOMERS),
      batches: readJson<ProductionBatch[]>(STORAGE_KEYS.batches, MOCK_BATCHES),
      shipments: readJson<Shipment[]>(STORAGE_KEYS.shipments, MOCK_SHIPMENTS),
      recovery: readJson<DeliveryRecoveryTask[]>(STORAGE_KEYS.recovery, MOCK_RECOVERY),
      notifications: readJson<NotificationItem[]>(STORAGE_KEYS.notifications, MOCK_NOTIFICATIONS),
      auditLogs: readJson<AuditLog[]>(STORAGE_KEYS.audit, MOCK_AUDIT_LOGS),
      products: readJson<CatalogProduct[]>(STORAGE_KEYS.storefrontCatalog, DEFAULT_CATALOG),
      storeConfig: { ...DEFAULT_STORE_CONFIG, ...readJson<Partial<StorefrontConfig>>(STORAGE_KEYS.storefrontConfig, {}) },
      mode: 'LOCAL_DEMO',
    };
  },

  subscribeOrders(onOrders: (orders: Order[]) => void): Unsubscribe | null {
    if (!isFirebaseConfigured || !db) return null;
    const q = query(collection(db, 'orders'), limit(250));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => normalizeOrderRecord(d.data() as Order))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );
  },

  async syncPublicTracking(order: Order): Promise<void> {
    const orderKey = normalizeTrackingKey(order.orderNumber);
    if (!orderKey) return;
    const tracking = buildPublicTrackingPayload(order);
    const trackingKey = normalizeTrackingKey(order.trackingCode);

    // Mirror status & tracking code into local storefront orders for offline/same-browser preview
    const sfOrders = readJson<Array<Record<string, unknown>>>(STORAGE_KEYS.storefrontOrders, []);
    let sfChanged = false;
    const nextSf = sfOrders.map((sf) => {
      if (normalizeTrackingKey(String(sf.code || '')) !== orderKey) return sf;
      sfChanged = true;
      return {
        ...sf,
        stage: tracking.stage,
        status: tracking.statusLabelEn,
        statusAr: tracking.statusLabelAr,
        stepIndex: tracking.stepIndex,
        trackingCode: tracking.trackingCode,
        courier: tracking.courier,
        trackingNote: tracking.publicNote,
        isCancelled: tracking.isCancelled,
        isReturned: tracking.isReturned,
        timeline: tracking.timeline,
        updatedAt: tracking.updatedAt,
      };
    });
    if (sfChanged) writeJson(STORAGE_KEYS.storefrontOrders, nextSf);

    if (isFirebaseConfigured && db) {
      try {
        const writes: Array<Promise<void>> = [
          setDoc(doc(db, 'order_tracking', orderKey), tracking, { merge: true }),
        ];
        if (trackingKey && trackingKey !== orderKey) {
          writes.push(setDoc(doc(db, 'order_tracking', trackingKey), tracking, { merge: true }));
        }
        await Promise.all(writes);
      } catch (err) {
        console.warn('[CREATIVE OMS] Public tracking sync warning:', err);
      }
    }
  },

  async saveOrder(order: Order): Promise<void> {
    if (isFirebaseConfigured && db) {
      const id = sanitizeId(order.id);
      try {
        await setDoc(doc(db, 'orders', id), { ...order, id }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `orders/${id}`);
      }
      await this.syncPublicTracking(order);
      return;
    }
    const list = readJson<Order[]>(STORAGE_KEYS.orders, MOCK_ORDERS);
    const idx = list.findIndex((o) => o.id === order.id);
    if (idx >= 0) list[idx] = order;
    else list.unshift(order);
    writeJson(STORAGE_KEYS.orders, list);
    await this.syncPublicTracking(order);
  },

  async saveBatch(batch: ProductionBatch): Promise<void> {
    if (isFirebaseConfigured && db) {
      const id = sanitizeId(batch.id);
      try {
        await setDoc(doc(db, 'production_batches', id), { ...batch, id }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `production_batches/${id}`);
      }
    }
  },

  async saveShipment(shipment: Shipment): Promise<void> {
    if (isFirebaseConfigured && db) {
      const id = sanitizeId(shipment.id);
      try {
        await setDoc(doc(db, 'shipments', id), { ...shipment, id }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `shipments/${id}`);
      }
    }
  },

  async saveRecoveryTask(task: DeliveryRecoveryTask): Promise<void> {
    if (isFirebaseConfigured && db) {
      const id = sanitizeId(task.id);
      try {
        await setDoc(doc(db, 'delivery_recovery_tasks', id), { ...task, id }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `delivery_recovery_tasks/${id}`);
      }
    }
  },

  async saveCollectionLocal<T>(key: keyof typeof STORAGE_KEYS, items: T[]): Promise<void> {
    writeJson(STORAGE_KEYS[key], items);
  },

  async saveProduct(product: CatalogProduct): Promise<boolean> {
    try {
      if (isFirebaseConfigured && db) {
        const id = sanitizeId(product.id);
        await setDoc(doc(db, 'products', id), { ...product, id }, { merge: true });
      }
      return true;
    } catch (err) {
      if (isFirebaseConfigured && db) {
        handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
      }
      return false;
    }
  },

  async deleteProduct(productId: string): Promise<boolean> {
    try {
      if (isFirebaseConfigured && db) {
        const id = sanitizeId(productId);
        await deleteDoc(doc(db, 'products', id));
      }
      return true;
    } catch (err) {
      if (isFirebaseConfigured && db) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
      return false;
    }
  },

  async saveCatalog(products: CatalogProduct[]): Promise<boolean> {
    try {
      writeJson(STORAGE_KEYS.storefrontCatalog, products);
      if (isFirebaseConfigured && db) {
        await Promise.all(
          products.map((p) => {
            const id = sanitizeId(p.id);
            return setDoc(doc(db!, 'products', id), { ...p, id }, { merge: true });
          })
        );
      }
      return true;
    } catch (err) {
      console.error('Failed to save catalog:', err);
      return false;
    }
  },

  async saveStoreConfig(cfg: StorefrontConfig): Promise<boolean> {
    try {
      writeJson(STORAGE_KEYS.storefrontConfig, cfg);
      if (isFirebaseConfigured && db) {
        await setDoc(doc(db, 'store_config', 'default'), cfg, { merge: true });
      }
      return true;
    } catch (err) {
      console.error('Failed to save store config:', err);
      return false;
    }
  },

  async appendAuditLog(entry: Omit<AuditLog, 'id' | 'createdAt'>, actor: StaffUser): Promise<AuditLog> {
    const id = sanitizeId(`log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    const log: AuditLog = {
      ...entry,
      id,
      actorId: actor.uid,
      actorName: actor.displayName,
      actorRole: actor.role,
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'audit_logs', id), log);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `audit_logs/${id}`);
      }
    } else {
      const list = readJson<AuditLog[]>(STORAGE_KEYS.audit, MOCK_AUDIT_LOGS);
      list.unshift(log);
      writeJson(STORAGE_KEYS.audit, list);
    }
    return log;
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      const safeId = sanitizeId(id);
      try {
        await updateDoc(doc(db, 'notifications', safeId), { read: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `notifications/${safeId}`);
      }
      return;
    }
    const list = readJson<NotificationItem[]>(STORAGE_KEYS.notifications, MOCK_NOTIFICATIONS);
    writeJson(STORAGE_KEYS.notifications, list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  },
};
