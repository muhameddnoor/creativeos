import { Order, ShippingAddress } from '../types/oms';

function cleanStr(v: unknown): string {
  if (v === undefined || v === null) return '';
  return String(v).trim();
}

function firstNonEmpty(...vals: unknown[]): string {
  for (const v of vals) {
    const s = cleanStr(v);
    if (s) return s;
  }
  return '';
}

/** Rejects NaN, 0/0, out-of-range, and the legacy fake Cairo placeholder (30.0444, 31.2357) */
export function hasValidCoordinates(lat?: number | null, lng?: number | null): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
  if (lat === 0 && lng === 0) return false;
  if (Math.abs(lat - 30.0444) < 0.0001 && Math.abs(lng - 31.2357) < 0.0001) return false;
  return true;
}

export function extractCoordsFromUrl(url?: string): { lat: number; lng: number } | null {
  if (!url) return null;
  const s = String(url);
  if (s.includes('30.0444,31.2357')) return null;
  const m = s.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i) || s.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return hasValidCoordinates(lat, lng) ? { lat, lng } : null;
}

/** Returns a real Google Maps coordinate link ONLY if genuine coordinates exist; never invents a pin. */
export function getRealMapUrl(addr: ShippingAddress): string | null {
  if (hasValidCoordinates(addr.lat, addr.lng)) {
    return `https://www.google.com/maps?q=${addr.lat},${addr.lng}`;
  }
  if (addr.mapUrl && /^https?:\/\//i.test(addr.mapUrl)) {
    const lower = addr.mapUrl.toLowerCase();
    if (lower.includes('30.0444,31.2357')) return null;
    if (extractCoordsFromUrl(addr.mapUrl)) return addr.mapUrl;
  }
  return null;
}

