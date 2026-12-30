import QRCode from 'qrcode';
import { Order, ShippingLabelMeta } from '../types/oms';
import { getDisplayFullAddress, hasLegacyStructuredAddress } from './address';

export function computeShipmentHash(order: Order): string {
  const addr = getDisplayFullAddress(order.shippingAddress);
  const itemsSig = order.items.map((i) => `${i.sku}:${i.size}:${i.qty}`).join(',');
  return [
    order.orderNumber,
    order.trackingCode || '',
    order.courier || '',
    order.customerName,
    order.phone,
    order.shippingAddress.governorate,
    addr,
    order.codAmount,
    itemsSig,
  ].join('|');
}

export function buildTrackingUrl(order: Order, overrideUrl?: string): string {
  if (overrideUrl && /^https?:\/\//i.test(overrideUrl)) return overrideUrl;
  if (order.trackingUrl && /^https?:\/\//i.test(order.trackingUrl)) return order.trackingUrl;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://creative-egy.ai.studio';
  const code = (order.trackingCode || order.orderNumber || '').trim();
  return `${origin}/?track=${encodeURIComponent(code)}#support`;
}

export function buildShippingLabelMeta(
  order: Order,
  awbOverride?: string,
  trackingUrlOverride?: string,
  prevMeta?: ShippingLabelMeta
): ShippingLabelMeta {
  const awb = (awbOverride || order.trackingCode || '').trim();
  const trackingUrl = buildTrackingUrl({ ...order, trackingCode: awb }, trackingUrlOverride);
  const billNumber = prevMeta?.billNumber || `BILL-${order.orderNumber.replace(/^CR-?/i, '')}`;
  const pdfRef = `CREATIVE-LABEL-${order.orderNumber}-${awb || 'NOAWB'}.pdf`;
  return {
    labelId: prevMeta?.labelId || `lbl-${order.id}-${Date.now()}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    awb,
    courier: order.courier || 'QP',
    trackingUrl,
    qrData: trackingUrl,
    pdfRef,
    billNumber,
    dataHash: computeShipmentHash({ ...order, trackingCode: awb }),
    createdAt: prevMeta?.createdAt || new Date().toISOString(),
    reprintedAt: prevMeta?.reprintedAt,
    printCount: prevMeta?.printCount || 0,
  };
}

export async function generateQrDataUrl(text: string, sizePx = 320): Promise<string> {
  return QRCode.toDataURL(text, {
    width: sizePx,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#000000', light: '#FFFFFF' },
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 4): string[] {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Renders a 100x150mm thermal label at 300 DPI (1181x1772px) onto an offscreen canvas
 * so both Arabic & English text + scannable QR render crisply without font-encoding issues.
 */
async function renderLabelCanvasDataUrl(order: Order): Promise<string> {
  const W = 1181;
  const H = 1772;
  const PAD = 48;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';

  // Outer crisp border
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  let y = 78;

  // 1-3. CREATIVE® Logo + Instagram + Phone
  ctx.font = '900 54px "Inter", "Arial Black", sans-serif';
  ctx.fillText('CREATIVE®', PAD, y);
  ctx.font = '700 24px "Inter", Arial, sans-serif';
  ctx.fillText('IG: @CREATIVESTORE_EG  ·  TEL: 01027078745', PAD, y + 36);

  // Governorate badge top-right
  const gov = (order.shippingAddress.governorate || 'EGYPT').toUpperCase();
  ctx.font = '800 26px "Inter", Arial, sans-serif';
  const govW = Math.min(340, ctx.measureText(gov).width + 36);
  ctx.fillStyle = '#000000';
  ctx.fillRect(W - PAD - govW, y - 42, govW, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(gov, W - PAD - govW / 2, y - 7, govW - 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#000000';

  y += 60;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();

  // 4-6. QR Code + Tracking Number + Bill Number & Date
  const awb = (order.trackingCode || '').trim();
  const trackUrl = buildTrackingUrl(order);
  const qrUrl = await generateQrDataUrl(trackUrl, 320);
  const qrImg = await loadImage(qrUrl);

  const qrSize = 270;
  const qrY = y + 22;
  ctx.drawImage(qrImg, PAD, qrY, qrSize, qrSize);

  const infoX = PAD + qrSize + 28;
  const infoMaxW = W - PAD - infoX;
  ctx.font = '700 22px "Inter", Arial, sans-serif';
  ctx.fillText(`TRACKING / AWB (${order.courier || 'QP'})`, infoX, qrY + 34);

  ctx.font = '900 44px "Courier New", monospace';
  ctx.fillText(awb || 'NO AWB', infoX, qrY + 92, infoMaxW);

  const billNo = order.shippingLabel?.billNumber || `BILL-${order.orderNumber.replace(/^CR-?/i, '')}`;
  const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-GB') : '';
  ctx.font = '700 24px "Courier New", monospace';
  ctx.fillText(`BILL: ${billNo}`, infoX, qrY + 150, infoMaxW);
  ctx.fillText(`DATE: ${dateStr}`, infoX, qrY + 190, infoMaxW);
  ctx.font = '600 20px "Inter", Arial, sans-serif';
  ctx.fillText('Scan QR to track live status', infoX, qrY + 245, infoMaxW);

  y = qrY + qrSize + 24;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();

  // 7. SHIP TO
  y += 38;
  ctx.font = '800 22px "Inter", Arial, sans-serif';
  ctx.fillText('SHIP TO:', PAD, y);
  y += 42;
  ctx.font = '900 36px "Inter", Arial, sans-serif';
  ctx.fillText(order.customerName || 'Customer', PAD, y, W - PAD * 2);
  y += 40;
  ctx.font = '800 32px "Courier New", monospace';
  ctx.fillText(order.phone || '', PAD, y, W - PAD * 2);
  y += 38;

  const addr = order.shippingAddress;
  const fullAddr = hasLegacyStructuredAddress(addr)
    ? [addr.street, addr.building ? `Bldg ${addr.building}` : '', addr.floor ? `Fl ${addr.floor}` : '', addr.apartment ? `Apt ${addr.apartment}` : ''].filter(Boolean).join(', ')
    : getDisplayFullAddress(addr);
  const fullRegion = [addr.governorate, addr.area, addr.city].filter(Boolean).join(' — ');
  ctx.font = '600 25px "Inter", Arial, sans-serif';
  if (fullRegion) {
    ctx.fillText(fullRegion, PAD, y, W - PAD * 2);
    y += 34;
  }
  for (const line of wrapLines(ctx, fullAddr || '—', W - PAD * 2, 3)) {
    ctx.fillText(line, PAD, y);
    y += 34;
  }

  y += 14;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();

  // 8. SHIPMENT CONTENTS
  y += 38;
  const totalPcs = order.items.reduce((s, it) => s + it.qty, 0);
  ctx.font = '800 22px "Inter", Arial, sans-serif';
  ctx.fillText(`SHIPMENT CONTENTS (${totalPcs} PCS)`, PAD, y);
  y += 36;
  ctx.font = '600 24px "Inter", Arial, sans-serif';
  for (const it of order.items.slice(0, 5)) {
    ctx.fillText(`${it.name}`, PAD, y, W - PAD * 2 - 220);
    ctx.textAlign = 'right';
    ctx.font = '800 24px "Courier New", monospace';
    ctx.fillText(`${it.size} × ${it.qty}`, W - PAD, y);
    ctx.textAlign = 'left';
    ctx.font = '600 24px "Inter", Arial, sans-serif';
    y += 34;
  }
  if (order.items.length > 5) {
    ctx.fillText(`+ ${order.items.length - 5} more items`, PAD, y);
    y += 32;
  }

  y += 10;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();

  // 9. NOTES
  y += 36;
  ctx.font = '800 22px "Inter", Arial, sans-serif';
  ctx.fillText(`NOTES · ORDER #${order.orderNumber}`, PAD, y);
  y += 32;
  const notesStr = [order.notes, order.trackingNote].filter(Boolean).join(' | ') || 'Open & inspect allowed before paying';
  ctx.font = '600 22px "Inter", Arial, sans-serif';
  for (const line of wrapLines(ctx, notesStr, W - PAD * 2, 2)) {
    ctx.fillText(line, PAD, y);
    y += 30;
  }

  // 10. COLLECT ON DELIVERY (COD) Box pinned near bottom
  const boxH = 148;
  const boxY = H - PAD - boxH - 28;
  ctx.lineWidth = 6;
  ctx.fillStyle = order.codAmount > 0 ? '#F4F4F5' : '#000000';
  ctx.fillRect(PAD, boxY, W - PAD * 2, boxH);
  ctx.strokeRect(PAD, boxY, W - PAD * 2, boxH);

  ctx.fillStyle = order.codAmount > 0 ? '#000000' : '#FFFFFF';
  ctx.font = '800 24px "Inter", Arial, sans-serif';
  ctx.fillText(
    order.codAmount > 0 ? 'COLLECT ON DELIVERY (COD)' : 'PAYMENT STATUS (PREPAID)',
    PAD + 24,
    boxY + 46
  );
  ctx.font = '700 22px "Courier New", monospace';
  ctx.fillText(order.paymentMethod, PAD + 24, boxY + 90);

  ctx.textAlign = 'right';
  ctx.font = '900 56px "Courier New", monospace';
  ctx.fillText(
    order.codAmount > 0 ? `LE ${order.codAmount.toLocaleString()}` : 'LE 0',
    W - PAD - 24,
    boxY + 104
  );
  ctx.textAlign = 'left';

  ctx.fillStyle = '#000000';
  ctx.font = '700 18px "Inter", Arial, sans-serif';
  ctx.fillText('CREATIVE® · MADE IN EGYPT · 10-DAY SIZE EXCHANGE', PAD, H - 30);

  return canvas.toDataURL('image/png');
}

/**
 * Generates an exact 100x150mm Portrait Thermal PDF (1 page per order, zero margins).
 */
export async function generateShippingLabelsPdf(orders: Order[], filename?: string): Promise<string> {
  const validOrders = orders.filter((o) => Boolean((o.trackingCode || '').trim()));
  if (!validOrders.length) {
    throw new Error('لا توجد أوردرات برقم تتبع (AWB) حقيقي لإنشاء PDF.');
  }

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [100, 150],
    compress: true,
  });

  for (let i = 0; i < validOrders.length; i++) {
    if (i > 0) doc.addPage([100, 150], 'portrait');
    const pngDataUrl = await renderLabelCanvasDataUrl(validOrders[i]);
    doc.addImage(pngDataUrl, 'PNG', 0, 0, 100, 150, undefined, 'FAST');
  }

  const outName =
    filename ||
    (validOrders.length === 1
      ? `CREATIVE-LABEL-${validOrders[0].orderNumber}-${validOrders[0].trackingCode}.pdf`
      : `CREATIVE-LABELS-BATCH-${validOrders.length}-${new Date().toISOString().slice(0, 10)}.pdf`);

  doc.save(outName);
  return outName;
}
