import { Order, OrderStage } from '../types/oms';
import { getDisplayFullAddress } from './address';

const QP_HEADERS = [
  'serial',
  'full name',
  'phone',
  'address',
  'total amount',
  'total fees',
  'COD',
  'Collected',
  'Returned',
  'notes',
  'order date',
  'shipment contents',
  'weight',
  'city',
  'status',
  'status note',
  'reference ID',
  'customer serial',
];

const GOV_TO_QP_CITY: Record<string, string> = {
  cairo: 'قاهره',
  giza: 'جيزة',
  alexandria: 'اسكندريه',
  alex: 'اسكندريه',
  qalyubia: 'القليوبية',
  dakahlia: 'دقهلية',
  sharqia: 'شرقية',
  gharbia: 'غربية',
  monufia: 'المنوفية',
  beheira: 'البحيرة',
  kafr: 'كفر الشيخ',
  ismailia: 'اسماعيلية',
  suez: 'سويس',
  'port said': 'بورسعيد',
  damietta: 'دمياط',
  fayoum: 'فيوم',
  'beni suef': 'بني سويف',
  minya: 'منيا',
  asyut: 'اسيوط',
  assiut: 'اسيوط',
  sohag: 'سوهاج',
  qena: 'قنا',
  luxor: 'اقصر',
  aswan: 'اسوان',
  'red sea': 'بحر الاحمر',
  hurghada: 'الغردقة',
  matrouh: 'مطروح',
  sharm: 'شرم الشيخ',
};

export function mapGovernorateToQpCity(gov: string): string {
  const clean = String(gov || '').trim();
  if (!clean) return 'قاهره';
  if (/[\u0600-\u06FF]/.test(clean)) return clean;
  const lower = clean.toLowerCase();
  for (const [k, v] of Object.entries(QP_HEADERS.length ? GOV_TO_QP_CITY : {})) {
    if (lower.includes(k)) return v;
  }
  return clean;
}

function stageToQpStatus(stage: OrderStage): string {
  if (stage === '12_DELIVERED') return 'Delivered';
  if (stage === '11_SHIPPED' || stage === '10_SENT_TO_ENJAD') return 'In Transit';
  return 'Pending';
}

export async function exportOrdersToQpExcel(orders: Order[], filename = 'SHEET_ORDERS.xlsx'): Promise<void> {
  const XLSX = await import('xlsx');
  const rows = orders.map((o) => {
    const itemsSummary = o.items.map((it) => `${it.name} (${it.size}x${it.qty})`).join(' + ') || 'ملابس';
    const addr = getDisplayFullAddress(o.shippingAddress) || o.shippingAddress.governorate || '';
    const notesText = [`رقم الأوردر: ${o.orderNumber}`, o.notes || ''].filter(Boolean).join(' | ');
    return {
      serial: o.trackingCode || '',
      'full name': o.customerName || '',
      phone: o.phone || '',
      address: addr,
      'total amount': Number(o.total || 0),
      'total fees': Number(o.shippingFee || 0),
      COD: Number(o.codAmount || 0),
      Collected: '',
      Returned: '',
      notes: notesText,
      'order date': (o.createdAt || new Date().toISOString()).slice(0, 10),
      'shipment contents': itemsSummary,
      weight: 1,
      city: mapGovernorateToQpCity(o.shippingAddress.governorate),
      status: stageToQpStatus(o.stage),
      'status note': o.trackingNote || '',
      'reference ID': o.orderNumber,
      'customer serial': '',
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows, { header: QP_HEADERS });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, filename);
}

export interface ImportedQpRow {
  serial: string;
  fullName: string;
  phone: string;
  address: string;
  totalAmount: number;
  shippingFee: number;
  codAmount: number;
  notes: string;
  orderDate: string;
  contents: string;
  city: string;
  status: string;
  statusNote: string;
  referenceId: string;
}

export function mapQpStatusToStage(status: string): OrderStage {
  const s = String(status || '').trim().toLowerCase();
  if (s.includes('deliv') && !s.includes('undeliv')) return '12_DELIVERED';
  if (s.includes('transit') || s.includes('ship') || s.includes('out') || s.includes('undeliv')) return '11_SHIPPED';
  return '10_SENT_TO_ENJAD';
}

export async function parseQpExcelFile(file: File): Promise<ImportedQpRow[]> {
  const XLSX = await import('xlsx');
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];
  const ws = wb.Sheets[firstSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

  return rawRows
    .map((r) => {
      const get = (...keys: string[]) => {
        for (const k of keys) {
          const found = Object.keys(r).find((rk) => rk.trim().toLowerCase() === k.toLowerCase());
          if (found && r[found] !== undefined && r[found] !== '') return String(r[found]).trim();
        }
        return '';
      };
      const num = (...keys: string[]) => {
        const v = Number(get(...keys).replace(/[^\d.-]/g, ''));
        return Number.isFinite(v) ? v : 0;
      };
      const fullName = get('full name', 'name', 'customer', 'الاسم');
      const phone = get('phone', 'mobile', 'الموبايل');
      const serial = get('serial', 'awb', 'tracking', 'رقم البوليصة');
      const notes = get('notes', 'note', 'ملاحظات');
      let refId = get('reference ID', 'reference', 'orderNumber', 'رقم الطلب');
      if (!refId && notes) {
        const m = notes.match(/#?(CR-\d+|\d{3,8})/i);
        if (m) refId = m[1].startsWith('CR-') ? m[1].toUpperCase() : `CR-${m[1]}`;
      }
      return {
        serial,
        fullName,
        phone,
        address: get('address', 'العنوان'),
        totalAmount: num('total amount', 'total', 'الإجمالي'),
        shippingFee: num('total fees', 'shipping', 'الشحن'),
        codAmount: num('COD', 'codAmount', 'التحصيل'),
        notes,
        orderDate: get('order date', 'date'),
        contents: get('shipment contents', 'contents', 'items'),
        city: get('city', 'governorate', 'المحافظة'),
        status: get('status', 'الحالة'),
        statusNote: get('status note', 'statusNote'),
        referenceId: refId,
      };
    })
    .filter((row) => Boolean(row.fullName || row.phone || row.serial));
}
