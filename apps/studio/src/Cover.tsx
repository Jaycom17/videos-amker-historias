import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grain} from './components/Grain';
import {DISPLAY_FONT, TEXT_FONT} from './fonts';
import {useStoryboard} from './story/useStoryboard';

export const Cover = () => {
  const storyboard = useStoryboard();
  if (!storyboard) {
    return <AbsoluteFill style={{backgroundColor: '#150E0B'}} />;
  }

  const cover = storyboard.cover;
  const image = cover?.image;
  const title = cover?.title ?? storyboard.title;
  const subtitle = cover?.subtitle;
  const paper = storyboard.style?.paper ?? '#F4E8D6';
  const ink = storyboard.style?.ink ?? '#2E211B';
  const accentAlt = storyboard.style?.accentAlt ?? '#C05B3F';

  return (
    <AbsoluteFill style={{backgroundColor: paper}}>
      {/* Panel superior: solo kicker + título, papel cálido. */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 700,
          background: `radial-gradient(circle at 22% 8%, #FFF9EF 0%, ${paper} 62%, #E8D6BC 100%)`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 138,
            left: 84,
            right: 84,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{width: 44, height: 2, backgroundColor: accentAlt}} />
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
        </div>

        <div
          style={{
            position: 'absolute',
            top: 208,
            left: 84,
            right: 84,
            fontSize: 100,
            lineHeight: 0.95,
            letterSpacing: -3,
            color: ink,
            fontFamily: `'${DISPLAY_FONT}', sans-serif`,
            fontWeight: 900,
            fontVariationSettings: "'SOFT' 80, 'WONK' 1, 'opsz' 144",
          }}
        >
          {title}
        </div>

        {subtitle ? (
          <div
            style={{
              position: 'absolute',
              top: 326,
              left: 88,
              right: 84,
              fontSize: 56,
              lineHeight: 1,
              letterSpacing: -1,
              color: accentAlt,
              fontFamily: `'${DISPLAY_FONT}', sans-serif`,
              fontWeight: 700,
              fontStyle: 'italic',
              fontVariationSettings: "'SOFT' 80, 'WONK' 1, 'opsz' 120",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      {/* Foto inferior, con grade cálido. */}
      <div
        style={{
          position: 'absolute',
          top: 700,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          backgroundColor: '#150E0B',
        }}
      >
        {image ? (
          <Img
            src={staticFile(image)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 55%',
              filter:
                'sepia(0.2) brightness(0.78) contrast(1.06) saturate(0.92)',
            }}
          />
        ) : null}
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(244,232,214,0.12) 0%, rgba(20,12,9,0) 18%, rgba(20,12,9,0.12) 62%, rgba(20,12,9,0.62) 100%)',
          }}
        />
      </div>

      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
