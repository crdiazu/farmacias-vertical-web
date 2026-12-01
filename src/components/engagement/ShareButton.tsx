'use client';

import * as React from 'react';
import { Check, Link2, Mail, MessageCircle, Share2, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShareButtonProps {
  title?: string;
  text?: string;
  url?: string;
  label?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'icon';
  align?: 'left' | 'right';
  className?: string;
}

export function ShareButton({
  title,
  text,
  url,
  label = 'Compartir',
  variant = 'outline',
  align = 'right',
  className,
}: ShareButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [canNativeShare, setCanNativeShare] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanNativeShare(true);
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const resolveShareData = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const currentHref = typeof window !== 'undefined' ? window.location.href : '';
    const resolvedUrl = url
      ? url.startsWith('http')
        ? url
        : `${origin}${url.startsWith('/') ? '' : '/'}${url}`
      : currentHref;

    const resolvedTitle =
      title ||
      (typeof document !== 'undefined' ? document.title : 'Farmacias Vertical — Precios que alivian');
    const resolvedText =
      text || `${resolvedTitle} · Disponible en Farmacias Vertical Chile`;

    return { resolvedUrl, resolvedTitle, resolvedText };
  };

  const handleTriggerClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    // En pantallas móviles táctiles usamos directamente el menú nativo del teléfono si existe
    const isMobileViewport =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;
    if (isMobileViewport && canNativeShare) {
      const { resolvedUrl, resolvedTitle, resolvedText } = resolveShareData();
      try {
        await navigator.share({
          title: resolvedTitle,
          text: resolvedText,
          url: resolvedUrl,
        });
        return;
      } catch {
        // Si el usuario cancela, no hacer nada; si falla, abrir menú propio
      }
    }

    setOpen((prev) => !prev);
  };

  const handleCopyLink = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const { resolvedUrl } = resolveShareData();
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1400);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleNativeShareClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const { resolvedUrl, resolvedTitle, resolvedText } = resolveShareData();
    try {
      await navigator.share({
        title: resolvedTitle,
        text: resolvedText,
        url: resolvedUrl,
      });
      setOpen(false);
    } catch {
      // Ignore user abort
    }
  };

  const { resolvedUrl, resolvedTitle, resolvedText } = resolveShareData();
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${resolvedText}\n${resolvedUrl}`,
  )}`;
  const facebookShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    resolvedUrl,
  )}`;
  const mailShareHref = `mailto:?subject=${encodeURIComponent(
    resolvedTitle,
  )}&body=${encodeURIComponent(`${resolvedText}\n\n${resolvedUrl}`)}`;

  const buttonStyles =
    variant === 'icon'
      ? 'border-border bg-surface/95 text-ink hover:border-primary hover:text-primary inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-colors'
      : variant === 'ghost'
        ? 'text-ink hover:bg-surface-muted inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold transition-colors'
        : variant === 'default'
          ? 'bg-primary hover:bg-primary-hover inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] px-4 text-xs font-bold text-white transition-colors'
          : 'border-border bg-surface text-ink hover:bg-surface-muted hover:border-primary/40 inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 text-xs font-semibold transition-colors';

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block', className)}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        title={label}
        onClick={handleTriggerClick}
        className={buttonStyles}
      >
        <Share2 className="h-4 w-4 shrink-0" />
        {variant !== 'icon' ? <span>{label}</span> : null}
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            'border-border bg-surface absolute z-50 mt-2 w-56 rounded-[var(--radius-card)] border p-1.5 shadow-lg',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          <a
            role="menuitem"
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="text-ink hover:bg-surface-muted flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors"
          >
            <MessageCircle className="text-primary h-4 w-4 shrink-0" />
            Enviar por WhatsApp
          </a>

          <button
            type="button"
            role="menuitem"
            onClick={handleCopyLink}
            className="text-ink hover:bg-surface-muted flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="text-emerald-700">¡Enlace copiado!</span>
              </>
            ) : (
              <>
                <Link2 className="text-secondary h-4 w-4 shrink-0" />
                <span>Copiar enlace directo</span>
              </>
            )}
          </button>

          <a
            role="menuitem"
            href={facebookShareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="text-ink hover:bg-surface-muted flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors"
          >
            <Share2 className="text-ink-muted h-4 w-4 shrink-0" />
            Compartir en Facebook
          </a>

          <a
            role="menuitem"
            href={mailShareHref}
            onClick={() => setOpen(false)}
            className="text-ink hover:bg-surface-muted flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors"
          >
            <Mail className="text-ink-muted h-4 w-4 shrink-0" />
            Enviar por correo
          </a>

          {canNativeShare ? (
            <button
              type="button"
              role="menuitem"
              onClick={handleNativeShareClick}
              className="border-border text-ink-muted hover:bg-surface-muted hover:text-ink mt-1 flex w-full items-center gap-2.5 border-t px-3 py-2 text-left text-xs font-medium transition-colors"
            >
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              Más aplicaciones...
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
