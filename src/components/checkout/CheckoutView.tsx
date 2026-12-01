'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardCopy,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  PackageCheck,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatClp } from '@/lib/chile/format';
import { CHILE_REGIONS, getRegionByCode } from '@/lib/chile/regions';
import { formatRut, validateRut } from '@/lib/chile/rut';
import type { PaymentGatewayEnv } from '@/lib/config/env';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppQuickCartMessage,
  buildWhatsAppUrl,
  calculateShippingClp,
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  type CourierPartnerCode,
  type DeliveryMethodCode,
  type PaymentMethodCode,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';
import type { ShippingQuoteOption } from '@/lib/shipping/quote-engine';

export const ORDERS_STORAGE_KEY = 'fv_orders_v1';
export const CUSTOMER_STORAGE_KEY = 'fv_customer_v1';

interface StoredCustomerProfile {
  customerName: string;
  customerRut: string;
  customerPhone: string;
  customerEmail: string;
  regionCode: string;
  comunaName: string;
  streetAddress: string;
}

interface CheckoutViewProps {
  whatsappNumber: string;
  paymentGatewayEnv?: PaymentGatewayEnv;
  flowEnabled?: boolean;
}

export function CheckoutView({
  whatsappNumber,
  paymentGatewayEnv = 'integration',
  flowEnabled = false,
}: CheckoutViewProps) {
  const { items, totalItems, subtotalClp, updateQuantity, removeItem, clearCart } = useCart();

  const [customerName, setCustomerName] = React.useState('');
  const [customerRut, setCustomerRut] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('+56 9 ');
  const [customerEmail, setCustomerEmail] = React.useState('');

  const [fulfillmentMode, setFulfillmentMode] = React.useState<'SHIPPING' | 'STORE_PICKUP'>(
    'SHIPPING',
  );
  const [regionCode, setRegionCode] = React.useState('RM');
  const [comunaName, setComunaName] = React.useState('Peñalolén');
  const [streetAddress, setStreetAddress] = React.useState('');
  const [addressNotes, setAddressNotes] = React.useState('');

  // Estado del cotizador dinámico por dirección / comuna
  const [quotes, setQuotes] = React.useState<ShippingQuoteOption[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = React.useState<string>('');
  const [quoteLoading, setQuoteLoading] = React.useState(false);
  const [distanceKm, setDistanceKm] = React.useState<number | null>(null);
  const [weightKg, setWeightKg] = React.useState<number>(0.5);

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodCode>('WEBPAY_PLUS');
  const [orderNotes, setOrderNotes] = React.useState('');

  const [submitting, setSubmitting] = React.useState(false);
  const [redirectingGateway, setRedirectingGateway] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = React.useState<SavedOrderRecord | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [cardCopied, setCardCopied] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<StoredCustomerProfile>;
        if (saved.customerName) setCustomerName(saved.customerName);
        if (saved.customerRut) setCustomerRut(saved.customerRut);
        if (saved.customerPhone) setCustomerPhone(saved.customerPhone);
        if (saved.customerEmail) setCustomerEmail(saved.customerEmail);
        if (saved.regionCode) setRegionCode(saved.regionCode);
        if (saved.comunaName) setComunaName(saved.comunaName);
        if (saved.streetAddress) setStreetAddress(saved.streetAddress);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    if (fulfillmentMode !== 'STORE_PICKUP' && paymentMethod === 'PAY_AT_COUNTER') {
      setPaymentMethod('WEBPAY_PLUS');
    }
  }, [fulfillmentMode, paymentMethod]);

  // Cotización automática en vivo al ingresar/cambiar Región, Comuna, Calle o Subtotal
  React.useEffect(() => {
    if (fulfillmentMode === 'STORE_PICKUP' || items.length === 0) {
      return;
    }
    if (!regionCode || comunaName.trim().length < 2) {
      setQuotes([]);
      setDistanceKm(null);
      return;
    }

    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      try {
        const res = await fetch('/api/shipping/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            regionCode,
            comunaName: comunaName.trim(),
            streetAddress: streetAddress.trim() || undefined,
            subtotalClp,
            totalUnits: Math.max(1, totalItems),
          }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          weightKg?: number;
          distanceKm?: number | null;
          quotes?: ShippingQuoteOption[];
        };
        if (res.ok && data.ok && Array.isArray(data.quotes)) {
          setQuotes(data.quotes);
          setDistanceKm(data.distanceKm ?? null);
          if (typeof data.weightKg === 'number') setWeightKg(data.weightKg);
          setSelectedQuoteId((prev) =>
            data.quotes!.some((q) => q.id === prev) ? prev : (data.quotes![0]?.id ?? ''),
          );
        }
      } catch {
        // Fallback silencioso a cálculo local si hay corte momentáneo de red
      } finally {
        setQuoteLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [comunaName, fulfillmentMode, items.length, regionCode, streetAddress, subtotalClp, totalItems]);

  const selectedRegion = getRegionByCode(regionCode);
  const activeQuote = quotes.find((q) => q.id === selectedQuoteId) ?? quotes[0];

  const shippingClp =
    fulfillmentMode === 'STORE_PICKUP'
      ? 0
      : activeQuote
        ? activeQuote.priceClp
        : calculateShippingClp(
            regionCode === 'RM' ? 'LOCAL_DELIVERY' : 'NATIONAL_COURIER',
            subtotalClp,
            regionCode,
          );

  const totalClp = subtotalClp + shippingClp;

  const rutCleanLength = customerRut.replace(/[^0-9kK]/g, '').length;
  const isRutValid = rutCleanLength >= 8 ? validateRut(customerRut) : null;

  const handleRutChange = (value: string) => {
    setCustomerRut(formatRut(value));
  };

  const handleCopyTestCard = async () => {
    try {
      await navigator.clipboard.writeText('4051885600446623');
      setCardCopied(true);
      setTimeout(() => setCardCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const siteOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://farmacias-vertical-web.vercel.app';

  const quickWhatsAppCartHref =
    items.length > 0
      ? buildWhatsAppUrl(
          whatsappNumber,
          buildWhatsAppQuickCartMessage(
            items.map((i) => ({
              slug: i.slug,
              name: i.name,
              variantLabel: i.variantLabel,
              priceClp: i.priceClp,
              quantity: i.quantity,
            })),
            subtotalClp,
            siteOrigin,
          ),
        )
      : '#';

  const submitHiddenPostForm = (actionUrl: string, tokenWs: string) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = actionUrl;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'token_ws';
    input.value = tokenWs;
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg('Tu carro está vacío. Agrega al menos un producto antes de confirmar.');
      return;
    }

    if (!validateRut(customerRut)) {
      setErrorMsg('Por favor ingresa un RUT chileno válido (ejemplo: 12.345.678-5).');
      return;
    }

    const resolvedDeliveryMethod: DeliveryMethodCode =
      fulfillmentMode === 'STORE_PICKUP'
        ? 'STORE_PICKUP'
        : (activeQuote?.deliveryMethod ??
          (regionCode === 'RM' ? 'LOCAL_DELIVERY' : 'NATIONAL_COURIER'));

    const resolvedCourier: CourierPartnerCode | undefined =
      fulfillmentMode === 'STORE_PICKUP' ? undefined : activeQuote?.courierPartner;

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerRut,
          customerPhone,
          customerEmail,
          deliveryMethod: resolvedDeliveryMethod,
          shippingQuoteId: fulfillmentMode === 'SHIPPING' ? activeQuote?.id : undefined,
          shippingServiceLabel:
            fulfillmentMode === 'SHIPPING' && activeQuote
              ? `${activeQuote.serviceTitle} (${activeQuote.etaLabel})`
              : undefined,
          courierPartner: resolvedCourier,
          courierDestinationType:
            fulfillmentMode === 'SHIPPING' ? (activeQuote?.destinationType ?? 'DOMICILIO') : undefined,
          regionCode: fulfillmentMode === 'SHIPPING' ? regionCode : undefined,
          comunaName: fulfillmentMode === 'SHIPPING' ? comunaName : undefined,
          streetAddress: fulfillmentMode === 'SHIPPING' ? streetAddress : undefined,
          addressNotes: addressNotes || undefined,
          paymentMethod,
          orderNotes: orderNotes || undefined,
          items: items.map((item) => ({
            variantId: item.variantId,
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            variantLabel: item.variantLabel,
            brandName: item.brandName,
            unitPriceClp: item.priceClp,
            quantity: item.quantity,
            imageUrl: item.imageUrl,
            saleCondition: item.saleCondition,
          })),
        }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        order?: SavedOrderRecord;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.order) {
        setErrorMsg(payload.error ?? 'Revisa los datos ingresados e intenta nuevamente.');
        setSubmitting(false);
        return;
      }

      const savedOrder: SavedOrderRecord = {
        ...payload.order,
        paymentStatus: 'PENDING',
      };

      try {
        const existingRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const existingOrders = existingRaw ? (JSON.parse(existingRaw) as SavedOrderRecord[]) : [];
        const updated = [
          savedOrder,
          ...(Array.isArray(existingOrders)
            ? existingOrders.filter((o) => o.orderNumber !== savedOrder.orderNumber)
            : []),
        ].slice(0, 25);
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));

        const profile: StoredCustomerProfile = {
          customerName,
          customerRut: savedOrder.customerRut,
          customerPhone,
          customerEmail,
          regionCode,
          comunaName,
          streetAddress,
        };
        window.localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // Ignore storage errors
      }

      if (paymentMethod === 'WEBPAY_PLUS' || paymentMethod === 'FLOW') {
        setRedirectingGateway(true);
        const payRes = await fetch('/api/payments/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: paymentMethod,
            orderNumber: savedOrder.orderNumber,
            amountClp: savedOrder.totalClp,
            customerEmail: savedOrder.customerEmail,
          }),
        });

        const payPayload = (await payRes.json()) as {
          ok: boolean;
          method?: 'POST' | 'GET';
          redirectUrl?: string;
          token?: string;
          error?: string;
        };

        if (!payRes.ok || !payPayload.ok || !payPayload.redirectUrl) {
          setRedirectingGateway(false);
          setSubmitting(false);
          setErrorMsg(
            payPayload.error ??
              'No fue posible conectar con la pasarela en este momento. Puedes elegir Transferencia o WhatsApp.',
          );
          return;
        }

        if (payPayload.method === 'POST' && payPayload.token) {
          submitHiddenPostForm(payPayload.redirectUrl, payPayload.token);
          return;
        }

        window.location.href = payPayload.redirectUrl;
        return;
      }

      clearCart();
      setConfirmedOrder(savedOrder);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setRedirectingGateway(false);
      setErrorMsg('Error de conexión al generar la orden. Puedes enviarla directo por WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  // Vista 1: Comprobante de Orden Confirmada (Transferencia / Pago en mesón)
  if (confirmedOrder) {
    const whatsappMessage = buildWhatsAppOrderMessage(confirmedOrder);
    const whatsappOrderHref = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(whatsappMessage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Ignore clipboard errors
      }
    };

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8 print:border-0 print:p-0 print:shadow-none">
          <div className="border-border flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                <PackageCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-ink text-2xl font-extrabold sm:text-3xl">
                  ¡Pedido registrado con éxito!
                </h1>
                <p className="text-ink-muted mt-1 text-sm">
                  Envía ahora tu resumen por WhatsApp para coordinar pago y preparación inmediata en
                  Farmacias Vertical.
                </p>
              </div>
            </div>
            <div className="bg-surface-muted rounded-[var(--radius-control)] px-4 py-2.5 text-left sm:text-right">
              <span className="text-ink-muted block text-[11px] font-semibold uppercase">
                Folio de Orden
              </span>
              <span className="text-ink font-mono text-base font-extrabold">
                {confirmedOrder.orderNumber}
              </span>
            </div>
          </div>

          <div className="bg-primary/5 border-primary/25 mt-6 rounded-[var(--radius-card)] border p-5 print:hidden">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-ink text-base font-bold">
                  Paso final: despacha tu orden a nuestro WhatsApp de atención
                </h2>
                <p className="text-ink-muted mt-1 text-xs leading-relaxed">
                  Se abrirá WhatsApp con tu folio, RUT, dirección/courier y el detalle exacto de tus
                  productos listo para enviar en un clic.
                </p>
              </div>
              <a
                href={whatsappOrderHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: 'primary',
                  size: 'lg',
                  className: 'shrink-0',
                })}
              >
                <MessageCircle className="h-4 w-4" />
                Enviar pedido por WhatsApp
              </a>
            </div>

            <div className="border-primary/15 mt-4 flex flex-wrap gap-2 border-t pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Imprimir / Guardar PDF
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                <ClipboardCopy className="h-3.5 w-3.5" />
                {copied ? '¡Resumen copiado!' : 'Copiar texto del pedido'}
              </Button>
              <Link href="/cuenta" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Ver mis pedidos guardados →
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="border-border rounded-[var(--radius-control)] border p-4 text-xs">
              <h3 className="font-display text-ink text-sm font-bold">Datos del comprador</h3>
              <dl className="mt-2.5 space-y-1.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Nombre:</dt>
                  <dd className="text-ink font-semibold">{confirmedOrder.customerName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">RUT:</dt>
                  <dd className="text-ink font-mono font-semibold">{confirmedOrder.customerRut}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">WhatsApp / Teléfono:</dt>
                  <dd className="text-ink font-mono">{confirmedOrder.customerPhone}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Email:</dt>
                  <dd className="text-ink truncate">{confirmedOrder.customerEmail}</dd>
                </div>
              </dl>
            </div>

            <div className="border-border rounded-[var(--radius-control)] border p-4 text-xs">
              <h3 className="font-display text-ink text-sm font-bold">Despacho y medio de pago</h3>
              <dl className="mt-2.5 space-y-1.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Servicio:</dt>
                  <dd className="text-ink text-right font-semibold">
                    {confirmedOrder.shippingServiceLabel ||
                      DELIVERY_METHOD_LABELS[confirmedOrder.deliveryMethod]}
                  </dd>
                </div>
                {confirmedOrder.deliveryMethod !== 'STORE_PICKUP' ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Destino:</dt>
                    <dd className="text-ink text-right">
                      {[
                        confirmedOrder.streetAddress,
                        confirmedOrder.comunaName,
                        confirmedOrder.regionName,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Pago:</dt>
                  <dd className="text-ink text-right font-semibold">
                    {PAYMENT_METHOD_LABELS[confirmedOrder.paymentMethod]}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="border-border mt-6 overflow-hidden rounded-[var(--radius-control)] border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted text-ink-muted border-border border-b text-xs">
                <tr>
                  <th className="px-4 py-3 font-semibold">Producto</th>
                  <th className="px-4 py-3 text-center font-semibold">Cant.</th>
                  <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {confirmedOrder.items.map((item) => (
                  <tr key={item.variantId}>
                    <td className="px-4 py-3">
                      <p className="text-ink font-semibold">{item.name}</p>
                      <p className="text-ink-muted text-xs">{item.variantLabel}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-mono">{item.quantity}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">
                      {formatClp(item.unitPriceClp * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-surface-muted/50 border-border border-t text-sm">
                <tr>
                  <td colSpan={2} className="text-ink-muted px-4 py-2 text-right text-xs">
                    Subtotal productos
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs font-semibold">
                    {formatClp(confirmedOrder.subtotalClp)}
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-ink-muted px-4 py-2 text-right text-xs">
                    Despacho
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs font-semibold">
                    {confirmedOrder.shippingClp === 0
                      ? 'GRATIS ($0)'
                      : formatClp(confirmedOrder.shippingClp)}
                  </td>
                </tr>
                <tr className="border-border border-t">
                  <td colSpan={2} className="text-ink px-4 py-3 text-right font-bold">
                    Total Pedido CLP
                  </td>
                  <td className="text-ink px-4 py-3 text-right font-mono text-lg font-extrabold">
                    {formatClp(confirmedOrder.totalClp)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Vista 2: Carro vacío
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="border-border bg-surface rounded-[var(--radius-card)] border p-8 text-center shadow-[var(--shadow-card)]">
          <ShoppingBag className="text-ink-muted/40 mx-auto h-12 w-12" />
          <h1 className="font-display text-ink mt-4 text-2xl font-extrabold">
            Tu carro de compras está vacío
          </h1>
          <p className="text-ink-muted mt-2 text-sm">
            Agrega dermocosmética, cuidado capilar, artículos de higiene o vitaminas para cotizar tu
            despacho en vivo o retirar gratis en nuestro local de Peñalolén.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/c/dermocosmetica" className={buttonVariants({ variant: 'primary' })}>
              Explorar Dermocosmética
            </Link>
            <Link href="/cuenta" className={buttonVariants({ variant: 'outline' })}>
              Revisar mis pedidos anteriores
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOnlineGateway = paymentMethod === 'WEBPAY_PLUS' || paymentMethod === 'FLOW';

  // Vista 3: Checkout con Cotizador de Última Milla por Dirección Exacta + Webpay Plus
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-border mb-6 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-ink text-3xl font-extrabold tracking-tight">
            Finalizar Compra Segura
          </h1>
          <p className="text-ink-muted mt-1 text-sm">
            Ingresa tu dirección para calcular el envío exacto desde nuestro local en Peñalolén o
            retira gratis en mesón.
          </p>
        </div>
        <a
          href={quickWhatsAppCartHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-primary-hover inline-flex items-center gap-1.5 text-xs font-bold underline-offset-4 hover:underline"
        >
          <MessageCircle className="h-4 w-4" />
          ¿Prefieres comprar sin llenar formulario? Pedir rápido por WhatsApp →
        </a>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {errorMsg ? (
            <div
              role="alert"
              className="border-promo/40 bg-promo/10 text-ink rounded-[var(--radius-control)] border p-4 text-sm font-medium"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* Paso 1: Datos del comprador */}
          <section className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink text-lg font-bold">
              1. Datos del comprador y boleta
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="customerName" className="text-ink mb-1.5 block text-xs font-bold">
                  Nombre y apellido *
                </label>
                <Input
                  id="customerName"
                  required
                  placeholder="Ej. Carolina Muñoz Soto"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="customerRut" className="text-ink text-xs font-bold">
                    RUT chileno *
                  </label>
                  {isRutValid === true ? (
                    <span className="text-primary inline-flex items-center gap-1 text-[11px] font-semibold">
                      <CheckCircle2 className="h-3 w-3" />
                      RUT válido
                    </span>
                  ) : isRutValid === false ? (
                    <span className="text-promo text-[11px] font-semibold">RUT inválido</span>
                  ) : null}
                </div>
                <Input
                  id="customerRut"
                  required
                  placeholder="12.345.678-5"
                  className="font-mono"
                  value={customerRut}
                  onChange={(e) => handleRutChange(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="customerPhone" className="text-ink mb-1.5 block text-xs font-bold">
                  Teléfono / WhatsApp *
                </label>
                <Input
                  id="customerPhone"
                  type="tel"
                  required
                  placeholder="+56 9 8765 4321"
                  className="font-mono"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="customerEmail" className="text-ink mb-1.5 block text-xs font-bold">
                  Correo electrónico para comprobante *
                </label>
                <Input
                  id="customerEmail"
                  type="email"
                  required
                  placeholder="nombre@correo.cl"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Paso 2: Cotizador de Última Milla por Dirección Exacta vs Retiro en Peñalolén */}
          <section className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink text-lg font-bold">
              2. Entrega y cálculo automático de última milla
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentMode('SHIPPING')}
                className={`flex items-start gap-3 rounded-[var(--radius-control)] border p-4 text-left transition-colors ${
                  fulfillmentMode === 'SHIPPING'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-surface hover:bg-surface-muted/50'
                }`}
              >
                <Truck
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    fulfillmentMode === 'SHIPPING' ? 'text-primary' : 'text-ink-muted'
                  }`}
                />
                <div>
                  <span className="text-ink block text-xs font-bold">
                    Despacho a Domicilio o Agencia (Todo Chile)
                  </span>
                  <span className="text-ink-muted mt-0.5 block text-[11px]">
                    Cotiza por tu dirección exacta (Express Hoy, Blue Express o Starken)
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentMode('STORE_PICKUP')}
                className={`flex items-start gap-3 rounded-[var(--radius-control)] border p-4 text-left transition-colors ${
                  fulfillmentMode === 'STORE_PICKUP'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-surface hover:bg-surface-muted/50'
                }`}
              >
                <Store
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    fulfillmentMode === 'STORE_PICKUP' ? 'text-primary' : 'text-ink-muted'
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-ink text-xs font-bold">Retiro en Mesón Peñalolén</span>
                    <span className="text-primary font-mono text-[11px] font-extrabold">GRATIS</span>
                  </div>
                  <span className="text-ink-muted mt-0.5 block text-[11px]">
                    Río Claro 1450 (Local 5) · Estacionamiento gratuito
                  </span>
                </div>
              </button>
            </div>

            {fulfillmentMode === 'STORE_PICKUP' ? (
              <div className="border-border bg-surface-muted/50 mt-4 space-y-1.5 rounded-[var(--radius-control)] border p-4 text-xs">
                <p className="text-ink flex items-center gap-1.5 font-bold">
                  <MapPin className="text-primary h-4 w-4 shrink-0" />
                  Sucursal Farmacias Vertical: Río Claro 1450 (Local 5), Peñalolén
                </p>
                <p className="text-ink-muted">
                  <strong>Horario continuado:</strong> Lunes a sábado de 09:00 a 21:30 hrs · Domingo
                  de 11:00 a 18:00 hrs · Teléfono{' '}
                  <span className="text-ink font-mono font-semibold">+56 2 2845 8189</span>.
                </p>
                <p className="text-ink-muted">
                  Contamos con <strong>estacionamiento gratuito</strong>, acceso universal accesible
                  y pago presencial con tarjetas o NFC.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="regionCode" className="text-ink mb-1.5 block text-xs font-bold">
                      Región *
                    </label>
                    <select
                      id="regionCode"
                      value={regionCode}
                      onChange={(e) => {
                        const nextReg = e.target.value;
                        setRegionCode(nextReg);
                        const regObj = getRegionByCode(nextReg);
                        setComunaName(regObj?.sampleComunas[0] ?? '');
                      }}
                      className="border-border bg-surface text-ink focus-visible:ring-primary flex h-10 w-full rounded-[var(--radius-control)] border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {CHILE_REGIONS.map((reg) => (
                        <option key={reg.code} value={reg.code}>
                          {reg.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="comunaName" className="text-ink mb-1.5 block text-xs font-bold">
                      Comuna o localidad *
                    </label>
                    <Input
                      id="comunaName"
                      list="chile-comunas-list"
                      required
                      placeholder="Escribe o elige tu comuna..."
                      value={comunaName}
                      onChange={(e) => setComunaName(e.target.value)}
                    />
                    <datalist id="chile-comunas-list">
                      {(selectedRegion?.sampleComunas ?? []).map((comuna) => (
                        <option key={comuna} value={comuna} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="streetAddress"
                      className="text-ink mb-1.5 block text-xs font-bold"
                    >
                      Dirección exacta (Calle y número, o nombre de Agencia/PickUp) *
                    </label>
                    <Input
                      id="streetAddress"
                      required
                      placeholder="Ej. Av. Grecia 6540, Peñalolén / Av. Providencia 1234, Depto 502"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="addressNotes"
                      className="text-ink mb-1.5 block text-xs font-bold"
                    >
                      Depto, casa, condominio o indicación para el repartidor (opcional)
                    </label>
                    <Input
                      id="addressNotes"
                      placeholder="Ej. Casa esquina, dejar en conserjería..."
                      value={addressNotes}
                      onChange={(e) => setAddressNotes(e.target.value)}
                    />
                  </div>
                </div>

                {/* Resultados en vivo del Cotizador de Última Milla */}
                <div className="border-border bg-surface-muted/40 rounded-[var(--radius-card)] border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Navigation className="text-primary h-4 w-4 shrink-0" />
                      <h3 className="font-display text-ink text-xs font-bold sm:text-sm">
                        Tarifas calculadas desde Río Claro 1450, Peñalolén
                      </h3>
                    </div>
                    <div className="text-ink-muted flex items-center gap-2 font-mono text-[11px]">
                      {quoteLoading ? (
                        <span className="text-primary inline-flex items-center gap-1 font-sans font-semibold">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Calculando ruta...
                        </span>
                      ) : (
                        <>
                          {distanceKm !== null ? <span>Ruta ~{distanceKm} km ·</span> : null}
                          <span>Peso est. {weightKg} kg</span>
                        </>
                      )}
                    </div>
                  </div>

                  {quotes.length === 0 ? (
                    <p className="text-ink-muted mt-3 text-xs">
                      Selecciona tu región y escribe tu comuna para ver las alternativas de envío.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {quotes.map((q) => {
                        const isSelected = activeQuote?.id === q.id;
                        return (
                          <label
                            key={q.id}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-control)] border p-3 transition-colors ${
                              isSelected
                                ? 'border-primary bg-surface ring-1 ring-primary'
                                : 'border-border bg-surface/80 hover:bg-surface'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="shippingQuote"
                                checked={isSelected}
                                onChange={() => setSelectedQuoteId(q.id)}
                                className="accent-primary mt-1"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-ink text-xs font-bold">
                                    {q.serviceTitle}
                                  </span>
                                  {q.badge ? (
                                    <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[10px] font-bold">
                                      {q.badge}
                                    </span>
                                  ) : null}
                                </div>
                                <span className="text-ink-muted mt-0.5 block text-[11px]">
                                  {q.carrierName} · {q.etaLabel}
                                </span>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              {q.originalPriceClp && q.originalPriceClp > q.priceClp ? (
                                <span className="text-ink-muted block font-mono text-[10px] line-through">
                                  {formatClp(q.originalPriceClp)}
                                </span>
                              ) : null}
                              <span className="text-ink font-mono text-sm font-extrabold">
                                {q.priceClp === 0 ? 'GRATIS' : formatClp(q.priceClp)}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Paso 3: Pasarela de Pago */}
          <section className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink flex items-center gap-2 text-lg font-bold">
              <CreditCard className="text-primary h-5 w-5" />
              3. Pasarela de pago seguro
            </h2>

            <div className="mt-4 space-y-2.5">
              {(
                [
                  {
                    code: 'WEBPAY_PLUS' as const,
                    title: 'Transbank Webpay Plus (Débito Redcompra, Crédito y Prepago)',
                    desc: 'Redirección segura al portal bancario oficial de Transbank sin almacenar tarjetas.',
                    badge:
                      paymentGatewayEnv === 'integration' ? 'Sandbox Oficial Activo' : 'Pago Online',
                    enabled: true,
                  },
                  {
                    code: 'FLOW' as const,
                    title: 'Flow.cl (Webpay, Mach, Khipu y Servipag)',
                    desc: 'Pasarela multipago instantánea en pesos chilenos.',
                    badge: 'Multipago',
                    enabled: flowEnabled,
                  },
                  {
                    code: 'BANK_TRANSFER' as const,
                    title: 'Transferencia bancaria electrónica',
                    desc: 'Recibe los datos bancarios oficiales junto a tu folio y confirma por WhatsApp.',
                    badge: '0% Comisión',
                    enabled: true,
                  },
                  {
                    code: 'PAY_AT_COUNTER' as const,
                    title: 'Pago presencial al retirar en mesón (Tarjeta / NFC / Efectivo)',
                    desc: 'Disponible retirando en Río Claro 1450 (Local 5), Peñalolén.',
                    badge: 'Solo Retiro',
                    enabled: fulfillmentMode === 'STORE_PICKUP',
                  },
                ] as const
              )
                .filter((p) => p.enabled)
                .map((p) => (
                  <label
                    key={p.code}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-[var(--radius-control)] border p-3.5 transition-colors ${
                      paymentMethod === p.code
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border hover:bg-surface-muted/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === p.code}
                        onChange={() => setPaymentMethod(p.code)}
                        className="accent-primary mt-1"
                      />
                      <div>
                        <span className="text-ink block text-xs font-bold">{p.title}</span>
                        <span className="text-ink-muted mt-0.5 block text-xs">{p.desc}</span>
                      </div>
                    </div>
                    <span className="bg-surface-muted text-ink shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                      {p.badge}
                    </span>
                  </label>
                ))}
            </div>

            {paymentMethod === 'WEBPAY_PLUS' && paymentGatewayEnv === 'integration' ? (
              <div className="border-border bg-surface-muted/60 mt-4 rounded-[var(--radius-control)] border p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-ink flex items-center gap-1.5 font-bold">
                    <Lock className="text-primary h-3.5 w-3.5" />
                    Credenciales de prueba Transbank Developers (Simulación real)
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyTestCard}
                    className="text-primary hover:text-primary-hover inline-flex items-center gap-1 font-mono text-[11px] font-bold underline-offset-2 hover:underline"
                  >
                    <ClipboardCopy className="h-3 w-3" />
                    {cardCopied ? '¡Tarjeta copiada!' : 'Copiar N° tarjeta'}
                  </button>
                </div>
                <div className="text-ink-muted mt-2 grid gap-1.5 sm:grid-cols-2">
                  <p>
                    Tarjeta Visa Aprobada:{' '}
                    <strong className="text-ink font-mono">4051 8856 0044 6623</strong>
                  </p>
                  <p>
                    CVV: <strong className="text-ink font-mono">123</strong> · Venc.:{' '}
                    <strong className="text-ink font-mono">12/28</strong>
                  </p>
                  <p>
                    RUT Banco Simulado: <strong className="text-ink font-mono">11.111.111-1</strong>
                  </p>
                  <p>
                    Clave Banco Simulado: <strong className="text-ink font-mono">123</strong>
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-4">
              <label htmlFor="orderNotes" className="text-ink mb-1.5 block text-xs font-bold">
                Comentarios adicionales del pedido (opcional)
              </label>
              <Input
                id="orderNotes"
                placeholder="Ej. Necesito factura empresa o consulta sobre rutina facial"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
              />
            </div>
          </section>
        </div>

        {/* Columna derecha: Resumen */}
        <aside className="lg:col-span-5">
          <div className="border-border bg-surface sticky top-24 rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink text-lg font-bold">Resumen de tu pedido</h2>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="border-border flex items-start gap-3 border-b pb-3 last:border-b-0"
                >
                  <div className="bg-surface-muted relative h-14 w-14 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-ink line-clamp-2 text-xs font-bold">{item.name}</p>
                    <p className="text-ink-muted text-[11px]">{item.variantLabel}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="border-border inline-flex items-center rounded border">
                        <button
                          type="button"
                          aria-label={`Disminuir ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="text-ink-muted hover:text-ink p-1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 font-mono text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="text-ink-muted hover:text-ink p-1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-ink font-mono text-xs font-bold">
                          {formatClp(item.priceClp * item.quantity)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Quitar ${item.name}`}
                          onClick={() => removeItem(item.variantId)}
                          className="text-ink-muted hover:text-promo p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <dl className="border-border mt-4 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Subtotal ({items.length} líneas)</dt>
                <dd className="text-ink font-mono font-semibold">{formatClp(subtotalClp)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted truncate">
                  {fulfillmentMode === 'STORE_PICKUP'
                    ? 'Retiro Peñalolén'
                    : (activeQuote?.carrierName ?? 'Despacho calculado')}
                </dt>
                <dd className="text-primary shrink-0 font-mono font-semibold">
                  {shippingClp === 0 ? 'GRATIS' : formatClp(shippingClp)}
                </dd>
              </div>
              <div className="border-border flex justify-between border-t pt-3 text-base">
                <dt className="text-ink font-bold">Total a pagar</dt>
                <dd className="text-ink font-mono text-xl font-extrabold">
                  {formatClp(totalClp)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 grid gap-2.5">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting || redirectingGateway}
              >
                {redirectingGateway
                  ? 'Conectando con pasarela segura...'
                  : submitting
                    ? 'Registrando pedido...'
                    : isOnlineGateway
                      ? `Ir a pagar ${formatClp(totalClp)} con ${
                          paymentMethod === 'WEBPAY_PLUS' ? 'Webpay Plus' : 'Flow.cl'
                        }`
                      : 'Confirmar pedido y generar orden'}
              </Button>
              <a
                href={quickWhatsAppCartHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'md',
                  className: 'w-full',
                })}
              >
                <MessageCircle className="h-4 w-4" />
                Enviar carro directo por WhatsApp
              </a>
            </div>

            <div className="text-ink-muted mt-4 flex items-start gap-2 text-[11px] leading-relaxed">
              <ShieldCheck className="text-primary mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Sucursal establecida en Río Claro 1450 (Local 5), Peñalolén · Fono +56 2 2845 8189 ·
                Pago seguro TLS / Webpay Plus.
              </span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
