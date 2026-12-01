import { NextResponse } from 'next/server';
import { getFlowPaymentStatus } from '@/lib/payments/flow';

function resolveOrigin(request: Request): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const origin = resolveOrigin(request);
  try {
    const text = await request.text();
    const params = new URLSearchParams(text);
    const token = params.get('token') || new URL(request.url).searchParams.get('token');

    if (!token) {
      return NextResponse.redirect(`${origin}/checkout/resultado?status=error&provider=FLOW`, {
        status: 303,
      });
    }

    const statusRes = await getFlowPaymentStatus(token);
    const dest = new URL('/checkout/resultado', origin);
    dest.searchParams.set('provider', 'FLOW');
    dest.searchParams.set('order', statusRes.commerceOrder);
    dest.searchParams.set('amount', String(statusRes.amount));
    dest.searchParams.set('authCode', String(statusRes.flowOrder));
    if (statusRes.paymentData?.media) {
      dest.searchParams.set('payType', statusRes.paymentData.media);
    }

    if (statusRes.status === 2) {
      dest.searchParams.set('status', 'authorized');
    } else if (statusRes.status === 4) {
      dest.searchParams.set('status', 'cancelled');
    } else {
      dest.searchParams.set('status', 'rejected');
    }

    return NextResponse.redirect(dest.toString(), { status: 303 });
  } catch {
    return NextResponse.redirect(`${origin}/checkout/resultado?status=error&provider=FLOW`, {
      status: 303,
    });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
