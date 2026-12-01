import { NextResponse } from 'next/server';
import { getAppConfig } from '@/lib/config/env';
import { canAddToCartOnline } from '@/lib/regulatory/isp';
import { getCatalogRepository } from '@/lib/repositories';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveGoogleCategory(primaryCategoryName: string): string {
  const lower = primaryCategoryName.toLowerCase();
  if (lower.includes('dermo')) {
    return 'Health & Beauty > Personal Care > Cosmetics > Skin Care';
  }
  if (lower.includes('capilar')) {
    return 'Health & Beauty > Personal Care > Hair Care';
  }
  if (lower.includes('vitamin')) {
    return 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements';
  }
  return 'Health & Beauty > Personal Care';
}

export async function GET() {
  const config = getAppConfig();
  const siteUrl = config.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const repo = getCatalogRepository();

  const collection = await repo.getProductsForCollection({ pageSize: 500 });
  const eligibleProducts = collection.products.filter(
    (product) =>
      !product.isPlaceholder &&
      canAddToCartOnline(product.saleCondition, config.STORE_REGULATORY_MODE).allowed,
  );

  const itemsXml = await Promise.all(
    eligibleProducts.map(async (summary) => {
      const detail = await repo.getProductBySlug(summary.slug);
      const description = detail?.description ?? summary.shortDescription ?? summary.name;
      const variant = summary.defaultVariant;
      const hasDiscount =
        typeof variant.compareAtClp === 'number' && variant.compareAtClp > variant.priceClp;
      const regularPrice = hasDiscount ? variant.compareAtClp! : variant.priceClp;
      const availability = variant.stock > 0 ? 'in_stock' : 'out_of_stock';
      const imageLink = summary.imageUrl.startsWith('http')
        ? summary.imageUrl
        : `${siteUrl}${summary.imageUrl}`;
      const productLink = `${siteUrl}/p/${summary.slug}`;
      const brandName = summary.brand?.name ?? 'Farmacias Vertical';
      const shoppingTitle = summary.name.toLowerCase().includes(brandName.toLowerCase())
        ? summary.name
        : `${brandName} ${summary.name}`;

      return `    <item>
      <g:id>${escapeXml(variant.sku)}</g:id>
      <g:title>${escapeXml(shoppingTitle.slice(0, 150))}</g:title>
      <g:description>${escapeXml(description.slice(0, 4900))}</g:description>
      <g:link>${escapeXml(productLink)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${regularPrice} CLP</g:price>${
        hasDiscount ? `\n      <g:sale_price>${variant.priceClp} CLP</g:sale_price>` : ''
      }
      <g:brand>${escapeXml(brandName)}</g:brand>
      <g:mpn>${escapeXml(variant.sku)}</g:mpn>
      <g:identifier_exists>false</g:identifier_exists>
      <g:google_product_category>${escapeXml(
        resolveGoogleCategory(summary.primaryCategoryName),
      )}</g:google_product_category>
      <g:product_type>${escapeXml(summary.primaryCategoryName)}</g:product_type>
      <g:shipping>
        <g:country>CL</g:country>
        <g:service>Retiro en Meson Farmacias Vertical</g:service>
        <g:price>0 CLP</g:price>
      </g:shipping>
      <g:shipping>
        <g:country>CL</g:country>
        <g:region>RM</g:region>
        <g:service>Despacho Domicilio RM</g:service>
        <g:price>${variant.priceClp >= 30000 ? 0 : 3490} CLP</g:price>
      </g:shipping>
      <g:shipping>
        <g:country>CL</g:country>
        <g:service>Envio Nacional Starken / Blue Express</g:service>
        <g:price>4990 CLP</g:price>
      </g:shipping>
    </item>`;
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(config.NEXT_PUBLIC_SITE_NAME)} — Catálogo Google Shopping Chile</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Feed oficial de productos originales de dermocosmética, cuidado personal y bienestar con despacho a todo Chile por Starken y Blue Express.</description>
${itemsXml.join('\n')}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
