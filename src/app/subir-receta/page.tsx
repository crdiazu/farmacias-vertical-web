import Link from 'next/link';
import { Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { getAppConfig } from '@/lib/config/env';
import { buildWhatsAppUrl } from '@/lib/orders/whatsapp-order';

export default function SubirRecetaPage() {
  const config = getAppConfig();
  const wspRxHref = buildWhatsAppUrl(
    config.NEXT_PUBLIC_WHATSAPP_NUMBER,
    'Hola Farmacias Vertical, quiero enviar la foto de una receta médica para consultar disponibilidad y retiro en mesón.',
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h1 className="font-display text-ink text-3xl font-extrabold tracking-tight">
          Revisión farmacéutica de documento o receta médica
        </h1>
        <p className="text-ink-muted mt-2 text-sm leading-relaxed">
          Adelanta la consulta de disponibilidad, vigencia y alternativas bioequivalentes con
          nuestra Dirección Técnica Químico Farmacéutica antes de acercarte al mesón presencial.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border-border bg-surface-muted/50 rounded-lg border p-4 text-xs">
            <p className="text-ink flex items-center gap-1.5 font-bold">
              <Lock className="text-primary h-4 w-4" />
              Resguardo confidencial de datos de salud
            </p>
            <p className="text-ink-muted mt-1 leading-relaxed">
              Tus recetas son revisadas únicamente por personal farmacéutico autorizado conforme a
              la Ley N° 20.584 de Derechos y Deberes de los Pacientes.
            </p>
          </div>
          <div className="border-border bg-surface-muted/50 rounded-lg border p-4 text-xs">
            <p className="text-ink flex items-center gap-1.5 font-bold">
              <ShieldCheck className="text-isp h-4 w-4" />
              Normativa sanitaria DS N° 466 ISP
            </p>
            <p className="text-ink-muted mt-1 leading-relaxed">
              Los medicamentos con Receta Simple o Receta Retenida se dispensan en nuestro mesón
              presencial presentando el documento correspondiente.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={wspRxHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'primary', size: 'lg' })}
          >
            <MessageCircle className="h-4 w-4" />
            Enviar receta al Químico Farmacéutico por WhatsApp
          </a>
          <Link href="/c/medicamentos" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Ver orientación de mesón
          </Link>
        </div>
      </div>
    </div>
  );
}
