'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShieldCheck, MessageCircle, ArrowRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

interface HeroSlide {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'slide-dermo',
    title: 'Precios que alivian, con despacho rápido donde estés.',
    description:
      'Dermocosmética, higiene, cuidado capilar y bienestar disponibles hoy con retiro en mesón o envío por Starken y Blue Express a comunas con o sin farmacia.',
    ctaLabel: 'Explorar Dermocosmética',
    ctaHref: '/c/dermocosmetica',
    imageUrl: '/placeholders/hero-dermo.svg',
  },
  {
    id: 'slide-bienestar',
    title: 'Bienestar cotidiano con respaldo farmacéutico real.',
    description:
      'Catálogo conectado con stock actualizado en CLP, orientación profesional y cobertura nacional de última milla.',
    ctaLabel: 'Ver Vitaminas y Bienestar',
    ctaHref: '/c/vitaminas-bienestar',
    imageUrl: '/placeholders/hero-bienestar.svg',
  },
  {
    id: 'slide-programas',
    title: 'Beneficios para vecinos y convenios locales con tu RUT.',
    description:
      'Inscríbete en el Club Vertical y accede a descuentos preferenciales en reposición mensual y cuidado familiar.',
    ctaLabel: 'Conocer Club Vertical',
    ctaHref: '/club',
    imageUrl: '/placeholders/hero-isp.svg',
  },
];

interface HeroSlideshowProps {
  whatsappNumber: string;
}

export function HeroSlideshow({ whatsappNumber }: HeroSlideshowProps) {
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  const currentSlide = SLIDES[active] ?? SLIDES[0]!;
  const sanitized = whatsappNumber.replace(/[^0-9]/g, '');
  const wspHref =
    sanitized && sanitized !== '56900000000'
      ? `https://wa.me/${sanitized}?text=${encodeURIComponent(
          'Hola Farmacias Vertical, quisiera consultar disponibilidad de un medicamento en mesón.',
        )}`
      : '/c/medicamentos';

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="bg-ink relative overflow-hidden rounded-[var(--radius-card)] text-white shadow-lg lg:col-span-8">
          <div className="relative min-h-[320px] sm:min-h-[360px]">
            <Image
              src={currentSlide.imageUrl}
              alt={currentSlide.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
            <div className="relative z-10 flex h-full min-h-[320px] max-w-xl flex-col justify-between p-6 sm:min-h-[360px] sm:p-9">
              <div className="pt-1">
                <h1 className="font-display text-2xl leading-[1.15] font-extrabold tracking-tight sm:text-4xl">
                  {currentSlide.title}
                </h1>
                <p className="mt-3.5 max-w-[54ch] text-sm leading-relaxed text-slate-200 sm:text-base">
                  {currentSlide.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={currentSlide.ctaHref}
                  className={buttonVariants({
                    variant: 'primary',
                    size: 'lg',
                    className: 'bg-brand-cyan text-ink font-bold shadow-sm hover:bg-[#3aa0ae]',
                  })}
                >
                  {currentSlide.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Banner anterior"
                    onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                    className="rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Diapositivas"
                  >
                    {SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === active}
                        aria-label={`Ir a banner ${idx + 1}`}
                        onClick={() => setActive(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === active ? 'bg-brand-cyan w-6' : 'w-2 bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Banner siguiente"
                    onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
                    className="rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside
          id="atencion-meson"
          className="border-border bg-surface flex flex-col justify-between rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] lg:col-span-4"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-ink text-xl leading-snug font-extrabold">
                Medicamentos disponibles en mesón presencial
              </h2>
              <span
                className="bg-isp/10 text-isp shrink-0 rounded-lg p-2"
                title="Habilitación ISP en curso"
              >
                <ShieldCheck className="h-5 w-5" />
              </span>
            </div>
            <p className="text-ink-muted mt-2.5 text-sm leading-relaxed">
              Hoy compras online toda nuestra línea de{' '}
              <strong className="text-ink">dermocosmética, cuidado personal y bienestar</strong>. El
              expendio web de medicamentos se encuentra en proceso de habilitación ante el ISP (DS N°
              466 / Decreto N° 58).
            </p>
          </div>

          <div className="border-border mt-5 space-y-2.5 border-t pt-4">
            <Link
              href={wspHref}
              target={wspHref.startsWith('http') ? '_blank' : undefined}
              rel={wspHref.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full' })}
            >
              <MessageCircle className="h-4 w-4" />
              Consultar fármaco en mesón
            </Link>
            <Link
              href="/subir-receta"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full' })}
            >
              Flujo de carga de receta (Preview)
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
