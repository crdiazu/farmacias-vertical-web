import { ImageResponse } from 'next/og';

export const alt = 'Farmacias Vertical — Precios que alivian';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function HomeOpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '58px 64px',
        background: 'linear-gradient(135deg, #1F2A2E 0%, #1D7C8A 60%, #44AAB9 100%)',
        color: '#FFFFFF',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '62px',
              height: '62px',
              borderRadius: '16px',
              backgroundColor: 'rgba(255,255,255,0.16)',
              border: '2px solid rgba(255,255,255,0.32)',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <path d="M4 28L13 10L20 22L25 14L32 28H4Z" fill="#E0F7FA" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              FARMACIAS VERTICAL
            </span>
            <span style={{ fontSize: '16px', color: '#E0F7FA', letterSpacing: '0.08em' }}>
              PRECIOS QUE ALIVIAN · DERMOCUIDADO Y BIENESTAR
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(255,255,255,0.14)',
            border: '1px solid rgba(255,255,255,0.28)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '17px',
            fontWeight: 700,
            color: '#F8FAFC',
          }}
        >
          Río Claro 1450 (Local 5), Peñalolén
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            fontSize: '58px',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
          }}
        >
          Dermocosmética original y bienestar con precios que alivian.
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '25px',
            color: '#F1F5F9',
            maxWidth: '980px',
            lineHeight: 1.35,
          }}
        >
          Compra online con Webpay Plus, pedido rápido por WhatsApp, retiro gratis en Peñalolén y
          despacho a las 16 regiones por Starken y Blue Express.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.42)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '999px',
            padding: '11px 24px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          Retiro gratis · Estacionamiento
        </div>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.42)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '999px',
            padding: '11px 24px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          Envíos Starken y Blue Express
        </div>
        <div
          style={{
            display: 'flex',
            backgroundColor: '#FFFFFF',
            color: '#1F2A2E',
            borderRadius: '999px',
            padding: '11px 26px',
            fontSize: '18px',
            fontWeight: 800,
          }}
        >
          Webpay Plus Activo
        </div>
      </div>
    </div>,
    { ...size },
  );
}
