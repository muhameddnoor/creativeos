import {
  AuditLog,
  Customer,
  DeliveryRecoveryTask,
  IntegrationStatus,
  NotificationItem,
  Order,
  ProductionBatch,
  Shipment,
} from '../types/oms';

const now = Date.now();
const hrsAgo = (h: number) => new Date(now - h * 3600_000).toISOString();

export const INTEGRATIONS_REGISTRY: IntegrationStatus[] = [
  {
    id: 'shopify',
    name: 'Shopify Store Sync',
    nameAr: 'مزامنة متجر Shopify',
    description: 'Pull live orders & webhooks from your Shopify store into the 12-stage pipeline.',
    descriptionAr: 'سحب الطلبات والـ Webhooks مباشرة من متجر Shopify إلى مسار الـ 12 مرحلة.',
    status: 'AWAITING_CREDENTIALS',
    envVars: ['SHOPIFY_STORE_DOMAIN', 'SHOPIFY_ADMIN_ACCESS_TOKEN', 'SHOPIFY_WEBHOOK_SECRET'],
    webhookNote: 'POST /api/webhooks/shopify/orders-create',
  },
  {
    id: 'whatsapp',
    name: 'Meta WhatsApp Cloud API',
    nameAr: 'واتساب كلاود API (Meta)',
    description: 'Automated address verification & delivery recovery templates (architecture ready).',
    descriptionAr: 'رسائل تأكيد العناوين ومتابعة عدم الرد تلقائياً (جاهز للربط على السيرفر).',
    status: 'AWAITING_CREDENTIALS',
    envVars: ['WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_BUSINESS_ACCOUNT_ID', 'WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_WEBHOOK_VERIFY_TOKEN'],
    webhookNote: 'GET/POST /api/webhooks/whatsapp',
  },
  {
    id: 'instagram',
    name: 'Instagram Business API',
    nameAr: 'إنستغرام للأعمال API',
    description: 'DM inbox capture & comment-to-order routing for @creativestore_eg (58.6K+).',
    descriptionAr: 'استقبال رسايل الإنستجرام وتحويل الكومنتات لطلبات لحساب @creativestore_eg.',
    status: 'AWAITING_CREDENTIALS',
    envVars: ['META_APP_ID', 'META_APP_SECRET', 'INSTAGRAM_BUSINESS_ACCOUNT_ID', 'META_SYSTEM_USER_ACCESS_TOKEN'],
    webhookNote: 'POST /api/webhooks/instagram',
  },
  {
    id: 'enjad',
    name: 'Enjad Shipping Courier',
    nameAr: 'شركة شحن Enjad',
    description: 'One-click AWB generation, COD tracking, and live status sync via server proxy.',
    descriptionAr: 'إنشاء بوليصة الشحن وتتبع مبالغ الـ COD وتحديث الحالات من السيرفر.',
    status: 'AWAITING_CREDENTIALS',
    envVars: ['ENJAD_API_BASE_URL', 'ENJAD_API_KEY', 'ENJAD_MERCHANT_ID', 'ENJAD_WEBHOOK_SECRET'],
    webhookNote: 'POST /api/webhooks/enjad/status',
  },
  {
    id: 'gemini',
    name: 'Gemini AI Operations Proxy',
    nameAr: 'ذكاء اصطناعي Gemini (عبر السيرفر)',
    description: 'Order anomaly detection, address risk scoring & reply drafts with mandatory human approval.',
    descriptionAr: 'كشف أخطاء الطلبات والمخاطر واقتراح الردود مع موافقة بشرية إلزامية.',
    status: 'AWAITING_CREDENTIALS',
    envVars: ['GEMINI_API_KEY'],
    webhookNote: 'POST /api/ai/analyze-order (Server-only)',
  },
];

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1', name: 'Youssef Tarek', phone: '01023456789', email: 'youssef@example.com',
    governorate: 'Cairo', totalOrders: 4, deliveredCount: 3, returnedCount: 0,
    totalSpent: 3800, avgOrderValue: 950, tags: ['VIP', 'Repeat Buyer'], isDemo: true, createdAt: hrsAgo(640),
  },
  {
    id: 'cust-2', name: 'Mariam Hassan', phone: '01198765432',
    governorate: 'Alexandria', totalOrders: 2, deliveredCount: 2, returnedCount: 0,
    totalSpent: 1750, avgOrderValue: 875, tags: ['Bundle Buyer'], isDemo: true, createdAt: hrsAgo(420),
  },
  {
    id: 'cust-3', name: 'Karim Adel', phone: '01244556677',
    governorate: 'Giza', totalOrders: 3, deliveredCount: 2, returnedCount: 1,
    totalSpent: 2850, avgOrderValue: 950, tags: ['High Risk COD'], isDemo: true, createdAt: hrsAgo(310),
  },
  {
    id: 'cust-4', name: 'Salma Mahmoud', phone: '01066778899',
    governorate: 'Cairo', totalOrders: 1, deliveredCount: 0, returnedCount: 0,
    totalSpent: 1900, avgOrderValue: 1900, tags: ['Custom Studio'], isDemo: true, createdAt: hrsAgo(48),
  },
  {
    id: 'cust-5', name: 'Omar El-Sayed', phone: '01511223344',
    governorate: 'Mansoura', totalOrders: 2, deliveredCount: 1, returnedCount: 0,
    totalSpent: 1900, avgOrderValue: 950, tags: ['InstaPay'], isDemo: true, createdAt: hrsAgo(180),
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-1001', orderNumber: 'CR-4821', customerId: 'cust-1', customerName: 'Youssef Tarek', phone: '01023456789',
    shippingAddress: { governorate: 'Cairo', area: 'Nasr City', street: 'Ibn Hany Al Andalosi St', building: '17', floor: '4', apartment: '8', landmark: 'Near City Stars', mapUrl: 'https://www.google.com/maps?q=30.0626,31.3285' },
    addressVerified: true, fitProfile: { heightCm: 179, weightKg: 76 },
    stage: '06_IN_PRODUCTION', extraStatuses: ['DEPOSIT_PAID'],
    paymentMethod: 'INSTAPAY', depositStatus: 'DEPOSIT_PAID', depositAmount: 456, codAmount: 1369,
    subtotal: 1900, discount: 150, shippingFee: 75, total: 1825, source: 'STOREFRONT',
    batchId: 'batch-26a',
    items: [
      { id: 'it-1', sku: 'CR-01', name: 'Melting Chrome Crewneck', color: 'Washed Black', size: 'M', qty: 1, unitPrice: 950, productionStatus: 'DONE', completedAt: hrsAgo(2), completedBy: 'Production Lead' },
      { id: 'it-2', sku: 'CR-02', name: 'Project Self Destruction', color: 'Washed Black', size: 'L', qty: 1, unitPrice: 950, productionStatus: 'PENDING' },
    ],
    timeline: [
      { at: hrsAgo(12), actor: 'System', label: 'Order created via Storefront', labelAr: 'تم إنشاء الطلب من المتجر', stage: '01_NEW_ORDER' },
      { at: hrsAgo(8), actor: 'Owner', label: 'Address verified & 25% deposit confirmed', labelAr: 'تم تأكيد العنوان ومقدم 25%', stage: '04_CONFIRMED' },
      { at: hrsAgo(4), actor: 'Production', label: 'Assigned to batch B-26A', labelAr: 'تمت الإضافة لدفعة الإنتاج B-26A', stage: '06_IN_PRODUCTION' },
    ],
    isDemo: true, createdAt: hrsAgo(12), updatedAt: hrsAgo(2),
  },
  {
    id: 'ord-1002', orderNumber: 'CR-4822', customerId: 'cust-4', customerName: 'Salma Mahmoud', phone: '01066778899',
    shippingAddress: { governorate: 'Cairo', area: 'Maadi', street: '', building: '', floor: '', apartment: '' },
    addressVerified: false, fitProfile: { heightCm: 168, weightKg: 62 },
    stage: '02_NEEDS_ADDRESS_CONFIRMATION', extraStatuses: ['DEPOSIT_PENDING', 'NEEDS_REVIEW'],
    paymentMethod: 'VODAFONE_CASH', depositStatus: 'DEPOSIT_PENDING', depositAmount: 256, codAmount: 769,
    subtotal: 950, discount: 0, shippingFee: 75, total: 1025, source: 'INSTAGRAM',
    notes: 'Missing building & apartment number from IG DM',
    items: [
      { id: 'it-3', sku: 'CUST-01', name: 'Custom Crewneck #01', color: 'Oxblood', size: 'S', qty: 1, unitPrice: 950, isCustom: true, customNote: 'F: CREATIVE Oswald Curve + Star | B: EST.22', productionStatus: 'PENDING' },
    ],
    timeline: [
      { at: hrsAgo(5), actor: 'System', label: 'Captured from Instagram inquiry', labelAr: 'تم تسجيل الطلب من إنستجرام', stage: '01_NEW_ORDER' },
      { at: hrsAgo(4.5), actor: 'AI Check', label: 'Flagged incomplete street & building #', labelAr: 'تنبيه: رقم العمارة والشارع ناقصان', stage: '02_NEEDS_ADDRESS_CONFIRMATION' },
    ],
    isDemo: true, createdAt: hrsAgo(5), updatedAt: hrsAgo(4.5),
  },
  {
    id: 'ord-1003', orderNumber: 'CR-4823', customerId: 'cust-2', customerName: 'Mariam Hassan', phone: '01198765432',
    shippingAddress: { governorate: 'Alexandria', area: 'Smouha', street: 'Fawzy Moaz St', building: '42', floor: '6', apartment: '12' },
    addressVerified: true, fitProfile: { heightCm: 170, weightKg: 65 },
    stage: '08_READY_TO_PACK', extraStatuses: ['DEPOSIT_PAID'],
    paymentMethod: 'ONLINE', depositStatus: 'FULL_PAID', depositAmount: 1750, codAmount: 0,
    subtotal: 1900, discount: 150, shippingFee: 0, total: 1750, source: 'STOREFRONT',
    items: [
      { id: 'it-4', sku: 'CR-04', name: 'Cyber Tribal Crewneck', color: 'Washed Black', size: 'S', qty: 1, unitPrice: 950, productionStatus: 'DONE', completedAt: hrsAgo(6), completedBy: 'Production Lead' },
      { id: 'it-5', sku: 'CR-06', name: "No More Talk / Let's Fight", color: 'Washed Black', size: 'M', qty: 1, unitPrice: 950, productionStatus: 'DONE', completedAt: hrsAgo(5), completedBy: 'Production Lead' },
    ],
    timeline: [
      { at: hrsAgo(26), actor: 'System', label: 'Order created (100% Prepaid)', labelAr: 'طلب مدفوع بالكامل أونلاين', stage: '01_NEW_ORDER' },
      { at: hrsAgo(5), actor: 'Production', label: 'All items completed — Ready to pack', labelAr: 'اكتملت كل القطع — جاهز للتغليف', stage: '08_READY_TO_PACK' },
    ],
    isDemo: true, createdAt: hrsAgo(26), updatedAt: hrsAgo(5),
  },
  {
    id: 'ord-1004', orderNumber: 'CR-4824', customerId: 'cust-3', customerName: 'Karim Adel', phone: '01244556677',
    shippingAddress: { governorate: 'Giza', area: 'Sheikh Zayed', street: 'Al Bustan St', building: '9', floor: '2', apartment: '4' },
    addressVerified: true,
    stage: '11_SHIPPED', extraStatuses: ['DELIVERY_NO_ANSWER'],
    paymentMethod: 'COD', depositStatus: 'NONE', depositAmount: 0, codAmount: 1025,
    subtotal: 950, discount: 0, shippingFee: 75, total: 1025, source: 'STOREFRONT',
    trackingCode: 'ENJ-902841',
    items: [
      { id: 'it-6', sku: 'CR-03', name: 'U.S.A. Army Crest Crewneck', color: 'Washed Black', size: 'L', qty: 1, unitPrice: 950, productionStatus: 'DONE' },
    ],
    timeline: [
      { at: hrsAgo(48), actor: 'Shipping', label: 'Dispatched via Enjad (ENJ-902841)', labelAr: 'تم الإرسال عبر Enjad', stage: '11_SHIPPED' },
      { at: hrsAgo(3), actor: 'Courier', label: 'Delivery attempt — no answer', labelAr: 'محاولة توصيل — العميل لا يرد', stage: 'DELIVERY_NO_ANSWER' },
    ],
    isDemo: true, createdAt: hrsAgo(54), updatedAt: hrsAgo(3),
  },
  {
    id: 'ord-1005', orderNumber: 'CR-4825', customerId: 'cust-5', customerName: 'Omar El-Sayed', phone: '01511223344',
    shippingAddress: { governorate: 'Mansoura', area: 'Al Mashaya', street: 'Corniche Rd', building: '22', floor: '3', apartment: '5' },
    addressVerified: true,
    stage: '12_DELIVERED', extraStatuses: [],
    paymentMethod: 'INSTAPAY', depositStatus: 'FULL_PAID', depositAmount: 950, codAmount: 0,
    subtotal: 950, discount: 0, shippingFee: 0, total: 950, source: 'WHATSAPP',
    trackingCode: 'ENJ-902104',
    items: [
      { id: 'it-7', sku: 'CR-07', name: '7.86 Washed Crewneck', color: 'Washed Black', size: 'L', qty: 1, unitPrice: 950, productionStatus: 'DONE' },
    ],
    timeline: [
      { at: hrsAgo(90), actor: 'Shipping', label: 'Delivered & signed', labelAr: 'تم التسليم بنجاح', stage: '12_DELIVERED' },
    ],
    isDemo: true, createdAt: hrsAgo(110), updatedAt: hrsAgo(90),
  },
  {
    id: 'ord-1006', orderNumber: 'CR-4826', customerId: 'cust-1', customerName: 'Youssef Tarek', phone: '01023456789',
    shippingAddress: { governorate: 'Cairo', area: 'New Cairo', street: '5th Settlement Zone 3', building: '8', floor: '1', apartment: '2' },
    addressVerified: true,
    stage: '04_CONFIRMED', extraStatuses: ['DEPOSIT_PAID'],
    paymentMethod: 'INSTAPAY', depositStatus: 'DEPOSIT_PAID', depositAmount: 256, codAmount: 769,
    subtotal: 950, discount: 0, shippingFee: 75, total: 1025, source: 'STOREFRONT',
    items: [
      { id: 'it-8', sku: 'CR-05', name: "It's Never Luck Crewneck", color: 'Washed Black', size: 'M', qty: 1, unitPrice: 950, productionStatus: 'PENDING' },
    ],
    timeline: [
      { at: hrsAgo(1.5), actor: 'Owner', label: 'Order confirmed & queued for production', labelAr: 'تم تأكيد الطلب وجاهز للتحويل للإنتاج', stage: '04_CONFIRMED' },
    ],
    isDemo: true, createdAt: hrsAgo(3), updatedAt: hrsAgo(1.5),
  },
];

