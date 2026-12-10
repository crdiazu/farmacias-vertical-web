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
    legalName: 'Farmaceutica Paulina Soraya Paz Albarrán Araneda EIRL',
    taxID: '76.898.101-9',
    slogan: 'Precios que alivian',
    url: config.NEXT_PUBLIC_SITE_URL,
    telephone: '+56 9 4807 8623',
    email: 'contacto@farmaciasvertical.cl',
    areaServed: ['La Reina', 'Peñalolén', 'Región Metropolitana', 'Chile'],
    priceRange: 'CLP',
    currenciesAccepted: 'CLP',
    paymentAccepted:
      'Efectivo, Redcompra Débito, Tarjetas de Crédito, Getnet Santander, NFC sin contacto, Transferencia',
    isAccessibleForFree: true,
    address: [
      {
        '@type': 'PostalAddress',
        streetAddress: 'Av. Alcalde Fernando Castillo Velasco 8509, Local 6A',
        addressLocality: 'La Reina',
        addressRegion: 'Región Metropolitana',
        addressCountry: 'CL',
      },
      {
        '@type': 'PostalAddress',
        streetAddress: 'Río Claro 1450, Local 5',
        addressLocality: 'Peñalolén',
        addressRegion: 'Región Metropolitana',
        addressCountry: 'CL',
      },
    ],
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
        closes: '21:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday'],
        opens: '11:00',
        closes: '18:00',
      },
    ],
    amenityFeature: [
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Retiro gratuito en mesón (48 hrs)',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Despacho a domicilio y regiones',
        value: true,
      },
    ],
    sameAs: [
      'https://www.instagram.com/farmaciasvertical/',
      'https://www.facebook.com/farmaciasvertical/',
    ],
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
