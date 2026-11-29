import type {Storyboard} from '@vf/schema';

export const storyboardEnd = (storyboard: Storyboard) =>
  storyboard.scenes.reduce((end, scene) => Math.max(end, scene.to), 0);

export const computeDurationInFrames = (
  storyboard: Storyboard,
  voiceMs: number,
  fps = 30,
) => {
  const tail = storyboard.audio?.tailSeconds ?? 1.1;
  return Math.max(
    90,
    Math.ceil((storyboardEnd(storyboard) + 0.15) * fps),
    voiceMs > 0 ? Math.ceil((voiceMs / 1000 + tail) * fps) : 0,
  );
};
