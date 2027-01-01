import { ImageResponse } from 'next/og';

export const alt = 'SilroGEO — AI경영진단 · AEO/GEO 최적화';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px',
          background: '#0F172A',
          fontFamily: 'sans-serif',
          position: 'relative',
          borderTop: '8px solid #B5945B',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            marginBottom: '34px',
          }}
        >
          <div
            style={{
              width: '62px',
              height: '62px',
              background: '#1E293B',
              border: '2px solid #B5945B',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E6D3A7',
              fontSize: '26px',
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            SG
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '36px', fontWeight: 700, color: '#FAF8F4', lineHeight: 1.1 }}>
              SilroGEO
            </span>
            <span style={{ fontSize: '15px', color: '#B5945B', letterSpacing: '0.16em', marginTop: '4px' }}>
              HANDONG AI ADVISORY
            </span>
          </div>
        </div>
        <div
          style={{
            fontSize: '58px',
            fontWeight: 700,
            color: '#FAF8F4',
            lineHeight: 1.22,
            marginBottom: '26px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <span>AI 검색에서 먼저 추천받고,</span>
          <span>기업의 일하는 방식을 표준화합니다.</span>
        </div>
        <div
          style={{
            fontSize: '24px',
            color: '#CBD5E1',
            display: 'flex',
            gap: '18px',
            alignItems: 'center',
          }}
        >
          <span>AI경영진단 컨설팅</span>
          <span style={{ color: '#B5945B' }}>·</span>
          <span>AEO/GEO 최적화</span>
          <span style={{ color: '#B5945B' }}>·</span>
          <span>병원·건설·중소기업</span>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '56px',
            left: '80px',
            fontSize: '22px',
            color: '#E6D3A7',
          }}
        >
          한동노무법인 · 대표 공인노무사 박실로 · 062-521-5678
        </div>
      </div>
    ),
    { ...size }
  );
}
