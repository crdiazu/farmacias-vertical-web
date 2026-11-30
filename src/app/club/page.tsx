'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRut, validateRut } from '@/lib/chile/rut';

export default function ClubVerticalPage() {
  const [name, setName] = React.useState('');
  const [rut, setRut] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('+56 9 ');
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 3) {
      setError('Ingresa tu nombre y apellido.');
      return;
    }
    if (!validateRut(rut)) {
      setError('El RUT ingresado no tiene un dígito verificador válido.');
      return;
    }
    if (!email.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (phone.replace(/[^0-9]/g, '').length < 8) {
      setError('Ingresa un número de celular chileno válido (ej. +56 9 1234 5678).');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="border-border bg-surface rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h1 className="font-display text-ink text-3xl font-extrabold tracking-tight">
          Inscríbete gratis en el Club Bienestar Vertical
        </h1>
        <p className="text-ink-muted mt-2 text-sm leading-relaxed">
          Accede con tu RUT a beneficios permanentes, precios que alivian en dermocosmética,
          cuidado capilar y vitaminas, y recordatorios de reposición familiar.
        </p>

        {submitted ? (
          <div className="border-primary/30 bg-primary/5 mt-6 space-y-4 rounded-lg border p-5">
            <div>
              <p className="font-display text-primary flex items-center gap-2 text-base font-bold">
                <CheckCircle2 className="h-5 w-5" />
                ¡Inscripción registrada para RUT {formatRut(rut)}!
              </p>
              <p className="text-ink-muted mt-1 text-sm">
                Ya puedes comprar online indicando tu RUT en el checkout o mencionarlo en nuestro
                mesón presencial para aplicar tus beneficios vigentes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/c/dermocosmetica" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                Explorar catálogo con beneficios
              </Link>
              <Link href="/checkout" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Ir a mi carro
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="club-name" className="text-ink block text-xs font-bold">
                Nombre completo
              </label>
              <Input
                id="club-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Daniela Contreras"
                required
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="club-rut" className="text-ink block text-xs font-bold">
                RUT chileno
              </label>
              <Input
                id="club-rut"
                value={rut}
                onChange={(e) => setRut(formatRut(e.target.value))}
                placeholder="12.345.678-5"
                required
                className="mt-1 font-mono"
              />
            </div>

            <div>
              <label htmlFor="club-email" className="text-ink block text-xs font-bold">
                Correo electrónico
              </label>
              <Input
                id="club-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.cl"
                required
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="club-phone" className="text-ink block text-xs font-bold">
                WhatsApp / Celular
              </label>
              <Input
                id="club-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+56 9 8765 4321"
                required
                className="mt-1 font-mono"
              />
            </div>

            {error ? <p className="text-promo text-xs font-semibold">{error}</p> : null}

            <Button type="submit" size="lg" className="w-full">
              Activar mi inscripción gratuita
            </Button>

            <p className="text-ink-muted flex items-center gap-1.5 text-xs">
              <ShieldCheck className="text-primary h-4 w-4 shrink-0" />
              Resguardo confidencial de tus datos conforme a la Ley N° 19.628.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
