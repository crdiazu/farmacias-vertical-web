import { ProductCarousel } from '@/components/catalog/ProductCarousel';
import { BlogSection } from '@/components/home/BlogSection';
import { BrandStrip } from '@/components/home/BrandStrip';
import { HeroSlideshow } from '@/components/home/HeroSlideshow';
import { ProgramsBanner } from '@/components/home/ProgramsBanner';
import { TrustBar } from '@/components/home/TrustBar';
import { JsonLd } from '@/components/seo/JsonLd';
import { getAppConfig } from '@/lib/config/env';
import { getCatalogRepository } from '@/lib/repositories';

export const revalidate = 300;

export default async function HomePage() {
  const config = getAppConfig();
  const repo = getCatalogRepository();

  const [sections, brands, posts] = await Promise.all([
    repo.getFeaturedSections(),
    repo.getFeaturedBrands(),
    repo.getRecentBlogPosts(3),
  ]);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Pharmacy',
    name: config.NEXT_PUBLIC_SITE_NAME,
    slogan: 'Precios que alivian',
    url: config.NEXT_PUBLIC_SITE_URL,
    telephone: '+56 2 2845 8189',
    areaServed: 'CL',
    priceRange: 'CLP',
    currenciesAccepted: 'CLP',
    paymentAccepted: 'Efectivo, Redcompra Débito, Tarjetas de Crédito, NFC sin contacto, Webpay Plus, Transferencia',
    isAccessibleForFree: true,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Río Claro 1450, Local 5',
      addressLocality: 'Peñalolén',
      addressRegion: 'Región Metropolitana',
      addressCountry: 'CL',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -33.4725,
      longitude: -70.5332,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '21:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday'],
        opens: '11:00',
        closes: '18:00',
      },
    ],
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Estacionamiento gratuito', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Acceso universal accesible', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Despacho a domicilio y regiones', value: true },
    ],
    sameAs: ['https://www.instagram.com/farmaciasvertical/'],
  };

  return (
    <>
      <JsonLd data={organizationLd} />
      <HeroSlideshow whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER} />
      <TrustBar />

      {sections.map((section) => (
        <ProductCarousel
          key={section.categorySlug}
          title={section.title}
          subtitle={section.subtitle}
          ctaHref={section.ctaHref}
          products={section.products}
          regulatoryMode={config.STORE_REGULATORY_MODE}
          whatsappNumber={config.NEXT_PUBLIC_WHATSAPP_NUMBER}
        />
      ))}

      <BrandStrip brands={brands} />
      <ProgramsBanner />
      <BlogSection posts={posts} />
    </>
  );
}
