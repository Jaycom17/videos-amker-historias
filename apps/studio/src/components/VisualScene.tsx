import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type {Scene} from '@vf/schema';
import {TEXT_FONT} from '../fonts';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const motionTransform = (scene: Scene, progress: number): string => {
  const motion = scene.visual.motion;
  const scale =
    motion === 'push'
      ? 1.02 + progress * 0.07
      : motion === 'pull'
        ? 1.09 - progress * 0.07
        : 1.035;
  const x =
    motion === 'pan-left'
      ? 1.6 - progress * 3.2
      : motion === 'pan-right'
        ? -1.6 + progress * 3.2
        : 0;
  const y =
    motion === 'pan-up'
      ? 1.2 - progress * 2.4
      : motion === 'pan-down'
        ? -1.2 + progress * 2.4
        : 0;
  return `translate3d(${x}%, ${y}%, 0) scale(${scale})`;
};

export const VisualScene = ({
  scene,
  durationInFrames,
  fadeFrames,
}: {
  scene: Scene;
  durationInFrames: number;
  fadeFrames: number;
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    clamp,
  );

  const fade =
    fadeFrames > 0
      ? Math.min(
          interpolate(frame, [0, fadeFrames], [0, 1], clamp),
          interpolate(
            frame,
            [durationInFrames - fadeFrames, durationInFrames],
            [1, 0],
            clamp,
          ),
        )
      : 1;

  const labelOpacity = scene.visual.label
    ? interpolate(frame, [0, 14, 82, 104], [0, 1, 1, 0], clamp)
    : 0;

  const style = {
    width: '108%',
    height: '108%',
    left: '-4%',
    top: '-4%',
    objectFit: 'cover' as const,
    objectPosition: scene.visual.position ?? 'center',
    transform: motionTransform(scene, progress),
    filter: 'sepia(0.18) brightness(0.82) contrast(1.06) saturate(0.94)',
  };

  return (
    <AbsoluteFill style={{opacity: fade, backgroundColor: '#150E0B', overflow: 'hidden'}}>
      {scene.visual.type === 'video' && scene.visual.src ? (
        <OffthreadVideo
          muted
          src={staticFile(scene.visual.src)}
          style={{position: 'absolute', ...style}}
        />
      ) : scene.visual.type === 'color' ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 38%, ${scene.visual.color} 0%, #07090B 78%)`,
          }}
        />
      ) : (
        <Img
          src={staticFile(scene.visual.src ?? '')}
          style={{position: 'absolute', ...style}}
        />
      )}

      {/* Grade: sombras frías, luces cálidas y contraste. */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(118deg, rgba(74, 42, 28, 0.3) 0%, rgba(20, 14, 10, 0.06) 46%, rgba(255, 176, 96, 0.2) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(20, 12, 9, 0.14) 0%, rgba(20, 12, 9, 0.22) 46%, rgba(20, 12, 9, 0.72) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 28%, rgba(20, 12, 9, 0.48) 82%, rgba(20, 12, 9, 0.76) 100%)',
        }}
      />

      {scene.visual.label ? (
        <div
          style={{
            position: 'absolute',
            top: 176,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: labelOpacity,
          }}
        >
          <div
            style={{
              fontFamily: `'${TEXT_FONT}', sans-serif`,
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: 7,
              color: '#F4E8D6',
              padding: '10px 22px',
              border: '1px solid rgba(244, 232, 214, 0.34)',
              background: 'rgba(21, 14, 11, 0.55)',
              textTransform: 'uppercase',
            }}
          >
            {scene.visual.label}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
