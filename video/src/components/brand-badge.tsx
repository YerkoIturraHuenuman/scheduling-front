import { Img, staticFile } from 'remotion';
import { FONT_FAMILY, PALETTE } from '../constants/palette.constants';
import { BRAND_LOGO, BRAND_TAGLINE } from '../constants/scenes.constants';

export function BrandBadge() {
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 80,
        zIndex: 5,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '16px 24px',
        borderRadius: 20,
        background: 'rgba(255,255,255,0.94)',
        boxShadow: '0 20px 40px -20px rgba(20,6,28,0.6)',
        fontFamily: FONT_FAMILY,
      }}
    >
      <Img src={staticFile(BRAND_LOGO)} style={{ height: 40, width: 'auto' }} />
      <span style={{ width: 1, height: 30, background: PALETTE.line }} />
      <span style={{ fontSize: 20, fontWeight: 600, color: PALETTE.ink2 }}>{BRAND_TAGLINE}</span>
    </div>
  );
}