export const MOCK_BATCHES: ProductionBatch[] = [
  { id: 'batch-26a', batchCode: 'B-26A', title: 'Drop 26 — Cairo Heavy Fleece Run', status: 'IN_PROGRESS', orderIds: ['ord-1001'], createdAt: hrsAgo(10), isDemo: true },
  { id: 'batch-26b', batchCode: 'B-26B', title: 'Custom Studio DTF Batch', status: 'OPEN', orderIds: ['ord-1006'], createdAt: hrsAgo(2), isDemo: true },
];

export const MOCK_SHIPMENTS: Shipment[] = [
  { id: 'shp-1', orderId: 'ord-1003', orderNumber: 'CR-4823', carrier: 'ENJAD', codAmount: 0, status: 'READY_TO_PACK', isDemo: true },
  { id: 'shp-2', orderId: 'ord-1004', orderNumber: 'CR-4824', carrier: 'ENJAD', trackingNumber: 'ENJ-902841', codAmount: 1025, status: 'ISSUE', dispatchedAt: hrsAgo(48), isDemo: true },
  { id: 'shp-3', orderId: 'ord-1005', orderNumber: 'CR-4825', carrier: 'ENJAD', trackingNumber: 'ENJ-902104', codAmount: 0, status: 'DELIVERED', dispatchedAt: hrsAgo(100), isDemo: true },
];

