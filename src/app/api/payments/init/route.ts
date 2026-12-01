import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { createFlowPayment, isFlowConfigured } from '@/lib/payments/flow';
import { createWebpayTransaction } from '@/lib/payments/webpay';

const initPaymentSchema = z.object({
  provider: z.enum(['WEBPAY_PLUS', 'FLOW']),
  orderNumber: z.string().trim().min(4).max(40),
  amountClp: z.number().int().min(50),
  customerEmail: z.string().trim().email(),
});

function resolveOrigin(request: Request): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = initPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Datos inválidos para iniciar el pago electrónico.' },
        { status: 400 },
      );
    }

    const { provider, orderNumber, amountClp, customerEmail } = parsed.data;
    const origin = resolveOrigin(request);

    if (provider === 'WEBPAY_PLUS') {
      const returnUrl = `${origin}/api/payments/webpay/return?order=${encodeURIComponent(
        orderNumber,
      )}`;
      const tx = await createWebpayTransaction({
        buyOrder: orderNumber,
        sessionId: `fv-${orderNumber}-${Date.now()}`,
        amountClp,
        returnUrl,
      });

      if (process.env.DATABASE_URL) {
        try {
          const order = await prisma.order.findUnique({ where: { orderNumber } });
          if (order) {
            await prisma.paymentTransaction.create({
              data: {
                orderId: order.id,
                provider: 'WEBPAY_PLUS',
                status: 'INITIATED',
                amountClp,
                externalToken: tx.token,
              },
            });
          }
        } catch {
          // Continuar sin bloquear si la tabla aún no está migrada
        }
      }

      return NextResponse.json({
        ok: true,
        provider: 'WEBPAY_PLUS',
        method: 'POST',
        redirectUrl: tx.url,
        token: tx.token,
      });
    }

    // Provider === 'FLOW'
    if (!isFlowConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Flow.cl requiere configurar FLOW_API_KEY y FLOW_SECRET_KEY en Vercel. Usa Webpay Plus (activo en modo integración).',
        },
        { status: 400 },
      );
    }

    const flowRes = await createFlowPayment({
      commerceOrder: orderNumber,
      subject: `Pedido Farmacias Vertical ${orderNumber}`,
      amountClp,
      email: customerEmail,
      urlConfirmation: `${origin}/api/payments/flow/webhook`,
      urlReturn: `${origin}/api/payments/flow/return`,
    });

    if (process.env.DATABASE_URL) {
      try {
        const order = await prisma.order.findUnique({ where: { orderNumber } });
        if (order) {
          await prisma.paymentTransaction.create({
            data: {
              orderId: order.id,
              provider: 'FLOW',
              status: 'INITIATED',
              amountClp,
              externalToken: flowRes.token,
              authorizationRef: String(flowRes.flowOrder),
            },
          });
        }
      } catch {
        // Continuar sin bloquear
      }
    }

    return NextResponse.json({
      ok: true,
      provider: 'FLOW',
      method: 'GET',
      redirectUrl: `${flowRes.url}?token=${encodeURIComponent(flowRes.token)}`,
      token: flowRes.token,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No fue posible conectar con la pasarela de pago.';
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
