import type { Metadata } from 'next';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { getAppConfig } from '@/lib/config/env';
import { isFlowConfigured } from '@/lib/payments/flow';

export const metadata: Metadata = {
  title: 'Finalizar Compra con Webpay Plus y Despacho Nacional',
  description:
    'Paga seguro con Transbank Webpay Plus, transferencia o retiro en mesón, con despacho a las 16 regiones de Chile por Starken y Blue Express.',
};

export default function CheckoutPage() {
  const config = getAppConfig();
  return (
    <CheckoutView
      whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
      paymentGatewayEnv={config.PAYMENT_GATEWAY_ENV}
      flowEnabled={isFlowConfigured()}
    />
  );
}
