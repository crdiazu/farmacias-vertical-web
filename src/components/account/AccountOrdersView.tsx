'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  MessageCircle,
  Package,
  RotateCcw,
  ShoppingBag,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import {
  CUSTOMER_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
} from '@/components/checkout/CheckoutView';
import { Button, buttonVariants } from '@/components/ui/button';
import { formatClp } from '@/lib/chile/format';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';

interface AccountOrdersViewProps {
  whatsappNumber: string;
}

export function AccountOrdersView({ whatsappNumber }: AccountOrdersViewProps) {
  const { addItem } = useCart();
  const [orders, setOrders] = React.useState<SavedOrderRecord[]>([]);
  const [customerName, setCustomerName] = React.useState<string | null>(null);
  const [customerRut, setCustomerRut] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    try {
      const rawOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (rawOrders) {
        const parsed = JSON.parse(rawOrders) as SavedOrderRecord[];
        if (Array.isArray(parsed)) {
          setOrders(parsed);
        }
      }
      const rawProfile = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (rawProfile) {
        const parsedProfile = JSON.parse(rawProfile) as {
          customerName?: string;
          customerRut?: string;
        };
        if (parsedProfile.customerName) setCustomerName(parsedProfile.customerName);
        if (parsedProfile.customerRut) setCustomerRut(parsedProfile.customerRut);
      }
    } catch {
      // Ignore localStorage errors
    } finally {
      setLoaded(true);
    }
  }, []);

  const handleRepeatOrder = (order: SavedOrderRecord) => {
    for (const item of order.items) {
      addItem(
        {
          variantId: item.variantId,
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          variantLabel: item.variantLabel,
          brandName: item.brandName,
          priceClp: item.unitPriceClp,
          imageUrl: item.imageUrl,
          maxQty: 10,
          saleCondition: item.saleCondition,
        },
        item.quantity,
      );
    }
  };

  const handleClearHistory = () => {
    try {
      window.localStorage.removeItem(ORDERS_STORAGE_KEY);
      setOrders([]);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-ink text-2xl font-extrabold sm:text-3xl">
                Mi Cuenta y Mis Pedidos
              </h1>
              <p className="text-ink-muted mt-1 text-sm">
                {customerName
                  ? `Bienvenido(a), ${customerName}${customerRut ? ` · RUT ${customerRut}` : ''}`
                  : 'Revisa el historial de pedidos realizados desde este dispositivo, reenvía por WhatsApp o repite tu compra en un clic.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/club" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              Club Bienestar Vertical
            </Link>
            <Link href="/c/dermocosmetica" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
              Ir al catálogo
            </Link>
          </div>
        </div>

        {!loaded ? (
          <p className="text-ink-muted py-10 text-center text-sm">Cargando pedidos...</p>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center">
            <ShoppingBag className="text-ink-muted/40 mx-auto h-12 w-12" />
            <h2 className="font-display text-ink mt-3 text-lg font-bold">
              Aún no tienes pedidos registrados aquí
            </h2>
            <p className="text-ink-muted mx-auto mt-1 max-w-md text-sm">
              Cuando confirmes una compra en el checkout, tu comprobante y enlace de seguimiento por
              WhatsApp quedarán guardados automáticamente en esta sección.
            </p>
            <div className="mt-6">
              <Link href="/" className={buttonVariants({ variant: 'primary' })}>
                Explorar productos disponibles
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-ink flex items-center gap-2 text-base font-bold">
                <Package className="text-primary h-4 w-4" />
                Pedidos recientes ({orders.length})
              </h2>
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-ink-muted hover:text-promo inline-flex items-center gap-1 text-xs font-semibold"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Limpiar historial local
              </button>
            </div>

            {orders.map((order) => {
              const wspHref = buildWhatsAppUrl(whatsappNumber, buildWhatsAppOrderMessage(order));
              return (
                <article
                  key={order.orderNumber}
                  className="border-border bg-surface-muted/30 rounded-[var(--radius-card)] border p-5"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-ink font-mono text-sm font-extrabold">
                          {order.orderNumber}
                        </span>
                        <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                          {DELIVERY_METHOD_LABELS[order.deliveryMethod]}
                        </span>
                        {order.paymentStatus === 'AUTHORIZED' ? (
                          <span className="bg-emerald-600/10 text-emerald-700 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold">
                            PAGADO · AUT {order.authorizationCode ?? 'OK'}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-ink-muted mt-1 text-xs">
                        {new Date(order.createdAt).toLocaleString('es-CL')} ·{' '}
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-ink-muted block text-[11px]">Total pedido</span>
                      <span className="text-ink font-mono text-lg font-extrabold">
                        {formatClp(order.totalClp)}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1 text-xs">
                    {order.items.map((item) => (
                      <li key={item.variantId} className="flex justify-between gap-2">
                        <span className="text-ink">
                          <strong className="font-mono">{item.quantity}x</strong> {item.name} (
                          {item.variantLabel})
                        </span>
                        <span className="text-ink-muted font-mono">
                          {formatClp(item.unitPriceClp * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap gap-2 pt-2">
                    <a
                      href={wspHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: 'primary', size: 'sm' })}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Reenviar por WhatsApp
                    </a>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRepeatOrder(order)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Repetir compra
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
