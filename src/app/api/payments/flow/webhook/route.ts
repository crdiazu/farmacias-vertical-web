import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getFlowPaymentStatus } from '@/lib/payments/flow';

export async function POST(request: Request) {
  try {
    const text = await request.text();
    const params = new URLSearchParams(text);
    const token = params.get('token');

    if (!token) {
      return NextResponse.json({ ok: false, error: 'Missing token' }, { status: 400 });
    }

    const statusRes = await getFlowPaymentStatus(token);
    const isPaid = statusRes.status === 2;

    if (process.env.DATABASE_URL) {
      try {
        await prisma.paymentTransaction.updateMany({
          where: { externalToken: token },
          data: {
            status: isPaid ? 'AUTHORIZED' : 'FAILED',
            authorizationRef: String(statusRes.flowOrder),
          },
        });
        if (isPaid) {
          await prisma.order.updateMany({
            where: { orderNumber: statusRes.commerceOrder },
            data: { status: 'PAID' },
          });
        }
      } catch {
        // Ignorar si DB aún no está conectada
      }
    }

    return NextResponse.json({ ok: true, flowOrder: statusRes.flowOrder, status: statusRes.status });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
