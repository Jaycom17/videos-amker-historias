import {AbsoluteFill} from 'remotion';
import {Grain} from './components/Grain';
import {DISPLAY_FONT, TEXT_FONT} from './fonts';

export const Avatar = () => (
  <AbsoluteFill
    style={{
      backgroundColor: '#F4E8D6',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 78,
        border: '2px solid rgba(192, 91, 63, 0.55)',
        borderRadius: '50%',
      }}
    />
    <div
      style={{
        fontFamily: `'${DISPLAY_FONT}', serif`,
        fontWeight: 900,
        fontSize: 380,
        lineHeight: 0.9,
        letterSpacing: -18,
        color: '#2E211B',
        fontVariationSettings: "'SOFT' 80, 'WONK' 1, 'opsz' 144",
      }}
    >
      HF
    </div>
    <div
      style={{
        width: 120,
        height: 3,
        backgroundColor: '#C05B3F',
        marginTop: 18,
      }}
    />
    <div
      style={{
        position: 'absolute',
        bottom: 142,
        fontFamily: `'${TEXT_FONT}', sans-serif`,
        fontSize: 25,
        fontWeight: 600,
        letterSpacing: 8,
        color: '#C05B3F',
      }}
    >
      HISTORIAS DE FAMILIA
    </div>
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
