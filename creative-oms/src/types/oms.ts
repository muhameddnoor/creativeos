export type UserRole = 'OWNER' | 'PARTNER' | 'ADMIN' | 'PRODUCTION' | 'SHIPPING';

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
}

export type OrderStage =
  | '01_NEW_ORDER'
  | '02_NEEDS_ADDRESS_CONFIRMATION'
  | '03_PENDING_CONFIRMATION'
  | '04_CONFIRMED'
  | '05_WAITING_PRODUCTION'
  | '06_IN_PRODUCTION'
  | '07_PRODUCTION_DONE'
  | '08_READY_TO_PACK'
  | '09_READY_TO_SHIP'
  | '10_SENT_TO_ENJAD'
  | '11_SHIPPED'
  | '12_DELIVERED';

export type ExtraOrderStatus =
  | 'DELIVERY_NO_ANSWER'
  | 'CUSTOMER_REPLIED'
  | 'RESCHEDULE_REQUESTED'
  | 'DELIVERY_ISSUE'
  | 'CANCELLED'
  | 'RETURNED'
  | 'NEEDS_REVIEW'
  | 'DEPOSIT_PENDING'
  | 'DEPOSIT_PAID';

export type PaymentMethod = 'COD' | 'INSTAPAY' | 'VODAFONE_CASH' | 'ONLINE';

export type ItemProductionStatus = 'PENDING' | 'DONE';

export interface OrderItem {
  id: string;
  sku: string;
  name: string;
  color: string;
  size: string;
  qty: number;
  unitPrice: number;
  isCustom?: boolean;
  customNote?: string;
  productionStatus: ItemProductionStatus;
  completedAt?: string;
  completedBy?: string;
}

export interface TimelineEntry {
  at: string;
  actor: string;
  label: string;
  labelAr: string;
  stage?: OrderStage | ExtraOrderStatus;
}

export interface ShippingAddress {
  country?: string;
  governorate: string;
  governorateAr?: string;
  city?: string;
  area: string;
  street: string;
  building: string;
  floor: string;
  apartment: string;
  landmark?: string;
  postalCode?: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
  fullAddress?: string;
  rawAddress?: string;
}

export interface ShippingLabelMeta {
  labelId: string;
  orderId: string;
  orderNumber: string;
  awb: string;
  courier: string;
  trackingUrl: string;
  qrData: string;
  pdfRef: string;
  billNumber: string;
  dataHash: string;
  createdAt: string;
  reprintedAt?: string;
  printCount: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  shippingAddress: ShippingAddress;
  addressVerified: boolean;
  fitProfile?: { heightCm: number; weightKg: number };
  stage: OrderStage;
  extraStatuses: ExtraOrderStatus[];
  paymentMethod: PaymentMethod;
  depositStatus: 'NONE' | 'DEPOSIT_PENDING' | 'DEPOSIT_PAID' | 'FULL_PAID';
  depositAmount: number;
  codAmount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  batchId?: string;
  trackingCode?: string;
  trackingUrl?: string;
  courier?: string;
  trackingNote?: string;
  shippingLabel?: ShippingLabelMeta;
  source: 'STOREFRONT' | 'MANUAL' | 'SHOPIFY' | 'INSTAGRAM' | 'WHATSAPP';
  notes?: string;
  timeline: TimelineEntry[];
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  governorate: string;
  totalOrders: number;
  deliveredCount: number;
  returnedCount: number;
  totalSpent: number;
  avgOrderValue: number;
  tags: string[];
  isDemo: boolean;
  createdAt: string;
}

export interface ProductionBatch {
  id: string;
  batchCode: string;
  title: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  orderIds: string[];
  createdAt: string;
  isDemo: boolean;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  carrier: 'QP' | 'ENJAD';
  trackingNumber?: string;
  codAmount: number;
  status: 'READY_TO_PACK' | 'READY_TO_SHIP' | 'SENT_TO_QP' | 'SENT_TO_ENJAD' | 'IN_TRANSIT' | 'DELIVERED' | 'ISSUE';
  dispatchedAt?: string;
  isDemo: boolean;
}

export interface DeliveryRecoveryTask {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  reason: 'DELIVERY_NO_ANSWER' | 'RESCHEDULE_REQUESTED' | 'DELIVERY_ISSUE';
  attempts: number;
  status: 'OPEN' | 'REPLIED' | 'RESCHEDULED' | 'RESOLVED';
  nextActionAt: string;
  notes: string;
  isDemo: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  severity: 'info' | 'warning' | 'danger' | 'success';
  read: boolean;
  orderId?: string;
  createdAt: string;
  isDemo: boolean;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: 'ORDER' | 'PRODUCTION' | 'CUSTOMER' | 'SHIPMENT' | 'RECOVERY' | 'AUTH' | 'SYSTEM' | 'PRODUCT';
  entityId: string;
  details: string;
  createdAt: string;
  isDemo: boolean;
}

export type ProductCategory = 'front-back' | 'graphic' | 'minimal' | 'archive';

export interface ProductStock {
  M: number;
  L: number;
  XL: number;
  '2XL': number;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  price: number;
  compareAt: number | null;
  cost?: number;
  category: ProductCategory[];
  badgeEn: string;
  badgeAr: string;
  badgeType: 'default' | 'warn' | 'out';
  gsm: string;
  fitEn: string;
  fitAr: string;
  printEn: string;
  printAr: string;
  frontImg: string;
  backImg: string | null;
  descEn: string;
  descAr: string;
  stock: ProductStock;
  featured: number;
  isNew: boolean;
  active?: boolean;
}

export interface GovernorateFee {
  id: string;
  nameEn: string;
  nameAr: string;
  fee: number;
}

export interface BundleTierConfig {
  price: number;
  save: number;
  perItem?: number;
  freeShip?: boolean;
  labelEn: string;
  labelAr: string;
}

export interface StorefrontConfig {
  whatsappNumber: string;
  instapayPhone: string;
  instapayPayUrl: string;
  vodafoneCashNumber: string;
  depositPercent: number;
  costPerUnit: number;
  retailPrice: number;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  bundleDeals: {
    2: BundleTierConfig;
    3: BundleTierConfig;
    4: BundleTierConfig;
  };
  governorates: GovernorateFee[];
}

export interface IntegrationStatus {
  id: 'shopify' | 'whatsapp' | 'instagram' | 'qp' | 'gemini';
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  status: 'CONNECTED' | 'AWAITING_CREDENTIALS';
  envVars: string[];
  webhookNote: string;
}

export type OmsModuleId =
  | 'launchpad'
  | 'overview'
  | 'funnel'
  | 'abandonment'
  | 'products'
  | 'sizes'
  | 'live'
  | 'traffic'
  | 'locations'
  | 'insights'
  | 'orders'
  | 'customers'
  | 'notifications'
  | 'settings'
  | 'executive'
  | 'address'
  | 'production'
  | 'shipping'
  | 'recovery'
  | 'ai'
  | 'whatsapp'
  | 'instagram'
  | 'analytics'
  | 'audit';

export type OsTheme = 'dark' | 'light' | 'auto';
export type Lang = 'ar' | 'en';
