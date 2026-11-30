import Image from 'next/image';
import Link from 'next/link';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  href?: string;
}

export function BrandLogo({ variant = 'light', href = '/' }: BrandLogoProps) {
  const src =
    variant === 'dark'
      ? '/brand/logo-farmacias-vertical-dark.png'
      : '/brand/logo-farmacias-vertical.png';

  return (
    <Link
      href={href}
      className="focus-visible:outline-primary inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
      aria-label="Farmacias Vertical — Precios que alivian"
    >
      <Image
        src={src}
        alt="Farmacias Vertical — Precios que alivian"
        width={178}
        height={60}
        priority
        unoptimized
        className="h-11 w-auto object-contain sm:h-12"
      />
    </Link>
  );
}
