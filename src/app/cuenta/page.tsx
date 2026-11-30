import type { Metadata } from 'next';
import { AccountOrdersView } from '@/components/account/AccountOrdersView';
import { getAppConfig } from '@/lib/config/env';

export const metadata: Metadata = {
  title: 'Mi Cuenta y Mis Pedidos',
  description:
    'Consulta tus pedidos realizados en Farmacias Vertical, reenvía tu orden por WhatsApp o repite tu compra frecuente.',
};

export default function CuentaPage() {
  const config = getAppConfig();
  return <AccountOrdersView whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER} />;
}
