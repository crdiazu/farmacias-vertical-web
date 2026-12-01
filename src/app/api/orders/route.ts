import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRegionByCode } from '@/lib/chile/regions';
import { formatRut, validateRut } from '@/lib/chile/rut';
import { prisma } from '@/lib/db/prisma';
import {
  calculateShippingClp,
  generateOrderNumber,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';
import { calculateShippingQuotes } from '@/lib/shipping/quote-engine';

const orderItemSchema = z.object({
  variantId: z.string().min(1),
  productId: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().optional(),
  name: z.string().min(1),
  variantLabel: z.string().min(1),
  brandName: z.string().nullable(),
  unitPriceClp: z.number().int().nonnegative(),
  quantity: z.number().int().min(1).max(50),
  imageUrl: z.string().min(1),
  saleCondition: z.enum([
    'NON_PHARMA',
    'OTC_DIRECT',
    'RX_SIMPLE',
    'RX_RETAINED',
    'RX_CHECK_BLOCKED',
  ]),
});

const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(3, 'Ingresa tu nombre y apellido.'),
    customerRut: z
      .string()
      .trim()
      .refine((val) => validateRut(val), 'Ingresa un RUT chileno válido.'),
    customerPhone: z
      .string()
      .trim()
      .min(8, 'Ingresa un teléfono o WhatsApp de contacto válido.'),
    customerEmail: z.string().trim().email('Ingresa un correo electrónico válido.'),
    deliveryMethod: z.enum(['STORE_PICKUP', 'LOCAL_DELIVERY', 'NATIONAL_COURIER']),
    shippingQuoteId: z.string().trim().optional(),
    shippingServiceLabel: z.string().trim().max(140).optional(),
    courierPartner: z.enum(['STARKEN', 'BLUE_EXPRESS']).optional(),
    courierDestinationType: z.enum(['DOMICILIO', 'SUCURSAL']).optional(),
    regionCode: z.string().trim().optional(),
    comunaName: z.string().trim().optional(),
    streetAddress: z.string().trim().optional(),
    addressNotes: z.string().trim().max(240).optional(),
    paymentMethod: z.enum([
      'WEBPAY_PLUS',
      'FLOW',
      'BANK_TRANSFER',
      'PAYMENT_LINK',
      'PAY_AT_COUNTER',
    ]),
    orderNotes: z.string().trim().max(400).optional(),
    items: z.array(orderItemSchema).min(1, 'Tu carro de compras está vacío.'),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMethod !== 'STORE_PICKUP') {
      if (!data.regionCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['regionCode'],
          message: 'Selecciona una región de entrega.',
        });
      }
      if (!data.comunaName || data.comunaName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['comunaName'],
          message: 'Indica la comuna de despacho.',
        });
      }
      if (!data.streetAddress || data.streetAddress.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['streetAddress'],
          message: 'Ingresa la dirección o sucursal de destino.',
        });
      }
    }
  });

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue?.message ?? 'Revisa los campos obligatorios del formulario.',
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const formattedRut = formatRut(data.customerRut);
    const subtotalClp = data.items.reduce(
      (acc, item) => acc + item.unitPriceClp * item.quantity,
      0,
    );
    const totalUnits = data.items.reduce((acc, item) => acc + item.quantity, 0);

    let shippingClp = 0;
    let resolvedServiceLabel = data.shippingServiceLabel;
    const effectiveRegionCode = data.regionCode;

    if (data.deliveryMethod !== 'STORE_PICKUP' && effectiveRegionCode && data.comunaName) {
      const quoteResult = await calculateShippingQuotes({
        regionCode: effectiveRegionCode,
        comunaName: data.comunaName,
        streetAddress: data.streetAddress,
        subtotalClp,
        totalUnits,
      });
      const matched = data.shippingQuoteId
        ? quoteResult.quotes.find((q) => q.id === data.shippingQuoteId)
        : quoteResult.quotes[0];

      if (matched) {
        shippingClp = matched.priceClp;
        resolvedServiceLabel = `${matched.serviceTitle} (${matched.etaLabel})`;
      } else {
        shippingClp = calculateShippingClp(
          data.deliveryMethod,
          subtotalClp,
          effectiveRegionCode,
        );
      }
    }

    const totalClp = subtotalClp + shippingClp;
    const orderNumber = generateOrderNumber();
    const createdAt = new Date().toISOString();
    const regionObj = effectiveRegionCode ? getRegionByCode(effectiveRegionCode) : undefined;

    let persistedInDb = false;

    if (process.env.DATABASE_URL) {
      try {
        await prisma.order.create({
          data: {
            orderNumber,
            customerEmail: data.customerEmail,
            customerRutEnc: formattedRut,
            shippingMethod: data.deliveryMethod,
            subtotalClp,
            shippingClp,
            totalClp,
            requiresRx: data.items.some(
              (i) => i.saleCondition === 'RX_SIMPLE' || i.saleCondition === 'RX_RETAINED',
            ),
            notes: [
              `Cliente: ${data.customerName}`,
              `Tel: ${data.customerPhone}`,
              `Pago: ${data.paymentMethod}`,
              resolvedServiceLabel ? `Servicio: ${resolvedServiceLabel}` : null,
              data.comunaName ? `Comuna: ${data.comunaName}` : null,
              data.streetAddress ? `Dirección: ${data.streetAddress}` : null,
              data.orderNotes ? `Nota: ${data.orderNotes}` : null,
            ]
              .filter(Boolean)
              .join(' | '),
          },
        });
        persistedInDb = true;
      } catch {
        persistedInDb = false;
      }
    }

    const record: SavedOrderRecord = {
      ...data,
      customerRut: formattedRut,
      shippingServiceLabel: resolvedServiceLabel,
      quotedShippingClp: shippingClp,
      regionCode: effectiveRegionCode,
      regionName: regionObj?.name ?? null,
      orderNumber,
      createdAt,
      subtotalClp,
      shippingClp,
      totalClp,
      persistedInDb,
    };

    if (process.env.ORDERS_WEBHOOK_URL) {
      try {
        await fetch(process.env.ORDERS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
      } catch {
        // Webhook opcional
      }
    }

    return NextResponse.json({ ok: true, order: record });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No fue posible procesar el pedido. Intenta nuevamente.' },
      { status: 500 },
    );
  }
}
