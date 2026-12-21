import { Easing, interpolate } from 'remotion';

const smooth = Easing.bezier(0.23, 1, 0.32, 1);

export function progress(frame: number, start: number, end: number): number {
  return interpolate(frame, [start, end], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: smooth });
}
