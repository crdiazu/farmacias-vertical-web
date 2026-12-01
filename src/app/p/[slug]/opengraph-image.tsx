import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { calculateDiscountPercent, formatClp } from '@/lib/chile/format';
import { getCatalogRepository } from '@/lib/repositories';

export const runtime = 'nodejs';
export const alt = 'Producto Farmacias Vertical Chile';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function loadProductDataUri(imageUrl: string): string | null {
  try {
    if (!imageUrl.startsWith('/products/')) return null;
    const filePath = path.join(process.cwd(), 'public', imageUrl);
    if (!fs.existsSync(filePath)) return null;
    const buf = fs.readFileSync(filePath);
    const mime = imageUrl.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getCatalogRepository();
  const product = await repo.getProductBySlug(slug);

  const title = product?.name ?? 'Catálogo Farmacias Vertical';
  const brand = product?.brand?.name ?? 'FARMACIAS VERTICAL';
  const priceClp = product?.defaultVariant.priceClp ?? 0;
  const compareAtClp = product?.defaultVariant.compareAtClp ?? null;
  const presentation = product?.defaultVariant.label ?? 'Unidad';
  const discountPct = calculateDiscountPercent(priceClp, compareAtClp);
  const imageDataUri = product ? loadProductDataUri(product.imageUrl) : null;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        padding: '44px 52px',
        gap: '44px',
        background: 'linear-gradient(135deg, #1F2A2E 0%, #1D7C8A 65%, #44AAB9 100%)',
        color: '#FFFFFF',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Tarjeta blanca izquierda con la foto real del producto */}
      <div
        style={{
          width: '430px',
          height: '100%',
          display: 'flex',
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '28px',
          padding: '28px',
          boxShadow: '0 20px 45px rgba(0,0,0,0.28)',
        }}
      >
        {imageDataUri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageDataUri}
            alt={title}
            width={360}
            height={360}
            style={{
              width: '360px',
              height: '360px',
              objectFit: 'contain',
            }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#1D7C8A',
            }}
          >
            <svg width="96" height="96" viewBox="0 0 36 36" fill="none">
              <path d="M4 28L13 10L20 22L25 14L32 28H4Z" fill="#1D7C8A" />
            </svg>
            <span style={{ fontSize: '22px', fontWeight: 800, marginTop: '12px' }}>
              Farmacias Vertical
            </span>
          </div>
        )}

        {discountPct > 0 ? (
          <div
            style={{
              position: 'absolute',
              top: '22px',
              left: '22px',
              display: 'flex',
              backgroundColor: '#C2410C',
              color: '#FFFFFF',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '20px',
              fontWeight: 800,
            }}
          >
            {`OFERTA -${discountPct}%`}
          </div>
        ) : null}
      </div>

      {/* Columna derecha con marca, título, precio CLP y despacho */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '8px',
          paddingBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              backgroundColor: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.28)',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '16px',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: '#E0F7FA',
            }}
          >
            {brand.toUpperCase()}
          </div>
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#E0F7FA' }}>
            Farmacias Vertical · Precios que alivian
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 52 ? '36px' : '42px',
              fontWeight: 800,
              lineHeight: 1.14,
              letterSpacing: '-0.02em',
            }}
          >
            {title.length > 82 ? `${title.slice(0, 79)}...` : title}
          </div>

          <span style={{ fontSize: '21px', color: '#E2E8F0', fontWeight: 600 }}>
            {`Presentación: ${presentation}`}
          </span>

          {priceClp > 0 ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '18px', marginTop: '6px' }}>
              <span
                style={{
                  fontSize: '58px',
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                }}
              >
                {formatClp(priceClp)}
              </span>
              {compareAtClp && compareAtClp > priceClp ? (
                <span
                  style={{
                    fontSize: '28px',
                    color: '#CBD5E1',
                    textDecoration: 'line-through',
                    fontWeight: 600,
                  }}
                >
                  {formatClp(compareAtClp)}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              backgroundColor: '#FFFFFF',
              color: '#1F2A2E',
              borderRadius: '999px',
              padding: '10px 20px',
              fontSize: '16px',
              fontWeight: 800,
            }}
          >
            Retiro Gratis Peñalolén
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: 'rgba(31,42,46,0.44)',
              border: '1px solid rgba(255,255,255,0.26)',
              borderRadius: '999px',
              padding: '10px 20px',
              fontSize: '16px',
              fontWeight: 700,
            }}
          >
            Starken y Blue Express · 16 Regiones
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
