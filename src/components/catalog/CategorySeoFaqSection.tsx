import Link from 'next/link';
import { CheckCircle2, MapPin, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { AccordionItem } from '@/components/ui/accordion';
import type { CategoryEditorialContent } from '@/lib/seo/category-editorial';

interface CategorySeoFaqSectionProps {
  editorial: CategoryEditorialContent;
  categoryName: string;
  whatsappNumber: string;
}

export function CategorySeoFaqSection({
  editorial,
  categoryName,
  whatsappNumber,
}: CategorySeoFaqSectionProps) {
  const sanitizedWsp = whatsappNumber.replace(/[^0-9]/g, '') || '56949438288';
  const wspAdvisorHref = `https://wa.me/${sanitizedWsp}?text=${encodeURIComponent(
    `Hola Farmacias Vertical, necesito orientación para elegir productos de la categoría ${categoryName}.`,
  )}`;

  return (
    <section
      aria-labelledby="guia-seo-categoria"
      className="border-border mt-16 space-y-10 border-t pt-12"
    >
      {/* Bloque Editorial Principal: Para qué sirven + Activos + Por qué comprar + GEO Chile */}
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8 lg:p-10">
        <div className="max-w-3xl">
          <h2
            id="guia-seo-categoria"
            className="font-display text-ink text-2xl font-extrabold tracking-tight text-balance sm:text-3xl"
          >
            {editorial.heading}
          </h2>
          <p className="text-ink-muted mt-3 text-base leading-relaxed">{editorial.leadSummary}</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Columna izquierda: Explicación técnica y modo de uso */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h3 className="font-display text-ink flex items-center gap-2 text-lg font-bold">
                <Sparkles className="text-primary h-5 w-5 shrink-0" />
                {editorial.whatTheyDoTitle}
              </h3>
              <div className="text-ink-muted mt-3 space-y-3 text-sm leading-relaxed">
                {editorial.whatTheyDoParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-ink text-base font-bold">
                Ingredientes y tecnologías clave en esta categoría
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {editorial.keyActives.map((active) => (
                  <div
                    key={active.name}
                    className="border-border bg-surface-muted/50 rounded-[var(--radius-control)] border p-3.5"
                  >
                    <p className="text-ink text-xs font-bold">{active.name}</p>
                    <p className="text-ink-muted mt-1 text-xs leading-relaxed">{active.benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Columna derecha: Por qué comprar en Farmacias Vertical + Cobertura GEO */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="border-border bg-surface-muted/40 rounded-[var(--radius-card)] border p-5">
              <h3 className="font-display text-ink flex items-center gap-2 text-base font-bold">
                <ShieldCheck className="text-primary h-5 w-5 shrink-0" />
                ¿Por qué comprar {categoryName} en Farmacias Vertical?
              </h3>
              <ul className="mt-4 space-y-3.5">
                {editorial.whyBuyBullets.map((item) => (
                  <li key={item.title} className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <CheckCircle2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <strong className="text-ink block font-bold">{item.title}</strong>
                      <span className="text-ink-muted">{item.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-border bg-surface rounded-[var(--radius-card)] border p-5">
              <h3 className="font-display text-ink flex items-center gap-2 text-sm font-bold">
                <Truck className="text-secondary h-4 w-4 shrink-0" />
                Cobertura nacional Starken y Blue Express
              </h3>
              <p className="text-ink-muted mt-2 text-xs leading-relaxed">
                {editorial.geoCoverageParagraph}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="border-border bg-surface-muted text-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold">
                  <MapPin className="text-primary h-3.5 w-3.5" />
                  16 Regiones de Chile
                </span>
                <Link
                  href={wspAdvisorHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary-hover inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Pedir asesoría por WhatsApp
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bloque de 10 Preguntas Frecuentes orientadas a decisión de compra (SEO + GEO AEO) */}
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-ink text-xl font-extrabold tracking-tight text-balance sm:text-2xl">
              Preguntas frecuentes sobre {categoryName} (10 respuestas clave antes de comprar)
            </h2>
            <p className="text-ink-muted mt-1.5 text-sm">
              Resolvemos tus dudas sobre eficacia, autenticidad, precios, medios de pago y despacho
              a domicilio en todo Chile.
            </p>
          </div>
          <Link
            href="/checkout"
            className="text-secondary hover:text-primary shrink-0 text-sm font-bold"
          >
            Ir a finalizar pedido →
          </Link>
        </div>

        <div className="mt-2 divide-y divide-border">
          {editorial.faqs.map((faq, idx) => {
            const numLabel = String(idx + 1).padStart(2, '0');
            return (
              <AccordionItem
                key={faq.question}
                title={`${numLabel}. ${faq.question}`}
                defaultOpen={idx === 0}
                className="border-b-0"
              >
                <p className="text-ink-muted pl-7 text-sm leading-relaxed">{faq.answer}</p>
              </AccordionItem>
            );
          })}
        </div>
      </div>
    </section>
  );
}
