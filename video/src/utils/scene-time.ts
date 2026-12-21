import { CROSSFADE_FRAMES, DURATION_IN_FRAMES, SCENE_FRAMES } from '../constants/video.constants';

export function sceneLocalFrame(frame: number, index: number): number {
  const start = index * SCENE_FRAMES;
  return (((frame - start + CROSSFADE_FRAMES) % DURATION_IN_FRAMES) + DURATION_IN_FRAMES) % DURATION_IN_FRAMES;
}

export function sceneLength(): number {
  return SCENE_FRAMES + CROSSFADE_FRAMES;
}
