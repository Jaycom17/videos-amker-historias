import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DISPLAY_FONT, TEXT_FONT} from '../fonts';
import {Grain} from './Grain';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const EndCard = ({
  cta = '¿Qué habrías hecho tú?',
  disclosure = 'Historia de ficción. Contenido generado con IA.',
  paper = '#F4E8D6',
  ink = '#2E211B',
  accentAlt = '#C05B3F',
}: {
  cta?: string;
  disclosure?: string;
  paper?: string;
  ink?: string;
  accentAlt?: string;
}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], clamp);
  const lift = interpolate(frame, [0, 18], [22, 0], clamp);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 30% 18%, #FFF9EF 0%, ${paper} 58%, #E8D6BC 100%)`,
        opacity: enter,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 92px',
      }}
    >
      <Grain opacity={0.05} />

      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: `'${TEXT_FONT}', sans-serif`,
            fontSize: 23,
            fontWeight: 600,
            letterSpacing: 7,
            color: accentAlt,
          }}
        >
          HISTORIA DE FAMILIA
        </div>
        <div
          style={{
            width: 64,
            height: 2,
            backgroundColor: accentAlt,
            marginTop: 18,
          }}
        />
      </div>

      <div style={{width: 64, height: 2, backgroundColor: accentAlt, marginBottom: 34}} />
      <div
        style={{
          fontFamily: `'${DISPLAY_FONT}', sans-serif`,
          fontWeight: 900,
          fontSize: 86,
          lineHeight: 1.0,
          letterSpacing: -1.5,
          color: ink,
          textAlign: 'center',
          transform: `translateY(${lift}px)`,
          fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 120",
        }}
      >
        {cta}
      </div>
      <div
        style={{
          marginTop: 28,
          fontFamily: `'${TEXT_FONT}', sans-serif`,
          fontSize: 30,
          fontWeight: 500,
          letterSpacing: 0.5,
          color: ink,
          opacity: 0.72,
          textAlign: 'center',
        }}
      >
        Sígueme para la próxima historia
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 104,
          left: 80,
          right: 80,
          fontFamily: `'${TEXT_FONT}', sans-serif`,
          fontSize: 21,
          letterSpacing: 1.2,
          color: ink,
          opacity: 0.45,
          textAlign: 'center',
        }}
      >
        {disclosure}
      </div>
    </AbsoluteFill>
  );
};
