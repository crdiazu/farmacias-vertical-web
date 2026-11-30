import type { Metadata } from 'next';
import { BriefView } from '@/components/brief/BriefView';

export const metadata: Metadata = {
  title: {
    absolute: 'Brief de Inicio de Proyecto — Farmacias Vertical',
  },
  description:
    'Formulario ejecutivo de puesta en marcha para Paulina Albarrán y Giordan Miranda (Etapa 1 + preparación ISP/GOLAN).',
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    url: '/brief',
    siteName: 'MarketingCloud Chile · Farmacias Vertical',
    title: 'Brief de Inicio (Kickoff) — Farmacias Vertical',
    description:
      'Formulario práctico de levantamiento para Paulina Albarrán y Giordan Miranda: correos, dominio, despacho, catálogo e ISP.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Brief de Inicio (Kickoff) — Farmacias Vertical',
    description:
      'Formulario práctico de levantamiento para Paulina Albarrán y Giordan Miranda: correos, dominio, despacho, catálogo e ISP.',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function BriefPage() {
  return <BriefView />;
}