/** Splits combined "Floor 3, Apt 12" text without losing either number */
export function parseFloorAndApt(rawFloor: string, rawApt: string): { floor: string; apartment: string } {
  let floor = cleanStr(rawFloor);
  let apartment = cleanStr(rawApt);
  if (!apartment && floor) {
    const mApt = floor.match(/(?:apt|apartment|شقة|شقه)\s*[:#-]?\s*([A-Za-z0-9\u0600-\u06FF/-]+)/i);
    if (mApt) {
      apartment = cleanStr(mApt[1]);
      floor = floor
        .replace(mApt[0], '')
        .replace(/[,·\-]+/g, ' ')
        .replace(/(?:floor|fl|دور)\s*[:#-]?\s*/i, '')
        .trim();
    }
  }
  return { floor, apartment };
}

/** Maps Shopify shipping_address payload without mutating original Shopify fields */
export function mapShopifyAddressToOms(sh: Record<string, unknown>): ShippingAddress {
  const addr1 = cleanStr(sh.address1);
  const addr2 = cleanStr(sh.address2);
  const combined = [addr1, addr2].filter(Boolean).join('\n');
  const bldgMatch = combined.match(/(?:bldg|building|عمارة|عماره|رقم)\s*[:#-]?\s*([^,\n]+)/i)?.[1] || '';
  const flMatch = combined.match(/(?:floor|fl|دور)\s*[:#-]?\s*([^,\n]+)/i)?.[1] || '';
  const aptMatch = combined.match(/(?:apt|apartment|شقة|شقه)\s*[:#-]?\s*([^,(\n]+)/i)?.[1] || '';
  const { floor, apartment } = parseFloorAndApt(flMatch, aptMatch);
  const lat = sh.latitude !== undefined ? Number(sh.latitude) : undefined;
  const lng = sh.longitude !== undefined ? Number(sh.longitude) : undefined;
  const validCoords = hasValidCoordinates(lat, lng);

  return {
    country: firstNonEmpty(sh.country, 'Egypt'),
    governorate: firstNonEmpty(sh.province, sh.province_code, sh.city),
    city: cleanStr(sh.city),
    area: firstNonEmpty(addr2, sh.city),
    street: addr1 || addr2,
    building: cleanStr(bldgMatch),
    floor,
    apartment,
    landmark: addr2 && !flMatch && !aptMatch && !bldgMatch ? addr2 : '',
    postalCode: cleanStr(sh.zip),
    ...(validCoords ? { lat, lng, mapUrl: `https://www.google.com/maps?q=${lat},${lng}` } : {}),
    ...(combined ? { fullAddress: combined, rawAddress: combined } : {}),
  };
}

/**
 * Returns the complete delivery address text for display/printing without duplicating or losing any details.
 * Prefers verbatim single-field fullAddress/rawAddress when present.
 */
export function getDisplayFullAddress(addr: ShippingAddress): string {
  const verbatim = firstNonEmpty(addr.fullAddress, addr.rawAddress);
  if (verbatim) return verbatim;
  return [
    addr.city && addr.city !== addr.area ? addr.city : '',
    addr.area,
    addr.street,
    addr.building ? `Bldg ${addr.building}` : '',
    addr.floor ? `Floor ${addr.floor}` : '',
    addr.apartment ? `Apt ${addr.apartment}` : '',
    addr.landmark ? `Landmark: ${addr.landmark}` : '',
    addr.postalCode ? `Postal Code: ${addr.postalCode}` : '',
  ].filter(Boolean).join(', ');
}

/** True when the order has structured legacy fields (area/building/floor/apartment/landmark) instead of only a single free-text address */
export function hasLegacyStructuredAddress(addr: ShippingAddress): boolean {
  return Boolean(
    cleanStr(addr.area) ||
    cleanStr(addr.building) ||
    cleanStr(addr.floor) ||
    cleanStr(addr.apartment) ||
    cleanStr(addr.landmark)
  );
}

/**
 * Normalizes ANY order record (simplified storefront, legacy split storefront, Firestore order, or Shopify order)
 * into a complete ShippingAddress without losing or discarding any entered field.
 */
export function normalizeShippingAddress(rawOrder: Record<string, unknown>): ShippingAddress {
  const existingSa = (
    rawOrder.shippingAddress && typeof rawOrder.shippingAddress === 'object'
      ? rawOrder.shippingAddress
      : {}
  ) as Record<string, unknown>;

  const shopifySh = (
    rawOrder.shipping_address && typeof rawOrder.shipping_address === 'object'
      ? rawOrder.shipping_address
      : null
  ) as Record<string, unknown> | null;

  if (shopifySh && !cleanStr(existingSa.fullAddress) && !cleanStr(existingSa.street) && !cleanStr(rawOrder.street)) {
    return mapShopifyAddressToOms(shopifySh);
  }

  const rawText = firstNonEmpty(existingSa.fullAddress, existingSa.rawAddress, rawOrder.fullAddress, rawOrder.address);
  const explicitStructured = Boolean(
    firstNonEmpty(
      existingSa.area, rawOrder.area,
      existingSa.building, rawOrder.building,
      existingSa.floor, rawOrder.floor,
      existingSa.apartment, rawOrder.apartment,
      existingSa.landmark, rawOrder.landmark,
    )
  );

  let floor = '';
  let apartment = '';
  let building = '';
  let area = '';
  let landmark: string | undefined;
  let city: string | undefined;

  if (explicitStructured) {
    const rawFloor = firstNonEmpty(existingSa.floor, rawOrder.floor);
    const rawApt = firstNonEmpty(existingSa.apartment, rawOrder.apartment);
    const parsed = parseFloorAndApt(rawFloor, rawApt);
    floor = parsed.floor;
    apartment = parsed.apartment;
    building = firstNonEmpty(existingSa.building, rawOrder.building);
    area = firstNonEmpty(existingSa.area, rawOrder.area);
    landmark = firstNonEmpty(existingSa.landmark, rawOrder.landmark) || undefined;
    city = firstNonEmpty(existingSa.city, rawOrder.city, shopifySh?.city) || undefined;
  } else {
    city = firstNonEmpty(existingSa.city, rawOrder.city, shopifySh?.city) || undefined;
  }

  const rawLat = existingSa.lat ?? rawOrder.lat;
  const rawLng = existingSa.lng ?? rawOrder.lng;
  const numLat = rawLat !== undefined && rawLat !== null && rawLat !== '' ? Number(rawLat) : undefined;
  const numLng = rawLng !== undefined && rawLng !== null && rawLng !== '' ? Number(rawLng) : undefined;
  const urlCandidate = firstNonEmpty(existingSa.mapUrl, rawOrder.mapUrl);
  const urlCoords = extractCoordsFromUrl(urlCandidate);

  const finalLat = hasValidCoordinates(numLat, numLng) ? numLat : urlCoords?.lat;
  const finalLng = hasValidCoordinates(numLat, numLng) ? numLng : urlCoords?.lng;
  const hasReal = hasValidCoordinates(finalLat, finalLng);

  return {
    country: firstNonEmpty(existingSa.country, rawOrder.country, 'Egypt'),
    governorate: firstNonEmpty(existingSa.governorate, rawOrder.governorate, shopifySh?.province),
    governorateAr: firstNonEmpty(existingSa.governorateAr, rawOrder.governorateAr) || undefined,
    city,
    area,
    street: firstNonEmpty(existingSa.street, rawOrder.street, shopifySh?.address1, rawText),
    building,
    floor,
    apartment,
    landmark,
    postalCode: firstNonEmpty(existingSa.postalCode, rawOrder.postalCode, rawOrder.zip, shopifySh?.zip) || undefined,
    ...(hasReal ? { lat: finalLat, lng: finalLng, mapUrl: `https://www.google.com/maps?q=${finalLat},${finalLng}` } : {}),
    ...(rawText ? { fullAddress: rawText, rawAddress: rawText } : {}),
  };
}

/** Checks strictly which required delivery fields are genuinely missing */
export function getMissingAddressFields(addr: ShippingAddress, isAr: boolean): string[] {
  const missing: string[] = [];
  if (!cleanStr(addr.governorate)) missing.push(isAr ? 'المحافظة' : 'Governorate');
  if (!cleanStr(addr.fullAddress) && !cleanStr(addr.rawAddress) && !cleanStr(addr.street)) {
    missing.push(isAr ? 'العنوان الكامل' : 'Full Delivery Address');
  }
  return missing;
}

/** True when governorate and full delivery address are filled */
export function hasRequiredAddressFields(addr: ShippingAddress): boolean {
  return Boolean(
    cleanStr(addr.governorate) &&
    (cleanStr(addr.fullAddress) || cleanStr(addr.rawAddress) || cleanStr(addr.street))
  );
}

export function normalizeOrderRecord(raw: Order): Order {
  const rec = raw as unknown as Record<string, unknown>;
  const normalizedAddr = normalizeShippingAddress(rec);
  return {
    ...raw,
    shippingAddress: normalizedAddr,
    // Keep explicit verified flag true; otherwise only consider false when required fields are actually missing
    addressVerified: Boolean(raw.addressVerified) || (hasRequiredAddressFields(normalizedAddr) && raw.stage !== '02_NEEDS_ADDRESS_CONFIRMATION' && raw.stage !== '01_NEW_ORDER'),
  };
}
