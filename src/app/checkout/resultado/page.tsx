import type { Metadata } from 'next';
import { PaymentResultView } from '@/components/checkout/PaymentResultView';
import { getAppConfig } from '@/lib/config/env';

export const metadata: Metadata = {
  title: 'Resultado del Pago Electrónico',
  robots: { index: false, follow: false },
};

interface ResultadoPageProps {
  searchParams: Promise<{
    status?: string;
    provider?: string;
    order?: string;
    amount?: string;
    authCode?: string;
    cardLast4?: string;
    payType?: string;
    installments?: string;
  }>;
}

export default async function CheckoutResultadoPage({ searchParams }: ResultadoPageProps) {
  const sp = await searchParams;
  const config = getAppConfig();

  return (
    <PaymentResultView
      status={sp.status ?? 'error'}
      provider={sp.provider ?? 'WEBPAY_PLUS'}
      orderNumber={sp.order ?? ''}
      amountClp={Number(sp.amount) || 0}
      authCode={sp.authCode}
      cardLast4={sp.cardLast4}
      payType={sp.payType}
      installments={sp.installments}
      whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
    />
  );
}
