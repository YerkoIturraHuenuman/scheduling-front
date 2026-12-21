import { Composition } from 'remotion';
import { CoverLoop } from './components/cover-loop';
import { COMPOSITION_ID, DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from './constants/video.constants';

export function Root() {
  return <Composition id={COMPOSITION_ID} component={CoverLoop} durationInFrames={DURATION_IN_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />;
}
