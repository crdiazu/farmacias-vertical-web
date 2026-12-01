import { formatClp } from '@/lib/chile/format';
import { getRegionByCode } from '@/lib/chile/regions';
import type { SaleConditionCode } from '@/lib/regulatory/isp';

export type DeliveryMethodCode = 'STORE_PICKUP' | 'LOCAL_DELIVERY' | 'NATIONAL_COURIER';
export type CourierPartnerCode = 'STARKEN' | 'BLUE_EXPRESS';
export type PaymentMethodCode =
  | 'WEBPAY_PLUS'
  | 'FLOW'
  | 'BANK_TRANSFER'
  | 'PAYMENT_LINK'
  | 'PAY_AT_COUNTER';

export const FREE_RM_SHIPPING_THRESHOLD_CLP = 30000;
export const FREE_REGIONAL_CENTRO_THRESHOLD_CLP = 55000;

export interface OrderLineItem {
  variantId: string;
  productId: string;
  slug: string;
  sku?: string;
  name: string;
  variantLabel: string;
  brandName: string | null;
  unitPriceClp: number;
  quantity: number;
  imageUrl: string;
  saleCondition: SaleConditionCode;
}

export interface CreateOrderInput {
  customerName: string;
  customerRut: string;
  customerPhone: string;
  customerEmail: string;
  deliveryMethod: DeliveryMethodCode;
  courierPartner?: CourierPartnerCode;
  courierDestinationType?: 'DOMICILIO' | 'SUCURSAL';
  shippingServiceLabel?: string;
  quotedShippingClp?: number;
  regionCode?: string;
  comunaName?: string;
  streetAddress?: string;
  addressNotes?: string;
  paymentMethod: PaymentMethodCode;
  orderNotes?: string;
  items: OrderLineItem[];
}

export interface SavedOrderRecord extends CreateOrderInput {
  orderNumber: string;
  createdAt: string;
  regionName: string | null;
  subtotalClp: number;
  shippingClp: number;
  totalClp: number;
  persistedInDb: boolean;
  paymentStatus?: 'PENDING' | 'AUTHORIZED' | 'REJECTED' | 'CANCELLED';
  authorizationCode?: string;
  cardLast4?: string;
  paymentTypeLabel?: string;
}

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethodCode, string> = {
  STORE_PICKUP: 'Retiro gratis en Mesón (Río Claro 1450 Local 5, Peñalolén)',
  LOCAL_DELIVERY: 'Despacho Región Metropolitana',
  NATIONAL_COURIER: 'Envío Última Milla (Starken / Blue Express)',
};

export const COURIER_LABELS: Record<CourierPartnerCode, string> = {
  STARKEN: 'Starken',
  BLUE_EXPRESS: 'Blue Express',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodCode, string> = {
  WEBPAY_PLUS: 'Webpay Plus (Débito, Crédito y Prepago)',
  FLOW: 'Flow.cl (Tarjetas, Mach y Transferencia)',
  BANK_TRANSFER: 'Transferencia bancaria electrónica',
  PAYMENT_LINK: 'Link de pago asistido por WhatsApp',
  PAY_AT_COUNTER: 'Pago directo al retirar en mesón',
};

export function calculateShippingClp(
  deliveryMethod: DeliveryMethodCode,
  subtotalClp: number,
  regionCode?: string,
): number {
  if (deliveryMethod === 'STORE_PICKUP') {
    return 0;
  }

  if (deliveryMethod === 'LOCAL_DELIVERY') {
    return subtotalClp >= FREE_RM_SHIPPING_THRESHOLD_CLP ? 0 : 3490;
  }

  const region = regionCode ? getRegionByCode(regionCode) : undefined;
  const zone = region?.zone ?? 'CENTRO';

  if ((zone === 'RM' || zone === 'CENTRO') && subtotalClp >= FREE_REGIONAL_CENTRO_THRESHOLD_CLP) {
    return 0;
  }

  switch (zone) {
    case 'RM':
      return 3990;
    case 'CENTRO':
      return 4990;
    case 'NORTE_SUR':
      return 6490;
    case 'EXTREMA':
      return 8490;
    default:
      return 4990;
  }
}

export function generateOrderNumber(now = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `FV-${yyyy}${mm}${dd}-${suffix}`;
}

export function sanitizeWhatsAppPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits || digits === '56900000000') {
    return '56949438288';
  }
  return digits;
}

