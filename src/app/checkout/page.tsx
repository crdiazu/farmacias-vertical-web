import type { Metadata } from 'next';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { getAppConfig } from '@/lib/config/env';

export const metadata: Metadata = {
  title: 'Finalizar Compra y Despacho Nacional',
  description:
    'Completa tu pedido online en Farmacias Vertical con retiro gratis en mesón, despacho RM o envío a las 16 regiones por Starken y Blue Express.',
};

export default function CheckoutPage() {
  const config = getAppConfig();
  return <CheckoutView whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER} />;
}
