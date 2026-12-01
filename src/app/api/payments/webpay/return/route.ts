import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { commitWebpayTransaction, formatWebpayPaymentType } from '@/lib/payments/webpay';

function resolveOrigin(request: Request): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

async function handleWebpayReturn(request: Request, params: URLSearchParams) {
  const origin = resolveOrigin(request);
  const urlParams = new URL(request.url).searchParams;

  const tokenWs = params.get('token_ws') || urlParams.get('token_ws');
  const tbkToken = params.get('TBK_TOKEN') || urlParams.get('TBK_TOKEN');
  const fallbackOrder =
    params.get('TBK_ORDEN_COMPRA') ||
    urlParams.get('TBK_ORDEN_COMPRA') ||
    urlParams.get('order') ||
    '';

  // Caso 1: Usuario anuló voluntariamente en el formulario Webpay
  if (tbkToken && !tokenWs) {
    const dest = new URL('/checkout/resultado', origin);
    dest.searchParams.set('status', 'cancelled');
    dest.searchParams.set('provider', 'WEBPAY_PLUS');
    if (fallbackOrder) dest.searchParams.set('order', fallbackOrder);
    return NextResponse.redirect(dest.toString(), { status: 303 });
  }

  // Caso 2: Timeout o retorno sin token
  if (!tokenWs) {
    const dest = new URL('/checkout/resultado', origin);
    dest.searchParams.set('status', 'timeout');
    dest.searchParams.set('provider', 'WEBPAY_PLUS');
    if (fallbackOrder) dest.searchParams.set('order', fallbackOrder);
    return NextResponse.redirect(dest.toString(), { status: 303 });
  }

  // Caso 3: Confirmación criptográfica servidor a servidor (PUT commit)
  try {
    const commit = await commitWebpayTransaction(tokenWs);
    const isAuthorized = commit.response_code === 0 && commit.status === 'AUTHORIZED';
    const orderNumber = commit.buy_order || fallbackOrder;

    if (process.env.DATABASE_URL) {
      try {
        await prisma.paymentTransaction.updateMany({
          where: { externalToken: tokenWs },
          data: {
            status: isAuthorized ? 'AUTHORIZED' : 'FAILED',
            authorizationRef: commit.authorization_code ?? null,
          },
        });
        if (isAuthorized && orderNumber) {
          await prisma.order.updateMany({
            where: { orderNumber },
            data: { status: 'PAID' },
          });
        }
      } catch {
        // Ignorar si DB aún no está conectada
      }
    }

    const dest = new URL('/checkout/resultado', origin);
    dest.searchParams.set('status', isAuthorized ? 'authorized' : 'rejected');
    dest.searchParams.set('provider', 'WEBPAY_PLUS');
    dest.searchParams.set('order', orderNumber);
    dest.searchParams.set('amount', String(commit.amount));
    if (commit.authorization_code) {
      dest.searchParams.set('authCode', commit.authorization_code);
    }
    if (commit.card_detail?.card_number) {
      dest.searchParams.set('cardLast4', commit.card_detail.card_number);
    }
    if (commit.payment_type_code) {
      dest.searchParams.set('payType', formatWebpayPaymentType(commit.payment_type_code));
    }
    if (typeof commit.installments_number === 'number' && commit.installments_number > 0) {
      dest.searchParams.set('installments', String(commit.installments_number));
    }

    return NextResponse.redirect(dest.toString(), { status: 303 });
  } catch {
    const dest = new URL('/checkout/resultado', origin);
    dest.searchParams.set('status', 'error');
    dest.searchParams.set('provider', 'WEBPAY_PLUS');
    if (fallbackOrder) dest.searchParams.set('order', fallbackOrder);
    return NextResponse.redirect(dest.toString(), { status: 303 });
  }
}

export async function GET(request: Request) {
  return handleWebpayReturn(request, new URL(request.url).searchParams);
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type') || '';
  let bodyParams = new URLSearchParams();
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const text = await request.text();
    bodyParams = new URLSearchParams(text);
  } else {
    try {
      const formData = await request.formData();
      formData.forEach((value, key) => {
        if (typeof value === 'string') bodyParams.set(key, value);
      });
    } catch {
      // Fallback a query params
    }
  }
  return handleWebpayReturn(request, bodyParams);
}
