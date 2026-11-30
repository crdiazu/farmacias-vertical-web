import { ShieldCheck, Truck, Store, Stethoscope } from 'lucide-react';

const BENEFITS = [
  {
    icon: Store,
    title: 'Farmacia física establecida',
    desc: 'Retiro gratis en mesón y respaldo de establecimiento sanitario real.',
  },
  {
    icon: Truck,
    title: 'Última milla Starken y Blue Express',
    desc: 'Llegamos a tu comuna y a localidades de todo Chile donde no hay farmacia.',
  },
  {
    icon: Stethoscope,
    title: 'Orientación farmacéutica',
    desc: 'Revisión profesional de recetas y consultas directas con Químico Farmacéutico.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparencia normativa ISP',
    desc: 'Resguardo estricto y cumplimiento Decreto Supremo 466 / Decreto 58.',
  },
];

export function TrustBar() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6" aria-label="Compromisos de servicio">
      <div className="border-border bg-surface divide-border grid divide-y overflow-hidden rounded-[var(--radius-card)] border shadow-[var(--shadow-card)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3.5 p-5">
              <div className="bg-surface-muted text-primary shrink-0 rounded-lg p-2.5">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-ink text-sm font-bold">{item.title}</h2>
                <p className="text-ink-muted mt-1 text-xs leading-relaxed">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
