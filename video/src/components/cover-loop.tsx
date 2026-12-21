import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { useEffect, useState } from 'react';
import { PALETTE } from '../constants/palette.constants';
import { SCENES } from '../constants/scenes.constants';
import { sceneLocalFrame } from '../utils/scene-time';
import { BrandBadge } from './brand-badge';
import { PhotoScene } from './photo-scene';
import { SceneProgress } from './scene-progress';

export function CoverLoop() {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('font'));

  useEffect(() => {
    const font = new FontFace('Geist', `url(${staticFile('fonts/Geist-Variable.woff2')})`, { weight: '100 900' });
    font
      .load()
      .then((loaded) => document.fonts.add(loaded))
      .finally(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{ background: PALETTE.brand900 }}>
      {SCENES.map((scene, index) => (
        <PhotoScene key={scene.photo} scene={scene} local={sceneLocalFrame(frame, index)} />
      ))}
      <BrandBadge />
      <SceneProgress />
    </AbsoluteFill>
  );
}