export function buildWhatsAppOrderMessage(
  order: SavedOrderRecord,
  siteOrigin = 'https://farmacias-vertical-web.vercel.app',
): string {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const primaryLink = order.items[0]?.slug
    ? `${cleanOrigin}/p/${order.items[0].slug}`
    : cleanOrigin;

  const lines: string[] = [
    primaryLink,
    '',
    `*NUEVO PEDIDO WEB — FARMACIAS VERTICAL*`,
    `Folio: *${order.orderNumber}*`,
    `Fecha: ${new Date(order.createdAt).toLocaleString('es-CL')}`,
    '',
    `*Datos del Cliente*`,
    `- Nombre: ${order.customerName}`,
    `- RUT: ${order.customerRut}`,
    `- Teléfono: ${order.customerPhone}`,
    `- Email: ${order.customerEmail}`,
    '',
    `*Entrega / Despacho*`,
    `- Modalidad: ${order.shippingServiceLabel || DELIVERY_METHOD_LABELS[order.deliveryMethod]}`,
  ];

  if (order.deliveryMethod === 'NATIONAL_COURIER' && order.courierPartner) {
    lines.push(
      `- Operador última milla: ${COURIER_LABELS[order.courierPartner]} (${
        order.courierDestinationType === 'SUCURSAL' ? 'Retiro en agencia/sucursal' : 'Entrega en domicilio'
      })`,
    );
  }

  if (order.deliveryMethod !== 'STORE_PICKUP') {
    if (order.regionName || order.comunaName) {
      lines.push(`- Ubicación: ${[order.comunaName, order.regionName].filter(Boolean).join(', ')}`);
    }
    if (order.streetAddress) {
      lines.push(`- Dirección: ${order.streetAddress}`);
    }
    if (order.addressNotes) {
      lines.push(`- Referencia: ${order.addressNotes}`);
    }
  }

  lines.push('', `*Detalle de Productos*`);
  for (const item of order.items) {
    const lineTotal = formatClp(item.unitPriceClp * item.quantity);
    lines.push(
      `- ${item.quantity}x ${item.name} (${item.variantLabel}) — ${lineTotal}`,
    );
  }

  lines.push(
    '',
    `*Resumen de Pago*`,
    `- Subtotal productos: ${formatClp(order.subtotalClp)}`,
    `- Despacho: ${order.shippingClp === 0 ? 'GRATIS ($0)' : formatClp(order.shippingClp)}`,
    `- *TOTAL A PAGAR: ${formatClp(order.totalClp)}*`,
    `- Medio de pago elegido: ${PAYMENT_METHOD_LABELS[order.paymentMethod]}`,
  );

  if (order.paymentStatus === 'AUTHORIZED') {
    lines.push(
      `- Estado pago online: *PAGADO APROBADO* (Cód. Aut: ${order.authorizationCode ?? 'OK'}${
        order.cardLast4 ? `, Tarjeta **** ${order.cardLast4}` : ''
      })`,
    );
  }

  if (order.orderNotes) {
    lines.push('', `*Nota del cliente:* ${order.orderNotes}`);
  }

  lines.push('', `Quedo atento(a) para confirmar mi pedido. Muchas gracias.`);

  return lines.join('\n');
}

export function buildWhatsAppQuickCartMessage(
  items: Array<{
    slug?: string;
    name: string;
    variantLabel: string;
    priceClp: number;
    quantity: number;
  }>,
  subtotalClp: number,
  siteOrigin = 'https://farmacias-vertical-web.vercel.app',
): string {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const primaryLink = items[0]?.slug ? `${cleanOrigin}/p/${items[0].slug}` : cleanOrigin;

  const lines: string[] = [
    primaryLink,
    '',
    `Hola *Farmacias Vertical*, quiero realizar este pedido desde la tienda online:`,
    '',
  ];

  for (const item of items) {
    lines.push(
      `- ${item.quantity}x ${item.name} (${item.variantLabel}) — ${formatClp(
        item.priceClp * item.quantity,
      )}`,
    );
  }

  lines.push(
    '',
    `*Subtotal productos: ${formatClp(subtotalClp)}*`,
    `Por favor indíquenme disponibilidad y datos para finalizar con retiro en mesón o envío (RM / Starken / Blue Express).`,
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const phone = sanitizeWhatsAppPhone(whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
