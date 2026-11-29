import {spawn} from 'node:child_process';
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {buildCaptionPages} from './lib/caption-pages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dirArg = process.argv.find((arg) => arg.startsWith('--dir='))?.slice(6);
const fpsArg = process.argv.find((arg) => arg.startsWith('--fps='))?.slice(6);
const FPS = Number(fpsArg) || 30;

const activeProject = async () => {
  try {
    const raw = await readFile(
      path.join(root, 'projects', 'active.json'),
      'utf8',
    );
    return JSON.parse(raw).project || 'herencia';
  } catch {
    return 'herencia';
  }
};

const audioDir = dirArg
  ? path.resolve(root, dirArg)
  : path.join(
      root,
      'apps',
      'studio',
      'public',
      'audio',
      await activeProject(),
    );
const voiceJsonPath = path.join(audioDir, 'voice.json');
const voiceMp3Path = path.join(audioDir, 'voice.mp3');
const voiceDataPath = path.join(audioDir, 'voice-data.json');

const SAMPLE_RATE = 16000;

const decodeToPcm = (input) =>
  new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-v',
      'error',
      '-i',
      input,
      '-f',
      'f32le',
      '-ac',
      '1',
      '-ar',
      String(SAMPLE_RATE),
      'pipe:1',
    ]);

    const chunks = [];
    const errors = [];

    ffmpeg.stdout.on('data', (chunk) => chunks.push(chunk));
    ffmpeg.stderr.on('data', (chunk) => errors.push(chunk));
    ffmpeg.on('error', reject);
    ffmpeg.on('close', (code) => {
      if (code !== 0) {
        reject(
          new Error(
            `ffmpeg exited with ${code}: ${Buffer.concat(errors).toString()}`,
          ),
        );
        return;
      }
      resolve(Buffer.concat(chunks));
    });
  });

const main = async () => {
  const voice = JSON.parse(await readFile(voiceJsonPath, 'utf8'));
  const pcm = await decodeToPcm(voiceMp3Path);
  let samples;
  try {
    samples = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
  } catch {
    const copy = Uint8Array.from(pcm);
    samples = new Float32Array(copy.buffer, 0, copy.length / 4);
  }
  const durationSec = samples.length / SAMPLE_RATE;
  const frameCount = Math.max(
    1,
    Math.ceil((voice.durationMs / 1000) * FPS) + 6,
  );

  const raw = new Array(frameCount).fill(0);
  const step = SAMPLE_RATE / FPS;

  for (let frame = 0; frame < frameCount; frame += 1) {
    const start = Math.floor(frame * step);
    const end = Math.min(samples.length, Math.floor((frame + 1) * step));
    if (end <= start) {
      raw[frame] = 0;
      continue;
    }
    let sum = 0;
    for (let i = start; i < end; i += 1) {
      const value = samples[i];
      sum += value * value;
    }
    raw[frame] = Math.sqrt(sum / (end - start));
  }

  const peak = Math.max(...raw, 1e-9);
  let smoothed = 0;
  const envelope = raw.map((value) => {
    const normalized = value / peak;
    const attack = 0.72;
    const release = 0.22;
    const coefficient = normalized > smoothed ? attack : release;
    smoothed += (normalized - smoothed) * coefficient;
    if (smoothed < 0.055) {
      return 0;
    }
    return Math.min(1, Math.pow(smoothed, 0.62));
  });

  const pages = buildCaptionPages(voice.words, voice.durationMs);
  const payload = {
    ...voice,
    fps: FPS,
    durationSec,
    pages,
    envelope,
  };

  await writeFile(voiceDataPath, JSON.stringify(payload, null, 2), 'utf8');

  const activeFrames = envelope.filter((value) => value > 0.05).length;
  console.log(`decoded: ${durationSec.toFixed(2)} s`);
  console.log(`frames: ${frameCount} @ ${FPS} fps`);
  console.log(`speech frames: ${activeFrames}`);
  console.log(`pages: ${pages.length}`);
  console.log(`wrote: ${voiceDataPath}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
