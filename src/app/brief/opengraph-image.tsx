import { ImageResponse } from 'next/og';

export const alt = 'Brief de Inicio de Proyecto — Farmacias Vertical';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function BriefOpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 64px',
        background: 'linear-gradient(135deg, #1F2A2E 0%, #258EA0 60%, #45ABB8 100%)',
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
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(255,255,255,0.16)',
            border: '1px solid rgba(255,255,255,0.28)',
            borderRadius: '999px',
            padding: '10px 22px',
            fontSize: '18px',
            fontWeight: 800,
            letterSpacing: '0.06em',
            color: '#E0F7FA',
          }}
        >
          PROYECTO APROBADO · BRIEF DE KICKOFF
        </div>
        <div style={{ display: 'flex', fontSize: '18px', fontWeight: 600, color: '#E2E8F0' }}>
          farmaciasvertical.cl
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div
          style={{
            display: 'flex',
            fontSize: '60px',
            fontWeight: 800,
            lineHeight: 1.08,
          }}
        >
          Brief de Puesta en Marcha
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '32px',
            fontWeight: 600,
            color: '#F1F5F9',
          }}
        >
          Farmacias Vertical · Precios que alivian
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '21px',
            color: '#E0F7FA',
            marginTop: '6px',
          }}
        >
          Paulina Albarrán Araneda &amp; Giordan Miranda Vidal
        </div>
      </div>

      <div style={{ display: 'flex', gap: '18px' }}>
        <div
          style={{
            display: 'flex',
            flex: 1,
            backgroundColor: 'rgba(31,42,46,0.38)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '14px',
            padding: '18px 22px',
            fontSize: '20px',
            fontWeight: 700,
          }}
        >
          1. Sucursal, NIC.cl y Correos
        </div>
        <div
          style={{
            display: 'flex',
            flex: 1,
            backgroundColor: 'rgba(31,42,46,0.38)',
            border: '1px solid rgba(255,255,255,0.24)',
            borderRadius: '14px',
            padding: '18px 22px',
            fontSize: '20px',
            fontWeight: 700,
          }}
        >
          2. WhatsApp, Despacho y Catálogo
        </div>
        <div
          style={{
            display: 'flex',
            flex: 1,
            backgroundColor: '#FFFFFF',
            color: '#1F2A2E',
            borderRadius: '14px',
            padding: '18px 22px',
            fontSize: '20px',
            fontWeight: 800,
          }}
        >
          3. Datos QF / ISP y GOLAN
        </div>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
