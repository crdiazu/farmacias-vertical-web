import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1F2A2E',
        borderRadius: '8px',
      }}
    >
      <svg width="24" height="22" viewBox="0 0 36 32" fill="none">
        <path d="M2 29L7.5 16L13 29H2Z" fill="#45ABB8" />
        <path d="M18 3L23.5 14L19 18L14 14L18 3Z" fill="#45ABB8" />
        <path d="M11 29L14.5 18L19 21.5L23.5 16L29 29H11Z" fill="#45ABB8" />
        <path d="M26.5 16L30 12L35 29H31L26.5 16Z" fill="#45ABB8" />
      </svg>
    </div>,
    {
      ...size,
    },
  );
}
