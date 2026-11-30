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
        padding: '60px 64px',
        background: 'linear-gradient(135deg, #1F2A2E 0%, #1D7C8A 62%, #45ABB8 100%)',
        color: '#FFFFFF',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            backgroundColor: 'rgba(255,255,255,0.16)',
            border: '2px solid rgba(255,255,255,0.3)',
            fontSize: '30px',
            fontWeight: 900,
            color: '#E0F7FA',
          }}
        >
          ▲
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '28px', fontWeight: 800 }}>Farmacias Vertical</span>
          <span style={{ fontSize: '16px', color: '#E0F7FA', letterSpacing: '0.06em' }}>
            PRECIOS QUE ALIVIAN · SALUD Y DERMOCUIDADO
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            fontSize: '58px',
            fontWeight: 800,
            lineHeight: 1.08,
          }}
        >
          Tu farmacia cercana, ahora en línea.
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '26px',
            color: '#F1F5F9',
            maxWidth: '920px',
          }}
        >
          Dermocosmética, cuidado capilar, higiene, vitaminas y orientación farmacéutica en Chile.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.38)',
            border: '1px solid rgba(255,255,255,0.22)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          Retiro gratis en mesón
        </div>
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(31,42,46,0.38)',
            border: '1px solid rgba(255,255,255,0.22)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          Despacho RM y Regiones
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
          farmaciasvertical.cl
        </div>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
