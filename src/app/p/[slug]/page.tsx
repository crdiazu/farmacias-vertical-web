import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  ShieldAlert,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { AddToCartSingle } from '@/components/catalog/AddToCartSingle';
import { ProductCard } from '@/components/catalog/ProductCard';
import { ShareButton } from '@/components/engagement/ShareButton';
import { JsonLd } from '@/components/seo/JsonLd';
import { AccordionItem } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { calculateDiscountPercent, formatClp } from '@/lib/chile/format';
import { getAppConfig } from '@/lib/config/env';
import { buildWhatsAppUrl } from '@/lib/orders/whatsapp-order';
import { canAddToCartOnline } from '@/lib/regulatory/isp';
import { getCatalogRepository } from '@/lib/repositories';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const repo = getCatalogRepository();
  const product = await repo.getProductBySlug(slug);

  if (!product) {
    return { title: 'Producto no encontrado' };
  }

  const priceFormatted = formatClp(product.defaultVariant.priceClp);
  const brandLabel = product.brand?.name ? `${product.brand.name} · ` : '';
  const metaTitle = `${product.name} — ${priceFormatted} en Chile`;
  const metaDescription = `${product.description.slice(0, 155)} Compra en Farmacias Vertical (${priceFormatted} CLP) con retiro gratis en Peñalolén o envío Starken y Blue Express a todo Chile.`;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: `/p/${product.slug}`,
    },
    openGraph: {
      title: `${brandLabel}${product.name} — ${priceFormatted} | Farmacias Vertical`,
      description: metaDescription,
      url: `/p/${product.slug}`,
      siteName: 'Farmacias Vertical',
      type: 'website',
      locale: 'es_CL',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${brandLabel}${product.name} — ${priceFormatted} | Farmacias Vertical`,
      description: metaDescription,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const config = getAppConfig();
  const repo = getCatalogRepository();
  const product = await repo.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const variant = product.defaultVariant;
  const discountPct = calculateDiscountPercent(variant.priceClp, variant.compareAtClp);
  const regCheck = canAddToCartOnline(product.saleCondition, config.STORE_REGULATORY_MODE);
  const siteUrl = config.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const fullImageUrl = product.imageUrl.startsWith('http')
    ? product.imageUrl
    : `${siteUrl}${product.imageUrl}`;
  const productUrl = `${siteUrl}/p/${product.slug}`;

  const directWspOrderHref = buildWhatsAppUrl(
    config.NEXT_PUBLIC_WHATSAPP_NUMBER,
    regCheck.allowed
      ? `${productUrl}\n\nHola *Farmacias Vertical*, quiero comprar:\n- 1x ${product.name} (${variant.label}, SKU ${variant.sku}) — ${formatClp(variant.priceClp)}\n¿Me indican disponibilidad para retiro en Peñalolén o despacho Starken / Blue Express?`
      : `${productUrl}\n\nHola *Farmacias Vertical*, consulto disponibilidad en mesón presencial para: ${product.name} (${variant.label}).`,
  );

  const productFaqs = [
    {
      question: `¿Para qué sirve ${product.name}?`,
      answer: product.description,
    },
    {
      question: `¿Cuál es el precio de ${product.name} en Chile y está en stock?`,
      answer: `En Farmacias Vertical Chile encuentras ${product.name} (${variant.label}) a ${formatClp(
        variant.priceClp,
      )} CLP${
        variant.compareAtClp && variant.compareAtClp > variant.priceClp
          ? ` (precio referencial anterior ${formatClp(variant.compareAtClp)})`
          : ''
      }, sujeto a stock activo (${variant.stock} unidades disponibles) bajo nuestra política de "Precios que alivian".`,
    },
    {
      question: `¿Hacen despacho de ${product.name} a regiones y comunas sin farmacia?`,
      answer: regCheck.allowed
        ? 'Sí. Despachamos en embalaje protegido a las 16 regiones de Chile mediante Starken y Blue Express (a domicilio o sucursal), además de ofrecer despacho rápido en Región Metropolitana (gratis sobre $30.000) y retiro sin costo ($0) en nuestro mesón.'
        : 'Por tratarse de un medicamento sujeto a regulación sanitaria ISP (DS N° 466), su dispensación se realiza exclusivamente en nuestro mesón presencial bajo supervisión de Químico Farmacéutico.',
    },
    {
      question: `¿Es original el producto ${product.name} vendido en Farmacias Vertical?`,
      answer: `Sí, 100% original. Somos una farmacia chilena establecida con Dirección Técnica Químico Farmacéutica y adquirimos ${
        product.brand?.name ?? 'nuestras líneas'
      } únicamente a distribuidores oficiales autorizados en Chile con lote y fecha de vencimiento vigentes.`,
    },
    {
      question: '¿Cómo puedo comprarlo rápido por WhatsApp o en la web?',
      answer: regCheck.allowed
        ? 'Haz clic en "Agregar al carro" para completar tu orden online con RUT y cálculo automático de envío, o presiona "Pedir por WhatsApp" para coordinar tu compra directamente con nuestro equipo.'
        : 'Haz clic en "Consultar disponibilidad en mesón" para hablar directo por WhatsApp con nuestro equipo farmacéutico.',
    },
  ];

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${siteUrl}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.primaryCategoryName,
        item: `${siteUrl}/c/${product.categoryPaths[0] ?? 'dermocosmetica'}`,
      },
      { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
    ],
  };

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: [fullImageUrl],
    sku: variant.sku,
    mpn: variant.sku,
    category: product.primaryCategoryName,
    brand: product.brand ? { '@type': 'Brand', name: product.brand.name } : undefined,
    aggregateRating:
      product.ratingCount > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          }
        : undefined,
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'CLP',
      price: variant.priceClp,
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability:
        variant.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Pharmacy',
        name: 'Farmacias Vertical',
      },
      shippingDetails: [
        {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: 0,
            currency: 'CLP',
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'CL',
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
          },
        },
        {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: 4990,
            currency: 'CLP',
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'CL',
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 4, unitCode: 'DAY' },
          },
        },
      ],
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'CL',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 10,
        returnMethod: 'https://schema.org/ReturnInStore',
        returnFees: 'https://schema.org/FreeReturn',
      },
    },
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: productFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={productLd} />
      <JsonLd data={faqLd} />

      <nav
        aria-label="Breadcrumb"
        className="text-ink-muted flex flex-wrap items-center gap-1.5 text-xs"
      >
        <Link href="/" className="hover:text-ink">
          Inicio
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/c/${product.categoryPaths[0] ?? 'dermocosmetica'}`}
          className="hover:text-ink"
        >
          {product.primaryCategoryName}
        </Link>
        {product.categoryPaths.length > 1 ? (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/c/${product.categoryPaths[product.categoryPaths.length - 1]}`}
              className="hover:text-ink capitalize"
            >
              {product.categoryPaths[product.categoryPaths.length - 1]
                ?.split('/')
                .pop()
                ?.replace(/-/g, ' ')}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink truncate font-medium">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="border-border bg-surface relative aspect-square overflow-hidden rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)]">
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-contain p-6"
            />
            {discountPct > 0 ? (
              <Badge variant="promo" className="absolute top-4 left-4">
                OFERTA -{discountPct}%
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand ? (
                <Link
                  href={`/buscar?marca=${encodeURIComponent(product.brand.slug)}`}
                  className="text-secondary hover:text-primary text-xs font-extrabold tracking-wider uppercase"
                >
                  {product.brand.name}
                </Link>
              ) : null}
              {product.isBioequivalent ? (
                <Badge variant="secondary">Bioequivalente ISP</Badge>
              ) : null}
            </div>

            <h1 className="font-display text-ink mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {product.name}
            </h1>

            <div className="text-ink-muted mt-2 flex flex-wrap items-center gap-4 text-xs">
              <span className="font-mono">SKU: {variant.sku}</span>
              {product.activeIngredient ? (
                <span>Componentes clave: {product.activeIngredient}</span>
              ) : null}
              {product.ratingCount > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <strong className="text-ink font-mono">{product.ratingAvg.toFixed(1)}</strong> (
                  {product.ratingCount} valoraciones)
                </span>
              ) : null}
            </div>
          </div>

          <div className="border-border bg-surface rounded-[var(--radius-card)] border p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-ink font-mono text-3xl font-extrabold">
                {formatClp(variant.priceClp)}
              </span>
              {variant.compareAtClp && variant.compareAtClp > variant.priceClp ? (
                <span className="text-ink-muted font-mono text-base line-through">
                  {formatClp(variant.compareAtClp)}
                </span>
              ) : null}
              {discountPct > 0 ? (
                <span className="bg-promo/10 text-promo rounded-full px-2.5 py-0.5 font-mono text-xs font-bold">
                  Ahorras {formatClp((variant.compareAtClp ?? variant.priceClp) - variant.priceClp)}
                </span>
              ) : null}
            </div>
            <p className="text-ink-muted mt-1 text-xs">
              Presentación: <strong className="text-ink">{variant.label}</strong> · Disponibilidad:{' '}
              <strong className="text-primary font-mono">{variant.stock} unidades en stock</strong>
            </p>

            <div className="border-border bg-surface-muted/60 text-ink mt-4 rounded-lg border p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldAlert className="text-isp h-4 w-4" />
                {regCheck.badgeLabel}
              </p>
              <p className="text-ink-muted mt-1">{regCheck.helperText}</p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {regCheck.allowed ? (
                <>
                  <AddToCartSingle
                    productId={product.id}
                    slug={product.slug}
                    name={product.name}
                    brandName={product.brand?.name ?? null}
                    imageUrl={product.imageUrl}
                    maxQty={product.maxQtyPerOrder}
                    saleCondition={product.saleCondition}
                    variant={variant}
                  />
                  <a
                    href={directWspOrderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'lg',
                      className: 'w-full sm:w-auto',
                    })}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pedir por WhatsApp
                  </a>
                </>
              ) : (
                <a
                  href={directWspOrderHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'lg',
                    className: 'w-full sm:w-auto',
                  })}
                >
                  <MessageCircle className="h-4 w-4" />
                  Consultar disponibilidad en mesón
                </a>
              )}

              <ShareButton
                label="Compartir"
                align="left"
                title={`${product.name} — ${formatClp(variant.priceClp)}`}
                text={`Mira ${product.name} (${variant.label}) a ${formatClp(
                  variant.priceClp,
                )} en Farmacias Vertical:`}
                url={`/p/${product.slug}`}
                className="[&>button]:h-11"
              />
            </div>

            <div className="border-border mt-4 grid gap-2 border-t pt-4 text-xs sm:grid-cols-2">
              <div className="text-ink-muted flex items-center gap-2">
                <Store className="text-primary h-4 w-4 shrink-0" />
                <span>
                  Retiro en mesón: <strong className="text-ink">Gratis ($0)</strong>
                </span>
              </div>
              <div className="text-ink-muted flex items-center gap-2">
                <Truck className="text-secondary h-4 w-4 shrink-0" />
                <span>
                  Envío Starken / Blue Express: <strong className="text-ink">16 Regiones</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Resumen estructurado para usuarios y Visión general creada por IA (GEO) */}
          <div className="space-y-3">
            <h2 className="font-display text-ink text-lg font-bold">
              Descripción y beneficios principales
            </h2>
            <p className="text-ink-muted text-sm leading-relaxed">{product.description}</p>

            <div className="border-border bg-surface rounded-[var(--radius-card)] border p-4">
              <h3 className="font-display text-ink text-sm font-bold">
                Características principales
              </h3>
              <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <dt className="text-ink-muted inline">Marca / Laboratorio: </dt>
                    <dd className="text-ink inline font-semibold">
                      {product.brand?.name ?? 'Farmacias Vertical'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <dt className="text-ink-muted inline">Presentación: </dt>
                    <dd className="text-ink inline font-semibold">{variant.label}</dd>
                  </div>
                </div>
                {product.activeIngredient ? (
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <CheckCircle2 className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <div>
                      <dt className="text-ink-muted inline">Activos destacados: </dt>
                      <dd className="text-ink inline font-semibold">{product.activeIngredient}</dd>
                    </div>
                  </div>
                ) : null}
                <div className="flex items-start gap-2 sm:col-span-2">
                  <CheckCircle2 className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <dt className="text-ink-muted inline">Cobertura en Chile: </dt>
                    <dd className="text-ink inline font-semibold">
                      Farmacias Vertical ({formatClp(variant.priceClp)} CLP) con despacho RM y
                      envíos nacionales Starken / Blue Express
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Preguntas frecuentes específicas del producto (FAQ Schema + GEO) */}
      <section className="border-border bg-surface mt-12 rounded-[var(--radius-card)] border p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h2 className="font-display text-ink text-xl font-extrabold">
          Preguntas frecuentes sobre {product.name}
        </h2>
        <div className="mt-3 divide-y divide-border">
          {productFaqs.map((faq, idx) => (
            <AccordionItem
              key={faq.question}
              title={faq.question}
              defaultOpen={idx === 0}
              className="border-b-0"
            >
              <p className="text-ink-muted text-sm leading-relaxed">{faq.answer}</p>
            </AccordionItem>
          ))}
        </div>
      </section>

      {product.relatedProducts.length > 0 ? (
        <section className="border-border mt-12 border-t pt-8">
          <h2 className="font-display text-ink text-xl font-extrabold">Productos relacionados</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {product.relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                regulatoryMode={config.STORE_REGULATORY_MODE}
                whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
