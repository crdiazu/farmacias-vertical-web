'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardCopy,
  CreditCard,
  MapPin,
  MessageCircle,
  Minus,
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
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppQuickCartMessage,
  buildWhatsAppUrl,
  calculateShippingClp,
  COURIER_LABELS,
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  type CourierPartnerCode,
  type DeliveryMethodCode,
  type PaymentMethodCode,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';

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
}

export function CheckoutView({ whatsappNumber }: CheckoutViewProps) {
  const { items, subtotalClp, updateQuantity, removeItem, clearCart } = useCart();

  const [customerName, setCustomerName] = React.useState('');
  const [customerRut, setCustomerRut] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('+56 9 ');
  const [customerEmail, setCustomerEmail] = React.useState('');

  const [deliveryMethod, setDeliveryMethod] = React.useState<DeliveryMethodCode>('NATIONAL_COURIER');
  const [courierPartner, setCourierPartner] = React.useState<CourierPartnerCode>('STARKEN');
  const [courierDestinationType, setCourierDestinationType] = React.useState<'DOMICILIO' | 'SUCURSAL'>('DOMICILIO');
  const [regionCode, setRegionCode] = React.useState('RM');
  const [comunaName, setComunaName] = React.useState('');
  const [streetAddress, setStreetAddress] = React.useState('');
  const [addressNotes, setAddressNotes] = React.useState('');

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodCode>('BANK_TRANSFER');
  const [orderNotes, setOrderNotes] = React.useState('');

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = React.useState<SavedOrderRecord | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Hidratar datos previos del cliente si ya compró antes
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
      // Ignorar errores de lectura de localStorage
    }
  }, []);

  // Si cambia a despacho y tenía seleccionado "Pago en mesón", cambiar a Transferencia
  React.useEffect(() => {
    if (deliveryMethod !== 'STORE_PICKUP' && paymentMethod === 'PAY_AT_COUNTER') {
      setPaymentMethod('BANK_TRANSFER');
    }
    if (deliveryMethod === 'LOCAL_DELIVERY') {
      setRegionCode('RM');
    }
  }, [deliveryMethod, paymentMethod]);

  const effectiveRegionCode = deliveryMethod === 'LOCAL_DELIVERY' ? 'RM' : regionCode;
  const selectedRegion = getRegionByCode(effectiveRegionCode);
  const shippingClp = calculateShippingClp(deliveryMethod, subtotalClp, effectiveRegionCode);
  const totalClp = subtotalClp + shippingClp;

  const rutCleanLength = customerRut.replace(/[^0-9kK]/g, '').length;
  const isRutValid = rutCleanLength >= 8 ? validateRut(customerRut) : null;

  const handleRutChange = (value: string) => {
    setCustomerRut(formatRut(value));
  };

  const quickWhatsAppCartHref =
    items.length > 0
      ? buildWhatsAppUrl(
          whatsappNumber,
          buildWhatsAppQuickCartMessage(
            items.map((i) => ({
              name: i.name,
              variantLabel: i.variantLabel,
              priceClp: i.priceClp,
              quantity: i.quantity,
            })),
            subtotalClp,
          ),
        )
      : '#';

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
          deliveryMethod,
          courierPartner: deliveryMethod === 'NATIONAL_COURIER' ? courierPartner : undefined,
          courierDestinationType:
            deliveryMethod === 'NATIONAL_COURIER' ? courierDestinationType : undefined,
          regionCode: deliveryMethod !== 'STORE_PICKUP' ? effectiveRegionCode : undefined,
          comunaName: deliveryMethod !== 'STORE_PICKUP' ? comunaName : undefined,
          streetAddress: deliveryMethod !== 'STORE_PICKUP' ? streetAddress : undefined,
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

      const savedOrder = payload.order;

      try {
        const existingRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const existingOrders = existingRaw ? (JSON.parse(existingRaw) as SavedOrderRecord[]) : [];
        const updated = [savedOrder, ...(Array.isArray(existingOrders) ? existingOrders : [])].slice(
          0,
          25,
        );
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));

        const profile: StoredCustomerProfile = {
          customerName,
          customerRut: savedOrder.customerRut,
          customerPhone,
          customerEmail,
          regionCode: effectiveRegionCode,
          comunaName,
          streetAddress,
        };
        window.localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // Ignorar si almacenamiento local está restringido
      }

      clearCart();
      setConfirmedOrder(savedOrder);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg('Error de conexión al generar la orden. Puedes enviarla directo por WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  // Vista 1: Comprobante de Orden Confirmada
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

          {/* Botones principales de acción post-orden (ocultos al imprimir PDF) */}
          <div className="bg-primary/5 border-primary/25 mt-6 rounded-[var(--radius-card)] border p-5 print:hidden">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-ink text-base font-bold">
                  Paso final: despacha tu orden a nuestro WhatsApp de atención
                </h2>
                <p className="text-ink-muted mt-1 text-xs leading-relaxed">
                  Se abrirá WhatsApp con tu folio, RUT, dirección/agencia Starken o Blue Express y
                  el detalle exacto de tus productos listo para enviar en un clic.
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

            <div className="mt-4 flex flex-wrap gap-2 border-t border-primary/15 pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Imprimir / Guardar PDF
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                <ClipboardCopy className="h-3.5 w-3.5" />
                {copied ? '¡Resumen copiado!' : 'Copiar texto del pedido'}
              </Button>
              <Link
                href="/cuenta"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Ver mis pedidos guardados →
              </Link>
            </div>
          </div>

          {/* Datos del cliente y entrega */}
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
                  <dt className="text-ink-muted">Entrega:</dt>
                  <dd className="text-ink text-right font-semibold">
                    {DELIVERY_METHOD_LABELS[confirmedOrder.deliveryMethod]}
                  </dd>
                </div>
                {confirmedOrder.courierPartner ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Operador:</dt>
                    <dd className="text-ink font-semibold">
                      {COURIER_LABELS[confirmedOrder.courierPartner]} (
                      {confirmedOrder.courierDestinationType === 'SUCURSAL'
                        ? 'Agencia'
                        : 'Domicilio'}
                      )
                    </dd>
                  </div>
                ) : null}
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

          {/* Tabla de productos */}
          <div className="border-border mt-6 overflow-hidden rounded-[var(--radius-control)] border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted text-ink-muted border-b border-border text-xs">
                <tr>
                  <th className="px-4 py-3 font-semibold">Producto</th>
                  <th className="px-4 py-3 text-center font-semibold">Cant.</th>
                  <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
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
              <tfoot className="bg-surface-muted/50 border-t border-border text-sm">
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
                <tr className="border-t border-border">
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
            Agrega dermocosmética, cuidado capilar, artículos de higiene o vitaminas para generar tu
            pedido con retiro en mesón o envío Starken / Blue Express.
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

  // Vista 3: Formulario Completo de Checkout Fase 1
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-border mb-6 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-ink text-3xl font-extrabold tracking-tight">
            Finalizar Compra
          </h1>
          <p className="text-ink-muted mt-1 text-sm">
            Completa tus datos de entrega o solicita tu pedido asistido directamente por WhatsApp.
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
        {/* Columna izquierda: Datos del cliente, despacho y pago */}
        <div className="space-y-6 lg:col-span-7">
          {errorMsg ? (
            <div
              role="alert"
              className="border-promo/40 bg-promo/10 text-ink rounded-[var(--radius-control)] border p-4 text-sm font-medium"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* Paso 1: Datos de contacto y RUT */}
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

          {/* Paso 2: Modalidad de entrega */}
          <section className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink text-lg font-bold">
              2. Modalidad de retiro o despacho a todo Chile
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'STORE_PICKUP' as const,
                  title: 'Retiro en Mesón',
                  subtitle: 'Sin costo en farmacia',
                  feeLabel: 'GRATIS',
                  icon: Store,
                },
                {
                  id: 'LOCAL_DELIVERY' as const,
                  title: 'Despacho RM',
                  subtitle: 'Gratis sobre $30.000',
                  feeLabel: subtotalClp >= 30000 ? 'GRATIS' : '$3.490',
                  icon: MapPin,
                },
                {
                  id: 'NATIONAL_COURIER' as const,
                  title: 'Regiones y Rural',
                  subtitle: 'Starken / Blue Express',
                  feeLabel: '16 Regiones',
                  icon: Truck,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const selected = deliveryMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMethod(opt.id)}
                    className={`flex flex-col items-start rounded-[var(--radius-control)] border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border bg-surface hover:bg-surface-muted/50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon className={`h-4 w-4 ${selected ? 'text-primary' : 'text-ink-muted'}`} />
                      <span className="text-primary font-mono text-[11px] font-bold">
                        {opt.feeLabel}
                      </span>
                    </div>
                    <span className="text-ink mt-2 text-xs font-bold">{opt.title}</span>
                    <span className="text-ink-muted mt-0.5 text-[11px]">{opt.subtitle}</span>
                  </button>
                );
              })}
            </div>

            {deliveryMethod === 'NATIONAL_COURIER' ? (
              <div className="border-border bg-surface-muted/40 mt-5 space-y-4 rounded-[var(--radius-control)] border p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="text-ink mb-1.5 block text-xs font-bold">
                      Operador logístico última milla *
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['STARKEN', 'BLUE_EXPRESS'] as const).map((partner) => (
                        <button
                          key={partner}
                          type="button"
                          onClick={() => setCourierPartner(partner)}
                          className={`rounded-[var(--radius-control)] border px-3 py-2 text-xs font-bold transition-colors ${
                            courierPartner === partner
                              ? 'border-secondary bg-secondary text-white'
                              : 'border-border bg-surface text-ink hover:bg-surface-muted'
                          }`}
                        >
                          {COURIER_LABELS[partner]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-ink mb-1.5 block text-xs font-bold">
                      Lugar de recepción *
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ['DOMICILIO', 'Domicilio'],
                          ['SUCURSAL', 'Agencia / Sucursal'],
                        ] as const
                      ).map(([typeKey, label]) => (
                        <button
                          key={typeKey}
                          type="button"
                          onClick={() => setCourierDestinationType(typeKey)}
                          className={`rounded-[var(--radius-control)] border px-3 py-2 text-xs font-bold transition-colors ${
                            courierDestinationType === typeKey
                              ? 'border-primary bg-primary text-white'
                              : 'border-border bg-surface text-ink hover:bg-surface-muted'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-ink-muted text-xs">
                  Ideal para comunas de regiones y localidades sin farmacias cercanas: despachamos
                  en embalaje sellado con número de seguimiento {COURIER_LABELS[courierPartner]}.
                </p>
              </div>
            ) : null}

            {deliveryMethod !== 'STORE_PICKUP' ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="regionCode" className="text-ink mb-1.5 block text-xs font-bold">
                    Región *
                  </label>
                  <select
                    id="regionCode"
                    disabled={deliveryMethod === 'LOCAL_DELIVERY'}
                    value={effectiveRegionCode}
                    onChange={(e) => {
                      setRegionCode(e.target.value);
                      setComunaName('');
                    }}
                    className="border-border bg-surface text-ink focus-visible:ring-primary flex h-10 w-full rounded-[var(--radius-control)] border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none disabled:opacity-70"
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
                    {deliveryMethod === 'NATIONAL_COURIER' && courierDestinationType === 'SUCURSAL'
                      ? 'Nombre o dirección de Agencia Starken / Punto Blue Express *'
                      : 'Calle, número y depto / casa *'}
                  </label>
                  <Input
                    id="streetAddress"
                    required
                    placeholder={
                      deliveryMethod === 'NATIONAL_COURIER' && courierDestinationType === 'SUCURSAL'
                        ? 'Ej. Agencia Starken Centro Ovalle'
                        : 'Ej. Av. Providencia 1234, Depto 502'
                    }
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="addressNotes" className="text-ink mb-1.5 block text-xs font-bold">
                    Referencia de entrega (opcional)
                  </label>
                  <Input
                    id="addressNotes"
                    placeholder="Ej. Conserjería 24 hrs, portón gris, parcela 4..."
                    value={addressNotes}
                    onChange={(e) => setAddressNotes(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="border-border bg-surface-muted/40 text-ink-muted mt-4 rounded-[var(--radius-control)] border p-4 text-xs leading-relaxed">
                Tu pedido quedará reservado sin costo de envío en nuestro mesón presencial de{' '}
                <strong className="text-ink">Farmacias Vertical</strong>. Te confirmaremos por
                WhatsApp apenas esté listo para retirar con tu RUT.
              </div>
            )}
          </section>

          {/* Paso 3: Forma de pago */}
          <section className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-ink flex items-center gap-2 text-lg font-bold">
              <CreditCard className="text-primary h-5 w-5" />
              3. Medio de pago preferido
            </h2>

            <div className="mt-4 space-y-2.5">
              {(
                [
                  {
                    code: 'BANK_TRANSFER' as const,
                    title: 'Transferencia bancaria electrónica',
                    desc: 'Recibe los datos bancarios oficiales de Farmacias Vertical junto a tu folio de orden.',
                    enabled: true,
                  },
                  {
                    code: 'PAYMENT_LINK' as const,
                    title: 'Link de pago tarjetas (Débito / Crédito)',
                    desc: 'Nuestro equipo te envía el enlace de pago electrónico verificado por WhatsApp.',
                    enabled: true,
                  },
                  {
                    code: 'PAY_AT_COUNTER' as const,
                    title: 'Pago presencial al retirar en mesón',
                    desc: 'Disponible exclusivamente seleccionando Retiro en Mesón.',
                    enabled: deliveryMethod === 'STORE_PICKUP',
                  },
                ] as const
              )
                .filter((p) => p.enabled)
                .map((p) => (
                  <label
                    key={p.code}
                    className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border p-3.5 transition-colors ${
                      paymentMethod === p.code
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-surface-muted/40'
                    }`}
                  >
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
                  </label>
                ))}
            </div>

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

        {/* Columna derecha: Resumen del Carro y Confirmación */}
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
              <div className="flex justify-between">
                <dt className="text-ink-muted">
                  {deliveryMethod === 'STORE_PICKUP'
                    ? 'Retiro en mesón'
                    : deliveryMethod === 'LOCAL_DELIVERY'
                      ? 'Despacho RM'
                      : `Envío ${COURIER_LABELS[courierPartner]}`}
                </dt>
                <dd className="text-primary font-mono font-semibold">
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
              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Generando orden...' : 'Confirmar pedido y generar orden'}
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
                Productos originales respaldados por Dirección Técnica Químico Farmacéutica y
                boleta electrónica SII en Chile.
              </span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
