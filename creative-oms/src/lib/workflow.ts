import { Order, OrderStage } from '../types/oms';

export const ORDER_STAGES: OrderStage[] = [
  '01_NEW_ORDER',
  '02_NEEDS_ADDRESS_CONFIRMATION',
  '03_PENDING_CONFIRMATION',
  '04_CONFIRMED',
  '05_WAITING_PRODUCTION',
  '06_IN_PRODUCTION',
  '07_PRODUCTION_DONE',
  '08_READY_TO_PACK',
  '09_READY_TO_SHIP',
  '10_SENT_TO_ENJAD',
  '11_SHIPPED',
  '12_DELIVERED',
];

export const STAGE_LABELS: Record<OrderStage, { en: string; ar: string; color: string }> = {
  '01_NEW_ORDER': { en: 'New Order', ar: 'طلب جديد', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  '02_NEEDS_ADDRESS_CONFIRMATION': { en: 'Needs Address', ar: 'مراجعة العنوان', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  '03_PENDING_CONFIRMATION': { en: 'Pending Confirm', ar: 'بانتظار التأكيد', color: 'bg-yellow-50 text-yellow-800 border-yellow-200' },
  '04_CONFIRMED': { en: 'Confirmed', ar: 'مؤكّد', color: 'bg-slate-900 text-white border-slate-900' },
  '05_WAITING_PRODUCTION': { en: 'Waiting Production', ar: 'انتظار الإنتاج', color: 'bg-slate-100 text-slate-800 border-slate-300' },
  '06_IN_PRODUCTION': { en: 'In Production', ar: 'قيد الإنتاج', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  '07_PRODUCTION_DONE': { en: 'Production Done', ar: 'انتهى الإنتاج', color: 'bg-sky-50 text-sky-800 border-sky-200' },
  '08_READY_TO_PACK': { en: 'Ready To Pack', ar: 'جاهز للتغليف', color: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  '09_READY_TO_SHIP': { en: 'Ready To Ship', ar: 'جاهز للشحن', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  '10_SENT_TO_ENJAD': { en: 'Sent To Enjad', ar: 'تم الإرسال لـ Enjad', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  '11_SHIPPED': { en: 'Shipped', ar: 'تم الشحن', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  '12_DELIVERED': { en: 'Delivered', ar: 'تم التسليم', color: 'bg-emerald-600 text-white border-emerald-600' },
};

export function isAddressComplete(order: Order): boolean {
  const a = order.shippingAddress;
  return Boolean(
    a.governorate?.trim() &&
    a.area?.trim() &&
    a.street?.trim() &&
    a.building?.trim() &&
    a.apartment?.trim()
  );
}

export interface TransitionResult {
  allowed: boolean;
  reasonEn?: string;
  reasonAr?: string;
}

/**
 * Strict transition validator:
 * - Blocks confirmation if address or required contact details are missing.
 * - Blocks production stages until order is confirmed & addressVerified === true.
 * - Blocks shipping stages until every order item has productionStatus === 'DONE'.
 */
export function validateStageTransition(order: Order, next: OrderStage): TransitionResult {
  const currentIdx = ORDER_STAGES.indexOf(order.stage);
  const nextIdx = ORDER_STAGES.indexOf(next);

  if (nextIdx === -1) {
    return { allowed: false, reasonEn: 'Invalid target stage.', reasonAr: 'مرحلة غير صالحة.' };
  }

  // Prevent skipping more than 1 step forward except to NEEDS_ADDRESS_CONFIRMATION
  if (nextIdx > currentIdx + 1 && next !== '02_NEEDS_ADDRESS_CONFIRMATION') {
    const canAutoJumpToConfirm = currentIdx === 0 && next === '03_PENDING_CONFIRMATION';
    if (!canAutoJumpToConfirm) {
      return {
        allowed: false,
        reasonEn: 'Cannot skip workflow stages — advance sequentially.',
        reasonAr: 'لا يمكن تخطّي المراحل — يجب التدرّج وفق المسار الصارم.',
      };
    }
  }

  if (next === '04_CONFIRMED') {
    if (!order.customerName?.trim() || !order.phone?.trim()) {
      return {
        allowed: false,
        reasonEn: 'Customer name and phone are required before confirming.',
        reasonAr: 'لا يمكن التأكيد بدون اسم ورقم هاتف العميل.',
      };
    }
    if (!isAddressComplete(order) || !order.addressVerified) {
      return {
        allowed: false,
        reasonEn: 'Address must be complete and verified in Address Verification first.',
        reasonAr: 'يجب استكمال العنوان وتأكيده أولاً من وحدة مراجعة العناوين.',
      };
    }
  }

  if (['05_WAITING_PRODUCTION', '06_IN_PRODUCTION', '07_PRODUCTION_DONE'].includes(next)) {
    if (!order.addressVerified || currentIdx < 3) {
      return {
        allowed: false,
        reasonEn: 'Cannot start production before order confirmation and address verification.',
        reasonAr: 'ممنوع بدء الإنتاج قبل تأكيد الطلب وتوثيق العنوان.',
      };
    }
  }

  if (['08_READY_TO_PACK', '09_READY_TO_SHIP', '10_SENT_TO_ENJAD'].includes(next)) {
    const allDone = order.items.length > 0 && order.items.every((i) => i.productionStatus === 'DONE');
    if (!allDone) {
      return {
        allowed: false,
        reasonEn: 'All order pieces must be marked DONE in Production Manager before packing/shipping.',
        reasonAr: 'يجب تعليم جميع القطع بـ DONE في الإنتاج قبل التغليف أو الشحن.',
      };
    }
  }

  return { allowed: true };
}

export function getNextStage(stage: OrderStage): OrderStage | null {
  const idx = ORDER_STAGES.indexOf(stage);
  if (idx < 0 || idx >= ORDER_STAGES.length - 1) return null;
  return ORDER_STAGES[idx + 1];
}