export const MOCK_RECOVERY: DeliveryRecoveryTask[] = [
  {
    id: 'rec-1', orderId: 'ord-1004', orderNumber: 'CR-4824', customerName: 'Karim Adel', phone: '01244556677',
    reason: 'DELIVERY_NO_ANSWER', attempts: 2, status: 'OPEN', nextActionAt: new Date(now + 4 * 3600_000).toISOString(),
    notes: 'Courier tried twice in Sheikh Zayed. Send WhatsApp follow-up to confirm evening slot.',
    isDemo: true,
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'ntf-1', title: 'Incomplete Address Flagged', titleAr: 'تنبيه: عنوان غير مكتمل',
    body: 'CR-4822 (Salma Mahmoud) is missing building and apartment number.',
    bodyAr: 'الطلب CR-4822 ناقص رقم العمارة والشقة قبل بدء الإنتاج.',
    severity: 'warning', read: false, orderId: 'ord-1002', createdAt: hrsAgo(4.5), isDemo: true,
  },
  {
    id: 'ntf-2', title: 'Delivery Recovery Needed', titleAr: 'مطلوب إعادة تواصل للتسليم',
    body: 'CR-4824 returned DELIVERY_NO_ANSWER on Enjad courier attempt #2.',
    bodyAr: 'الطلب CR-4824 حالة العميل لا يرد — مطلوب جدولة جديدة.',
    severity: 'danger', read: false, orderId: 'ord-1004', createdAt: hrsAgo(3), isDemo: true,
  },
  {
    id: 'ntf-3', title: 'Order Ready To Pack', titleAr: 'طلب جاهز للتغليف والشحن',
    body: 'CR-4823 completed all 2 production items and is paid in full.',
    bodyAr: 'الطلب CR-4823 أنهى الإنتاج ومدفوع بالكامل — جاهز للتغليف.',
    severity: 'success', read: true, orderId: 'ord-1003', createdAt: hrsAgo(5), isDemo: true,
  },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1', actorId: 'staff-owner', actorName: 'CREATIVE Owner', actorRole: 'OWNER',
    action: 'PRODUCTION_ITEM_DONE', entityType: 'PRODUCTION', entityId: 'CR-4821',
    details: 'Marked CR-01 Melting Chrome Crewneck (M) as DONE', createdAt: hrsAgo(2), isDemo: true,
  },
  {
    id: 'log-2', actorId: 'staff-owner', actorName: 'CREATIVE Owner', actorRole: 'OWNER',
    action: 'STAGE_CHANGE', entityType: 'ORDER', entityId: 'CR-4826',
    details: '03_PENDING_CONFIRMATION → 04_CONFIRMED (Deposit verified)', createdAt: hrsAgo(1.5), isDemo: true,
  },
];
