import { Order, OrderStage } from '../types/oms';
import { STAGE_LABELS } from './workflow';

export interface PublicTrackingItem {
  name: string;
  size: string;
  color: string;
  qty: number;
}

export interface PublicTrackingTimelineEntry {
  at: string;
  label: string;
  labelAr: string;
  stage?: string;
}

export interface PublicOrderTracking {
  orderNumber: string;
  stage: OrderStage;
  stageLabelEn: string;
  stageLabelAr: string;
  stepIndex: number; // 1..5
  statusLabelEn: string;
  statusLabelAr: string;
  trackingCode: string;
  courier: string;
  publicNote: string;
  customerFirstName: string;
  governorate: string;
  items: PublicTrackingItem[];
  total: number;
  paymentMethod: string;
  isCancelled: boolean;
  isReturned: boolean;
  timeline: PublicTrackingTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

/** Normalizes any order number or tracking code to a safe uppercase Firestore doc ID. */
export function normalizeTrackingKey(raw: string | undefined | null): string {
  return String(raw || '')
    .trim()
    .replace(/^#+/, '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function getCustomerStepInfo(stage: OrderStage): {
  stepIndex: number;
  en: string;
  ar: string;
} {
  switch (stage) {
    case '01_NEW_ORDER':
    case '02_NEEDS_ADDRESS_CONFIRMATION':
    case '03_PENDING_CONFIRMATION':
      return { stepIndex: 1, en: 'Order Received', ar: 'تم استلام الطلب' };
    case '04_CONFIRMED':
      return { stepIndex: 2, en: 'Order Confirmed', ar: 'تم تأكيد الطلب' };
    case '05_WAITING_PRODUCTION':
    case '06_IN_PRODUCTION':
    case '07_PRODUCTION_DONE':
    case '08_READY_TO_PACK':
    case '09_READY_TO_SHIP':
      return { stepIndex: 3, en: 'Preparing Order', ar: 'جاري تجهيز الطلب' };
    case '10_SENT_TO_ENJAD':
    case '11_SHIPPED':
      return { stepIndex: 4, en: 'Shipped', ar: 'تم الشحن' };
    case '12_DELIVERED':
      return { stepIndex: 5, en: 'Delivered', ar: 'تم التسليم' };
    default:
      return { stepIndex: 1, en: 'Order Received', ar: 'تم استلام الطلب' };
  }
}

/**
 * Builds a strictly sanitized public tracking snapshot (NO phone, street, building,
 * apartment, landmark, postalCode, or payment references).
 */
export function buildPublicTrackingPayload(order: Order): PublicOrderTracking {
  const stageMeta = STAGE_LABELS[order.stage] || STAGE_LABELS['01_NEW_ORDER'];
  const step = getCustomerStepInfo(order.stage);
  const firstName = String(order.customerName || 'Customer').trim().split(/\s+/)[0] || 'Customer';
  const extras = Array.isArray(order.extraStatuses) ? order.extraStatuses : [];
  const nowIso = new Date().toISOString();

  return {
    orderNumber: normalizeTrackingKey(order.orderNumber) || String(order.orderNumber || '').slice(0, 64),
    stage: order.stage,
    stageLabelEn: stageMeta.en,
    stageLabelAr: stageMeta.ar,
    stepIndex: step.stepIndex,
    statusLabelEn: step.en,
    statusLabelAr: step.ar,
    trackingCode: String(order.trackingCode || '').trim().slice(0, 64),
    courier: String(order.courier || '').trim().slice(0, 64),
    publicNote: String(order.trackingNote || '').trim().slice(0, 400),
    customerFirstName: firstName.slice(0, 48),
    governorate: String(order.shippingAddress?.governorate || '').trim().slice(0, 64),
    items: (order.items || []).slice(0, 50).map((it) => ({
      name: String(it.name || 'CREATIVE Piece').slice(0, 120),
      size: String(it.size || '').slice(0, 16),
      color: String(it.color || '').slice(0, 40),
      qty: Math.max(1, Number(it.qty) || 1),
    })),
    total: Math.max(0, Math.round(Number(order.total) || 0)),
    paymentMethod: String(order.paymentMethod || 'COD').slice(0, 32),
    isCancelled: extras.includes('CANCELLED'),
    isReturned: extras.includes('RETURNED'),
    timeline: (order.timeline || []).slice(-20).map((ev) => ({
      at: String(ev.at || nowIso).slice(0, 64),
      label: String(ev.label || '').slice(0, 160),
      labelAr: String(ev.labelAr || ev.label || '').slice(0, 160),
      ...(ev.stage ? { stage: String(ev.stage).slice(0, 64) } : {}),
    })),
    createdAt: String(order.createdAt || nowIso).slice(0, 64),
    updatedAt: String(order.updatedAt || nowIso).slice(0, 64),
  };
}
