import { ImageResponse } from 'next/og';
import { getCatalogRepository } from '@/lib/repositories';
import { getCategoryEditorialContent } from '@/lib/seo/category-editorial';

export const runtime = 'nodejs';
export const alt = 'Categoría Farmacias Vertical Chile';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function CategoryOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const categoryPath = slug.join('/');
  const repo = getCatalogRepository();
  const result = await repo.getProductsForCollection({ categoryPath, pageSize: 1 });
  const categoryName =
    result.category?.name ??
    slug[slug.length - 1]?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ??
    'Catálogo';
  const editorial = getCategoryEditorialContent(categoryPath, categoryName, result.total);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 64px',
        background: 'linear-gradient(135deg, #1F2A2E 0%, #1D7C8A 60%, #44AAB9 100%)',
        color: '#FFFFFF',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255,255,255,0.16)',
              border: '2px solid rgba(255,255,255,0.3)',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
              <path d="M4 28L13 10L20 22L25 14L32 28H4Z" fill="#E0F7FA" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '26px', fontWeight: 800 }}>FARMACIAS VERTICAL</span>
            <span style={{ fontSize: '15px', color: '#E0F7FA', letterSpacing: '0.07em' }}>
              PRECIOS QUE ALIVIAN · CHILE
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            backgroundColor: '#FFFFFF',
            color: '#1F2A2E',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '18px',
            fontWeight: 800,
          }}
        >
          {`${result.total} productos disponibles`}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            fontSize: '60px',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
          }}
        >
          {categoryName}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '25px',
            color: '#F1F5F9',
            maxWidth: '1000px',
            lineHeight: 1.35,
          }}
        >
          {editorial.leadSummary.length > 165
            ? `${editorial.leadSummary.slice(0, 162)}...`
            : editorial.leadSummary}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.42)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '17px',
            fontWeight: 700,
          }}
        >
          Río Claro 1450 (Local 5), Peñalolén
        </div>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.42)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '17px',
            fontWeight: 700,
          }}
        >
          Envíos Starken y Blue Express · Webpay Plus
        </div>
      </div>
    </div>,
    { ...size },
  );
}
