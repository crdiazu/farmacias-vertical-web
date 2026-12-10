'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Clock,
  ExternalLink,
  Instagram,
  MailCheck,
  MapPin,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Footer() {
  const [email, setEmail] = React.useState('');
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string };
      setStatusMsg(
        data.message ?? 'Revisa tu correo para confirmar tu suscripción (doble opt-in).',
      );
      if (res.ok) setEmail('');
    } catch {
      setStatusMsg('No pudimos procesar la solicitud en este momento.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="atencion-meson" className="border-border bg-ink mt-16 border-t text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300">
              <strong>Precios que alivian.</strong> Farmacia independiente en La Reina y Peñalolén
              con dermocosmética original, cuidado personal, bienestar y atención farmacéutica
              cercana.
            </p>
            <div className="space-y-2 rounded-lg border border-slate-700 bg-slate-900/60 p-3.5 text-xs text-slate-300">
              <p className="flex items-start gap-1.5 font-semibold text-white">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span>
                  Local 1 (La Reina): Av. Alcalde Fernando Castillo Velasco 8509, Local 6A
                </span>
              </p>
              <p className="flex items-start gap-1.5 font-semibold text-white">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span>Local 2 (Peñalolén): Río Claro 1450, Local 5</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span>
                  Lun–Sáb 09:00 a 21:00 hrs
                  <br />
                  Domingo 11:00 a 18:00 hrs
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                <a
                  href="tel:+56948078623"
                  className="font-mono font-semibold text-white hover:underline"
                >
                  +56 9 4807 8623
                </a>
                <span className="text-slate-400">· contacto@farmaciasvertical.cl</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Retiro gratuito en mesón (48 hrs) · Getnet Santander y tarjetas
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Av.+Alcalde+Fernando+Castillo+Velasco+8509+La+Reina"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:underline"
                >
                  Mapa La Reina
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=R%C3%ADo+Claro+1450+Local+5+Pe%C3%B1alol%C3%A9n"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:underline"
                >
                  Mapa Peñalolén
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://www.instagram.com/farmaciasvertical/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:underline"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  @farmaciasvertical
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Categorías y Servicios
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/c/dermocosmetica" className="hover:text-white">
                  Dermocosmética Clínica
                </Link>
              </li>
              <li>
                <Link href="/c/dermocosmetica/rostro/antiedad" className="hover:text-white">
                  Antiedad y Firmeza Facial
                </Link>
              </li>
              <li>
                <Link href="/c/cuidado-capilar" className="hover:text-white">
                  Cuidado Capilar
                </Link>
              </li>
              <li>
                <Link href="/c/cuidado-personal" className="hover:text-white">
                  Cuidado Personal e Insumos
                </Link>
              </li>
              <li>
                <Link href="/c/vitaminas-bienestar" className="hover:text-white">
                  Vitaminas y Bienestar
                </Link>
              </li>
              <li>
                <Link href="/club" className="hover:text-white">
                  Club Bienestar Vertical (RUT)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Marco Normativo ISP &amp; Ayuda
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/legal/informacion-reglamentaria" className="hover:text-white">
                  Información Reglamentaria (DS 466 / DS 3)
                </Link>
              </li>
              <li>
                <Link href="/legal/privacidad" className="hover:text-white">
                  Política de Privacidad y Datos
                </Link>
              </li>
              <li>
                <Link href="/legal/terminos" className="hover:text-white">
                  Términos, Cambios y Devoluciones
                </Link>
              </li>
              <li>
                <Link href="/legal/libro-reclamos" className="hover:text-white">
                  Libro de Reclamos y Consultas QF
                </Link>
              </li>
              <li className="pt-1">
                <a
                  href="https://www.bcn.cl/leychile/navegar?idNorma=13613"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                >
                  Decreto Supremo N° 466 (BCN)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.bcn.cl/leychile/navegar?idNorma=1026879"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                >
                  Decreto Supremo N° 3 (BCN)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>

            <div className="rounded-lg border border-sky-800 bg-sky-950/60 p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-sky-200">
                <PhoneCall className="h-3.5 w-3.5" />
                Fono Emergencias Toxicológicas
              </p>
              <p className="mt-1 text-slate-200">
                CITUC: <strong className="font-mono">+56 2 2635 3800</strong>
              </p>
              <p className="text-slate-300">
                Salud Responde: <strong className="font-mono">600 360 7777</strong>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Novedades y Beneficios
            </h4>
            <p className="text-xs text-slate-300">
              Recibe promociones de dermocuidado, vitaminas y reposición familiar en tu correo.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.cl"
                aria-label="Correo electrónico para newsletter"
                className="border-slate-700 bg-slate-900 text-white placeholder:text-slate-400"
              />
              <Button type="submit" disabled={submitting} className="w-full" size="sm">
                <MailCheck className="h-4 w-4" />
                {submitting ? 'Enviando...' : 'Suscribirme'}
              </Button>
            </form>
            {statusMsg ? <p className="text-xs text-emerald-300">{statusMsg}</p> : null}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
            <p>
              <strong>Transparencia Regulatoria ISP:</strong> Farmaceutica Paulina Soraya Paz
              Albarrán Araneda EIRL (RUT 76.898.101-9). Venta online habilitada para dermocosmética,
              higiene y bienestar. La dispensación de medicamentos se realiza exclusivamente en
              nuestros mesones presenciales de La Reina y Peñalolén, conforme al Decreto Supremo N°
              466.
            </p>
          </div>
          <p className="shrink-0">© {new Date().getFullYear()} Farmacias Vertical · Chile</p>
        </div>
      </div>
    </footer>
  );
}
