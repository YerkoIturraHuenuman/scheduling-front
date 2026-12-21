import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { FONT_FAMILY, PALETTE } from '../constants/palette.constants';
import { SCENES } from '../constants/scenes.constants';
import { CROSSFADE_FRAMES, SCENE_FRAMES } from '../constants/video.constants';
import { progress } from '../utils/timing';
import { sceneLength } from '../utils/scene-time';

interface Props {
  scene: (typeof SCENES)[number];
  local: number;
}

export function PhotoScene({ scene, local }: Props) {
  const length = sceneLength();
  if (local >= length) return null;

  const opacity = interpolate(local, [0, CROSSFADE_FRAMES, SCENE_FRAMES, length], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const t = local / length;
  const scale = interpolate(t, [0, 1], [scene.pan.fromScale, scene.pan.toScale]);
  const x = interpolate(t, [0, 1], [scene.pan.fromX, scene.pan.toX]);
  const eyebrow = progress(local, CROSSFADE_FRAMES - 4, CROSSFADE_FRAMES + 14);
  const title = progress(local, CROSSFADE_FRAMES + 2, CROSSFADE_FRAMES + 22);
  const accent = progress(local, CROSSFADE_FRAMES + 8, CROSSFADE_FRAMES + 28);
  const textOut = 1 - progress(local, SCENE_FRAMES - 10, SCENE_FRAMES + 6);

  return (
    <AbsoluteFill style={{ opacity, zIndex: local < CROSSFADE_FRAMES ? 2 : 1 }}>
      <AbsoluteFill style={{ overflow: 'hidden', background: PALETTE.brand900 }}>
        <Img
          src={staticFile(scene.photo)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: scene.focus, transform: `scale(${scale}) translateX(${x}%)` }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(46,19,57,0.35) 0%, rgba(46,19,57,0) 28%, rgba(46,19,57,0) 45%, rgba(46,19,57,0.88) 100%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(46,19,57,0.55) 0%, rgba(46,19,57,0) 55%)` }} />
      <div style={{ position: 'absolute', left: 96, right: 96, bottom: 150, fontFamily: FONT_FAMILY, opacity: textOut }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: PALETTE.brand100,
            opacity: eyebrow,
            transform: `translateY(${(1 - eyebrow) * 16}px)`,
          }}
        >
          <span style={{ width: 36, height: 3, borderRadius: 3, background: PALETTE.sky300 }} />
          {scene.eyebrow}
        </div>
        <div style={{ marginTop: 18, fontSize: 76, lineHeight: 1.04, fontWeight: 650, letterSpacing: -2.2, color: PALETTE.white, textShadow: '0 2px 30px rgba(20,6,28,0.35)' }}>
          <div style={{ opacity: title, transform: `translateY(${(1 - title) * 28}px)` }}>{scene.title}</div>
          <div style={{ color: PALETTE.brand300, opacity: accent, transform: `translateY(${(1 - accent) * 28}px)` }}>{scene.accent}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
