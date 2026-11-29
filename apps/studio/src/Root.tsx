import {Composition, staticFile} from 'remotion';
import {StoryboardSchema, VoiceDataSchema} from '@vf/schema';
import {Avatar} from './Avatar';
import {Cover} from './Cover';
import {StoryVideo} from './StoryVideo';
import {ACTIVE_STORYBOARD_PATH, audioBaseOf} from './story/paths';
import {computeDurationInFrames} from './story/runtime';

const FPS = 30;

const formatIssues = (issues: {path: PropertyKey[]; message: string}[]) =>
  issues
    .map((issue) => `${issue.path.map(String).join('.')}: ${issue.message}`)
    .join('\n');

const calculateStoryboardMetadata = async () => {
  const response = await fetch(staticFile(ACTIVE_STORYBOARD_PATH));
  if (!response.ok) {
    throw new Error(
      `No se pudo cargar ${ACTIVE_STORYBOARD_PATH} (${response.status}). Ejecutá pnpm sync.`,
    );
  }
  const parsed = StoryboardSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error(`Storyboard inválido:\n${formatIssues(parsed.error.issues)}`);
  }
  const storyboard = parsed.data;

  let voiceMs = 0;
  try {
    const audioBase = audioBaseOf(storyboard.audio?.base, storyboard.id);
    const voiceResponse = await fetch(staticFile(`${audioBase}/voice-data.json`));
    if (voiceResponse.ok) {
      const voice = VoiceDataSchema.safeParse(await voiceResponse.json());
      if (voice.success) {
        voiceMs = voice.data.durationMs;
      }
    }
  } catch {
    // Sin voz, la duración la manda el storyboard.
  }

  return {
    durationInFrames: computeDurationInFrames(storyboard, voiceMs, FPS),
  };
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="StoryVideo"
      component={StoryVideo}
      durationInFrames={300}
      fps={FPS}
      width={1080}
      height={1920}
      calculateMetadata={calculateStoryboardMetadata}
    />
    <Composition
      id="Cover"
      component={Cover}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Avatar"
      component={Avatar}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1080}
    />
  </>
);
