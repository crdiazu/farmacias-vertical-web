import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CategorySeoFaqSection } from '@/components/catalog/CategorySeoFaqSection';
import { ProductCard } from '@/components/catalog/ProductCard';
import { ShareButton } from '@/components/engagement/ShareButton';
import { JsonLd } from '@/components/seo/JsonLd';
import { getAppConfig } from '@/lib/config/env';
import { getCatalogRepository } from '@/lib/repositories';
import { getCategoryEditorialContent } from '@/lib/seo/category-editorial';

interface CollectionPageProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ marca?: string; orden?: string; pagina?: string }>;
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categoryPath = slug.join('/');
  const repo = getCatalogRepository();
  const result = await repo.getProductsForCollection({ categoryPath, pageSize: 1 });
  const categoryName =
    result.category?.name ??
    slug[slug.length - 1]?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ??
    'Catálogo';

  const editorial = getCategoryEditorialContent(categoryPath, categoryName, result.total);

  return {
    title: editorial.metaTitle,
    description: editorial.metaDescription,
    alternates: {
      canonical: `/c/${categoryPath}`,
    },
    openGraph: {
      title: `${editorial.metaTitle} | Farmacias Vertical`,
      description: editorial.metaDescription,
      url: `/c/${categoryPath}`,
      type: 'website',
      locale: 'es_CL',
    },
  };
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const categoryPath = slug.join('/');
  const config = getAppConfig();
  const repo = getCatalogRepository();

  const sortMap = {
    featured: 'featured',
    'price-asc': 'price-asc',
    'price-desc': 'price-desc',
    'name-asc': 'name-asc',
  } as const;
  const sort =
    sp.orden && sp.orden in sortMap ? sortMap[sp.orden as keyof typeof sortMap] : 'featured';
  const page = Math.max(1, Number(sp.pagina) || 1);

  const result = await repo.getProductsForCollection({
    categoryPath,
    brandSlug: sp.marca,
    sort,
    page,
    pageSize: 24,
  });

  const categoryName = result.category?.name ?? 'Catálogo Farmacias Vertical';
  const editorial = getCategoryEditorialContent(categoryPath, categoryName, result.total);
  const siteUrl = config.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: `${siteUrl}/`,
      },
      ...slug.map((segment, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name:
          idx === slug.length - 1 && result.category
            ? result.category.name
            : segment.replace(/-/g, ' '),
        item: `${siteUrl}/c/${slug.slice(0, idx + 1).join('/')}`,
      })),
    ],
  };

  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: categoryName,
    description: editorial.metaDescription,
    url: `${siteUrl}/c/${categoryPath}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: result.total,
      itemListElement: result.products.slice(0, 12).map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/p/${product.slug}`,
        name: product.name,
      })),
    },
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: editorial.faqs.map((faq) => ({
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
      <JsonLd data={collectionLd} />
      <JsonLd data={faqLd} />

      <nav aria-label="Breadcrumb" className="text-ink-muted flex flex-wrap items-center gap-1.5 text-xs">
        <Link href="/" className="hover:text-ink">
          Inicio
        </Link>
        {slug.map((segment, idx) => {
          const href = `/c/${slug.slice(0, idx + 1).join('/')}`;
          const isLast = idx === slug.length - 1;
          return (
            <span key={href} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={href}
                className={`hover:text-ink capitalize ${isLast ? 'text-ink font-semibold' : ''}`}
              >
                {isLast && result.category ? result.category.name : segment.replace(/-/g, ' ')}
              </Link>
            </span>
          );
        })}
      </nav>

      <div className="border-border mt-4 flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-ink text-3xl font-extrabold tracking-tight">
            {categoryName}
          </h1>
          <p className="text-ink-muted mt-1 text-sm">
            <span className="font-mono font-semibold text-ink">{result.total}</span> productos
            disponibles · Retiro gratis en mesón o despacho a todo Chile por Starken y Blue Express.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            ['featured', 'Destacados'],
            ['price-asc', 'Menor precio'],
            ['price-desc', 'Mayor precio'],
            ['name-asc', 'A-Z'],
          ].map(([key, label]) => (
            <Link
              key={key}
              href={`/c/${categoryPath}?orden=${key}${sp.marca ? `&marca=${encodeURIComponent(sp.marca)}` : ''}`}
              className={`rounded-full border px-3 py-1.5 font-semibold transition-colors ${
                sort === key
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {label}
            </Link>
          ))}
          <ShareButton
            label="Compartir"
            title={`${categoryName} | Farmacias Vertical`}
            text={`Explora ${categoryName} con precios que alivian en Farmacias Vertical:`}
            url={`/c/${categoryPath}`}
            className="[&>button]:h-8 [&>button]:rounded-full [&>button]:px-3"
          />
        </div>
      </div>

      {/* Subcategorías hijas */}
      {result.category?.children && result.category.children.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {result.category.children.map((sub) => (
            <Link
              key={sub.id}
              href={`/c/${sub.path}`}
              className="border-border bg-surface-muted text-ink hover:border-primary hover:text-primary rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      ) : null}

      {/* Filtro rápido por laboratorio / marca disponible en la categoría */}
      {result.availableBrands.length > 1 ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-ink-muted mr-1 font-semibold">Marca:</span>
          <Link
            href={`/c/${categoryPath}${sort !== 'featured' ? `?orden=${sort}` : ''}`}
            className={`rounded-full border px-2.5 py-1 font-medium transition-colors ${
              !sp.marca
                ? 'border-secondary bg-secondary text-white'
                : 'border-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            Todas
          </Link>
          {result.availableBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/c/${categoryPath}?marca=${encodeURIComponent(brand.slug)}${sort !== 'featured' ? `&orden=${sort}` : ''}`}
              className={`rounded-full border px-2.5 py-1 font-medium transition-colors ${
                sp.marca === brand.slug
                  ? 'border-secondary bg-secondary text-white'
                  : 'border-border bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {brand.name}
            </Link>
          ))}
        </div>
      ) : null}

      {result.products.length === 0 ? (
        <div className="border-border bg-surface mt-10 rounded-[var(--radius-card)] border p-10 text-center">
          <p className="font-display text-ink text-lg font-bold">
            Próximamente nuevas unidades en esta subcategoría
          </p>
          <p className="text-ink-muted mt-1 text-sm">
            Explora nuestras líneas activas en Dermocosmética, Cuidado Capilar, Cuidado Personal y
            Vitaminas o consúltanos disponibilidad inmediata por WhatsApp.
          </p>
          <Link
            href="/c/dermocosmetica"
            className="text-secondary mt-4 inline-block text-sm font-bold hover:underline"
          >
            Explorar Dermocosmética →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {result.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              regulatoryMode={config.STORE_REGULATORY_MODE}
              whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
            />
          ))}
        </div>
      )}

      {/* Guía SEO + GEO Nacional + 10 Preguntas Frecuentes orientadas a conversión */}
      <CategorySeoFaqSection
        editorial={editorial}
        categoryName={categoryName}
        whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
      />
    </div>
  );
}
