'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { ORDERS_STORAGE_KEY } from '@/components/checkout/CheckoutView';
import { Button, buttonVariants } from '@/components/ui/button';
import { formatClp } from '@/lib/chile/format';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  DELIVERY_METHOD_LABELS,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';

interface PaymentResultViewProps {
  status: string;
  provider: string;
  orderNumber: string;
  amountClp: number;
  authCode?: string;
  cardLast4?: string;
  payType?: string;
  installments?: string;
  whatsappNumber: string;
}

export function PaymentResultView({
  status,
  provider,
  orderNumber,
  amountClp,
  authCode,
  cardLast4,
  payType,
  installments,
  whatsappNumber,
}: PaymentResultViewProps) {
  const { clearCart } = useCart();
  const [matchedOrder, setMatchedOrder] = React.useState<SavedOrderRecord | null>(null);
  const isAuthorized = status === 'authorized';
  const providerLabel = provider === 'FLOW' ? 'Flow.cl' : 'Transbank Webpay Plus';

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const list = raw ? (JSON.parse(raw) as SavedOrderRecord[]) : [];
      if (!Array.isArray(list)) return;

      const idx = list.findIndex((o) => o.orderNumber === orderNumber);
      if (idx !== -1) {
        const updatedOrder: SavedOrderRecord = {
          ...list[idx]!,
          paymentStatus: isAuthorized
            ? 'AUTHORIZED'
            : status === 'cancelled'
              ? 'CANCELLED'
              : 'REJECTED',
          authorizationCode: authCode || list[idx]!.authorizationCode,
          cardLast4: cardLast4 || list[idx]!.cardLast4,
          paymentTypeLabel: payType || list[idx]!.paymentTypeLabel,
        };
        list[idx] = updatedOrder;
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list));
        setMatchedOrder(updatedOrder);
      }
    } catch {
      // Ignore storage errors
    }

    if (isAuthorized) {
      clearCart();
    }
  }, [authCode, cardLast4, clearCart, isAuthorized, orderNumber, payType, status]);

  if (!isAuthorized) {
    const title =
      status === 'cancelled'
        ? 'Pago anulado voluntariamente'
        : status === 'timeout'
          ? 'Sesión de pago expirada'
          : 'La transacción no pudo ser autorizada';

    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="border-border bg-surface rounded-[var(--radius-card)] border p-8 shadow-[var(--shadow-card)]">
          <div className="flex items-start gap-3">
            <div className="bg-promo/10 text-promo flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-ink text-2xl font-extrabold">{title}</h1>
              <p className="text-ink-muted mt-1.5 text-sm leading-relaxed">
                No se ha realizado ningún cargo a tu tarjeta en {providerLabel}. Tu carro de compras
                sigue intacto para que puedas reintentar con otro medio de pago o finalizar por
                transferencia / WhatsApp.
              </p>
              {orderNumber ? (
                <p className="text-ink-muted mt-2 font-mono text-xs">
                  Referencia de intento: {orderNumber}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/checkout" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
              <RotateCcw className="h-4 w-4" />
              Volver al Checkout y reintentar
            </Link>
            <a
              href={buildWhatsAppUrl(
                whatsappNumber,
                `Hola Farmacias Vertical, tuve un inconveniente al pagar la orden ${
                  orderNumber || ''
                } en ${providerLabel} y quisiera finalizar mi compra asistida.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <MessageCircle className="h-4 w-4" />
              Finalizar con ayuda por WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  const displayTotal = matchedOrder?.totalClp || amountClp;
  const whatsappHref = matchedOrder
    ? buildWhatsAppUrl(whatsappNumber, buildWhatsAppOrderMessage(matchedOrder))
    : buildWhatsAppUrl(
        whatsappNumber,
        `Hola *Farmacias Vertical*, acabo de completar mi pago aprobado en ${providerLabel}:\n- Folio: *${orderNumber}*\n- Monto pagado: *${formatClp(
          displayTotal,
        )}*\n- Código autorización: *${authCode ?? 'OK'}*`,
      );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="border-border flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-ink text-2xl font-extrabold sm:text-3xl">
                ¡Pago electrónico aprobado!
              </h1>
              <p className="text-ink-muted mt-1 text-sm">
                Comprobante oficial de transacción autorizada vía {providerLabel}.
              </p>
            </div>
          </div>

          <div className="bg-primary/10 text-primary rounded-[var(--radius-control)] px-4 py-2 text-left sm:text-right">
            <span className="block text-[11px] font-bold uppercase">Estado</span>
            <span className="font-mono text-sm font-extrabold">PAGADO · AUTORIZADO</span>
          </div>
        </div>

        {/* Voucher Bancario */}
        <div className="border-border bg-surface-muted/40 mt-6 rounded-[var(--radius-card)] border p-5">
          <h2 className="font-display text-ink flex items-center gap-2 text-sm font-bold">
            <CreditCard className="text-primary h-4 w-4" />
            Detalle del Voucher {providerLabel}
          </h2>
          <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
            <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
              <dt className="text-ink-muted">Orden de compra:</dt>
              <dd className="text-ink font-mono font-bold">{orderNumber}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
              <dt className="text-ink-muted">Monto pagado CLP:</dt>
              <dd className="text-ink font-mono font-extrabold">{formatClp(displayTotal)}</dd>
            </div>
            {authCode ? (
              <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
                <dt className="text-ink-muted">Código de autorización:</dt>
                <dd className="text-ink font-mono font-bold">{authCode}</dd>
              </div>
            ) : null}
            {cardLast4 ? (
              <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
                <dt className="text-ink-muted">Tarjeta utilizada:</dt>
                <dd className="text-ink font-mono font-semibold">**** **** **** {cardLast4}</dd>
              </div>
            ) : null}
            {payType ? (
              <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
                <dt className="text-ink-muted">Tipo de pago:</dt>
                <dd className="text-ink font-semibold">
                  {payType}
                  {installments ? ` (${installments} cuotas)` : ''}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-2 border-b border-border/60 pb-1.5">
              <dt className="text-ink-muted">Comercio:</dt>
              <dd className="text-ink font-semibold">Farmacias Vertical Chile</dd>
            </div>
          </dl>
        </div>

        {matchedOrder ? (
          <div className="border-border mt-6 rounded-[var(--radius-control)] border p-4 text-xs">
            <div className="flex flex-wrap justify-between gap-2 border-b border-border pb-2.5">
              <span className="text-ink font-bold">
                Cliente: {matchedOrder.customerName} ({matchedOrder.customerRut})
              </span>
              <span className="text-primary font-semibold">
                {DELIVERY_METHOD_LABELS[matchedOrder.deliveryMethod]}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5">
              {matchedOrder.items.map((item) => (
                <li key={item.variantId} className="flex justify-between gap-2">
                  <span className="text-ink">
                    <strong className="font-mono">{item.quantity}x</strong> {item.name}
                  </span>
                  <span className="text-ink font-mono font-semibold">
                    {formatClp(item.unitPriceClp * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'primary', size: 'lg' })}
          >
            <MessageCircle className="h-4 w-4" />
            Enviar comprobante pagado a Farmacias Vertical
          </a>
          <Button type="button" variant="outline" size="lg" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Imprimir / Guardar Voucher PDF
          </Button>
          <Link href="/cuenta" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
            Ir a Mis Pedidos →
          </Link>
        </div>
      </div>
    </div>
  );
}
