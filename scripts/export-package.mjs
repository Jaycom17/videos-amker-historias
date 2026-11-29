import {spawn} from 'node:child_process';
import {copyFile, mkdir, readFile, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSentenceCues, toSrt, toVtt} from './lib/subtitles.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const active = JSON.parse(
  await readFile(path.join(root, 'projects', 'active.json'), 'utf8'),
).project;
const project = active || 'herencia';
const projectDir = path.join(root, 'projects', project);
const renderDir = path.join(root, 'renders', project);
const input = path.join(root, 'apps', 'studio', 'out', `${project}.mp4`);
const output = path.join(renderDir, `${project}.mp4`);

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} salió con código ${code}`));
      }
    });
  });

const readJson = async (file) => {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
};

const inputStat = await stat(input).catch(() => null);
if (!inputStat?.isFile()) {
  console.error(
    `[export] Falta ${path.relative(root, input)}. Ejecutá pnpm render primero.`,
  );
  process.exit(1);
}

await mkdir(renderDir, {recursive: true});

const storyboard = await readJson(path.join(projectDir, 'storyboard.json'));
const voice = await readJson(path.join(projectDir, 'audio', 'voice-data.json'));
const publish = (await readJson(path.join(projectDir, 'publish.json'))) ?? {};

if (!storyboard || !voice) {
  console.error('[export] Faltan storyboard.json o voice-data.json.');
  process.exit(1);
}

// -14 LUFS es el objetivo de TikTok/YouTube; el video no se re-encodea.
await run('ffmpeg', [
  '-y',
  '-i',
  input,
  '-map',
  '0:v:0',
  '-map',
  '0:a:0',
  '-c:v',
  'copy',
  '-af',
  'loudnorm=I=-14:TP=-1.5:LRA=11',
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  '-ar',
  '48000',
  '-movflags',
  '+faststart',
  output,
]);

const cues = buildSentenceCues(voice.words);
await writeFile(path.join(renderDir, `${project}.srt`), toSrt(cues), 'utf8');
await writeFile(path.join(renderDir, `${project}.vtt`), toVtt(cues), 'utf8');

const coverSource = path.join(renderDir, 'cover-9x16.png');
const posterSource = path.join(renderDir, 'poster.png');
const cover = (await stat(coverSource).catch(() => null))?.isFile()
  ? 'cover-9x16.png'
  : null;
const poster = (await stat(posterSource).catch(() => null))?.isFile()
  ? 'poster.png'
  : null;

const title = publish.title ?? storyboard.title;
const description = publish.description ?? '';
const rawHashtags = publish.tags ?? storyboard.hashtags ?? [];
const hashtags = rawHashtags.map((tag) =>
  tag.startsWith('#') ? tag : `#${tag}`,
);
const disclosure =
  storyboard.disclosure ?? 'Historia de ficción. Contenido generado con IA.';

const metadata = {
  id: project,
  title,
  description,
  hashtags,
  disclosure,
  durationSec:
    Math.round(
      (voice.durationMs / 1000 +
        (storyboard.audio?.tailSeconds ?? 1.4)) *
        10,
    ) / 10,
  resolution: '1080x1920',
  fps: 30,
  voice: voice.voice,
  provider: voice.provider,
  files: {
    video: `${project}.mp4`,
    cover,
    poster,
    srt: `${project}.srt`,
    vtt: `${project}.vtt`,
  },
  generatedAt: new Date().toISOString(),
};

await writeFile(
  path.join(renderDir, 'metadata.json'),
  `${JSON.stringify(metadata, null, 2)}\n`,
  'utf8',
);

const caption = [description, hashtags.join(' ')].filter(Boolean).join('\n\n');
await writeFile(
  path.join(renderDir, 'tiktok.md'),
  `# ${title}\n\n**Video:** ${project}.mp4\n**Cover:** ${cover ?? '—'}\n\n## Caption\n\n${caption}\n\n## Disclosure\n\n${disclosure}\n`,
  'utf8',
);

console.log(`[export] renders/${project}/${project}.mp4`);
console.log(`[export] renders/${project}/${project}.srt`);
console.log(`[export] renders/${project}/metadata.json`);
console.log(`[export] renders/${project}/tiktok.md`);
