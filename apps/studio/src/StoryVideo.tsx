import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Scene, Sfx, Storyboard} from '@vf/schema';
import {Captions} from './components/Captions';
import {EndCard} from './components/EndCard';
import {Grain} from './components/Grain';
import {TitleOverlay} from './components/TitleOverlay';
import {VisualScene} from './components/VisualScene';
import {audioBaseOf} from './story/paths';
import {useStoryboard} from './story/useStoryboard';
import {useVoiceData} from './story/useVoiceData';

const SFX_FILES: Partial<Record<Sfx, string>> = {
  whoosh: 'whoosh.wav',
  boom: 'boom.wav',
  phone: 'phone.wav',
  paper: 'paper.wav',
};

const StoryContent = ({storyboard}: {storyboard: Storyboard}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audioBase = audioBaseOf(storyboard.audio?.base, storyboard.id);
  const data = useVoiceData(audioBase);

  if (!data) {
    return <AbsoluteFill style={{backgroundColor: '#150E0B'}} />;
  }

  const scenes = [...storyboard.scenes].sort((a, b) => a.from - b.from);
  const voiceEndFrame = Math.ceil((data.durationMs / 1000) * fps);
  const tailFrames = Math.ceil((storyboard.audio?.tailSeconds ?? 1.1) * fps);
  const envelope = data.envelope ?? [];
  const env =
    envelope.length > 0
      ? envelope[Math.min(frame, envelope.length - 1)] ?? 0
      : 0;
  const baseMusic = storyboard.audio?.musicVolume ?? 0.075;
  const musicVolume = Math.max(baseMusic * 0.35, baseMusic - env * 0.04);
  const accent = storyboard.style?.accent ?? '#E8A45C';
  const accentAlt = storyboard.style?.accentAlt ?? '#C05B3F';
  const text = storyboard.style?.text ?? '#FFF7EA';
  const outline = storyboard.style?.outline ?? '#2A1A12';
  const paper = storyboard.style?.paper ?? '#F4E8D6';
  const ink = storyboard.style?.ink ?? '#2E211B';
  const kicker =
    storyboard.style?.kicker ??
    (storyboard.genre === 'family-drama'
      ? 'HISTORIA DE FAMILIA'
      : 'UNA HISTORIA');

  return (
    <AbsoluteFill style={{backgroundColor: '#150E0B'}}>
      {scenes.map((scene: Scene) => {
        const startFrame = Math.round(scene.from * fps);
        const endFrame = Math.round(scene.to * fps);
        const fadeFrames = scene.transition === 'cut' ? 0 : 10;
        const durationInFrames = Math.max(
          1,
          endFrame - startFrame + fadeFrames,
        );
        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <VisualScene
              scene={scene}
              durationInFrames={durationInFrames}
              fadeFrames={fadeFrames}
            />
          </Sequence>
        );
      })}

      <Grain opacity={storyboard.style?.grain ?? 0.09} />

      <TitleOverlay
        kicker={kicker}
        accentAlt={accentAlt}
        text={paper}
      />

      <Captions data={data} accent={accent} text={text} outline={outline} />

      <Sequence from={voiceEndFrame} durationInFrames={tailFrames}>
        <EndCard
          cta={storyboard.cta}
          disclosure={
            storyboard.disclosure ??
            'Historia de ficción. Contenido generado con IA.'
          }
          paper={paper}
          ink={ink}
          accentAlt={accentAlt}
        />
      </Sequence>

      <Audio src={staticFile(`${audioBase}/voice.mp3`)} />

      {storyboard.audio?.music !== false ? (
        <Audio
          loop
          src={staticFile('audio/music.wav')}
          volume={musicVolume}
        />
      ) : null}

      {storyboard.audio?.sfx !== false
        ? scenes.map((scene) => {
            const file = SFX_FILES[scene.sfx];
            if (!file) {
              return null;
            }
            return (
              <Sequence
                key={`sfx-${scene.id}`}
                from={Math.max(0, Math.round(scene.from * fps) - 3)}
                durationInFrames={Math.round(1.1 * fps)}
              >
                <Audio
                  src={staticFile(`audio/${file}`)}
                  volume={scene.sfx === 'boom' ? 0.24 : 0.18}
                />
              </Sequence>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

export const StoryVideo = () => {
  const storyboard = useStoryboard();
  if (!storyboard) {
    return <AbsoluteFill style={{backgroundColor: '#150E0B'}} />;
  }
  return <StoryContent storyboard={storyboard} />;
};
