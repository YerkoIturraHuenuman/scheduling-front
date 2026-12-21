import { useCurrentFrame } from 'remotion';
import { PALETTE } from '../constants/palette.constants';
import { SCENES } from '../constants/scenes.constants';
import { CROSSFADE_FRAMES, SCENE_FRAMES } from '../constants/video.constants';
import { sceneLocalFrame } from '../utils/scene-time';

export function SceneProgress() {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: 'absolute', left: 96, bottom: 84, zIndex: 5, display: 'flex', gap: 10 }}>
      {SCENES.map((scene, index) => {
        const local = sceneLocalFrame(frame, index) - CROSSFADE_FRAMES;
        const fill = local >= 0 && local <= SCENE_FRAMES ? local / SCENE_FRAMES : 0;
        return (
          <div key={scene.photo} style={{ width: 64, height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.25)', overflow: 'hidden' }}>
            <div style={{ width: `${fill * 100}%`, height: '100%', background: PALETTE.white }} />
          </div>
        );
      })}
    </div>
  );
}
