import Link from 'next/link';
import { ShieldCheck, Truck, Store } from 'lucide-react';

export function AnnouncementBar() {
  return (
    <div className="bg-ink text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex items-center gap-4 overflow-x-auto">
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Truck className="text-brand-cyan h-3.5 w-3.5" />
            Precios que alivian · Envíos Starken y Blue Express a todo Chile
          </span>
          <span className="hidden shrink-0 items-center gap-1.5 md:inline-flex">
            <Store className="text-brand-cyan h-3.5 w-3.5" />
            Retiro sin costo en mesón Farmacias Vertical
          </span>
        </div>
        <Link
          href="/legal/informacion-reglamentaria"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-200 hover:text-white hover:underline"
        >
          <ShieldCheck className="text-brand-cyan h-3.5 w-3.5" />
          Acreditación ISP en curso · Normativa DS 466
        </Link>
      </div>
    </div>
  );
}
