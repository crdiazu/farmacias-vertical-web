import { describe, expect, it } from 'vitest';
import { buildWhatsAppOrderMessage, type SavedOrderRecord } from '@/lib/orders/whatsapp-order';
import { signFlowParams } from '@/lib/payments/flow';
import {
  formatWebpayPaymentType,
  resolveWebpayCredentials,
  sanitizeWebpayBuyOrder,
  WEBPAY_INTEGRATION_COMMERCE_CODE,
} from '@/lib/payments/webpay';

describe('Pasarelas de Pago Chile (Transbank Webpay Plus & Flow.cl)', () => {
  it('resuelve credenciales oficiales de integración Transbank por defecto y sanitiza buy_order', () => {
    const creds = resolveWebpayCredentials();
    expect(creds.env).toBe('integration');
    expect(creds.commerceCode).toBe(WEBPAY_INTEGRATION_COMMERCE_CODE);
    expect(creds.host).toBe('https://webpay3gint.transbank.cl');

    const longOrder = 'FV-20261201-9876-EXTRA-LONG-ORDER-ID';
    expect(sanitizeWebpayBuyOrder(longOrder).length).toBeLessThanOrEqual(26);
    expect(formatWebpayPaymentType('VD')).toBe('Redcompra Débito');
    expect(formatWebpayPaymentType('SI')).toBe('3 Cuotas Sin Interés');
  });

  it('firma parámetros alfabéticamente con HMAC-SHA256 para Flow.cl', () => {
    const sig1 = signFlowParams({ amount: '15990', apiKey: 'TESTKEY', currency: 'CLP' }, 'SECRET123');
    const sig2 = signFlowParams({ currency: 'CLP', amount: '15990', apiKey: 'TESTKEY' }, 'SECRET123');
    expect(sig1).toBe(sig2);
    expect(sig1).toMatch(/^[a-f0-9]{64}$/);
  });

  it('incluye código de autorización y últimos 4 dígitos en WhatsApp cuando el pago está aprobado', () => {
    const paidOrder: SavedOrderRecord = {
      orderNumber: 'FV-20261201-7741',
      createdAt: '2026-12-01T02:20:00.000Z',
      customerName: 'Giordan Miranda',
      customerRut: '12.345.678-5',
      customerPhone: '+56 9 9123 4567',
      customerEmail: 'cliente@farmaciasvertical.cl',
      deliveryMethod: 'STORE_PICKUP',
      paymentMethod: 'WEBPAY_PLUS',
      paymentStatus: 'AUTHORIZED',
      authorizationCode: '1213',
      cardLast4: '6623',
      subtotalClp: 31490,
      shippingClp: 0,
      totalClp: 31490,
      regionName: null,
      persistedInDb: false,
      items: [
        {
          variantId: 'var-fv-007',
          productId: 'prod-fv-007',
          slug: 'eucerin-antiedad-hyaluron-filler-dia-x-50-ml',
          name: 'Eucerin Hyaluron-Filler Crema Facial Antiedad Día FPS 15 x 50 mL',
          variantLabel: 'Pote 50 mL',
          brandName: 'Eucerin',
          unitPriceClp: 31490,
          quantity: 1,
          imageUrl: '/products/fv-007.jpg',
          saleCondition: 'NON_PHARMA',
        },
      ],
    };

    const text = buildWhatsAppOrderMessage(paidOrder);
    expect(text).toContain('PAGADO APROBADO');
    expect(text).toContain('1213');
    expect(text).toContain('6623');
  });
});
