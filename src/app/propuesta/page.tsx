import type { Metadata } from 'next';
import { ProposalView } from '@/components/proposal/ProposalView';

export const metadata: Metadata = {
  title: {
    absolute: 'Propuesta E-Commerce & ISP — Farmacias Vertical',
  },
  description:
    'Para Paulina Albarrán y Giordan Miranda: plan en 2 etapas, maqueta en vivo, flujo GOLAN/Webpay y brief.',
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    url: '/propuesta',
    siteName: 'MarketingCloud Chile · Farmacias Vertical',
    title: 'Propuesta E-Commerce & ISP — Farmacias Vertical',
    description:
      'Para Paulina Albarrán y Giordan Miranda: plan en 2 etapas, maqueta en vivo, flujo GOLAN/Webpay y brief.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Propuesta E-Commerce & ISP — Farmacias Vertical',
    description:
      'Para Paulina Albarrán y Giordan Miranda: plan en 2 etapas, maqueta en vivo, flujo GOLAN/Webpay y brief.',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function PropuestaPage() {
  return <ProposalView />;
}
