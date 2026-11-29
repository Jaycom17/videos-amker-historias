import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {TEXT_FONT} from '../fonts';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const TitleOverlay = ({
  kicker = 'HISTORIA DE FAMILIA',
  accentAlt = '#C05B3F',
  text = '#F4E8D6',
}: {
  kicker?: string;
  accentAlt?: string;
  text?: string;
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 16, 76, 98], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 118,
          left: 78,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div style={{width: 46, height: 2, backgroundColor: accentAlt}} />
        <div
          style={{
            fontFamily: `'${TEXT_FONT}', sans-serif`,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 6,
            color: text,
            opacity: 0.9,
            textShadow: '0 2px 12px rgba(20,12,9,0.65)',
          }}
        >
          {kicker}
        </div>
      </div>
    </AbsoluteFill>
  );
};
