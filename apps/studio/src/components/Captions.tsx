import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CaptionPage, VoiceData} from '@vf/schema';
import {TEXT_FONT} from '../fonts';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const activePage = (pages: CaptionPage[], ms: number) =>
  pages.find((page) => ms >= page.startMs && ms < page.endMs) ?? null;

export const Captions = ({
  data,
  accent = '#E8A45C',
  text = '#FFF7EA',
  outline = '#2A1A12',
}: {
  data: VoiceData;
  accent?: string;
  text?: string;
  outline?: string;
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const page = activePage(data.pages, ms);
  const enter = page
    ? interpolate(ms, [page.startMs, page.startMs + 90], [0, 1], clamp)
    : 1;

  return (
    <>
      {/* Degradado inferior cálido para que el texto se lea sobre cualquier imagen. */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(20,12,9,0) 52%, rgba(20,12,9,0.32) 74%, rgba(20,12,9,0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      {page ? (
        <div
          style={{
            position: 'absolute',
            left: 76,
            right: 76,
            bottom: 286,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: enter,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: '0 16px',
              maxWidth: 930,
              textAlign: 'center',
            }}
          >
            {page.tokens.map((token, index) => {
              const isActive = ms >= token.startMs && ms < token.endMs + 90;
              return (
                <span
                  key={`${token.text}-${index}`}
                  style={{
                    fontFamily: `'${TEXT_FONT}', 'Nunito Sans', sans-serif`,
                    fontWeight: 800,
                    fontSize: 75,
                    lineHeight: 1.04,
                    letterSpacing: -0.4,
                    color: isActive ? accent : text,
                    WebkitTextStroke: `2.5px ${outline}`,
                    paintOrder: 'stroke fill',
                    textShadow: isActive
                      ? `0 7px 0 rgba(42,26,18,0.5), 0 0 26px ${accent}55`
                      : '0 7px 0 rgba(42,26,18,0.5), 0 0 18px rgba(42,26,18,0.6)',
                    transform: isActive
                      ? 'translateY(-3px) scale(1.04)'
                      : 'none',
                    display: 'inline-block',
                  }}
                >
                  {token.text}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}
    </>
  );
};
