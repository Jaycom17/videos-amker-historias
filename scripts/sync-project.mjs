import {copyFile, mkdir, readFile, readdir, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..');
const PROJECTS = path.join(ROOT, 'projects');
const STUDIO_PUBLIC = path.join(ROOT, 'apps', 'studio', 'public');
const ACTIVE_FILE = path.join(PROJECTS, 'active.json');
const ACTIVE_STORYBOARD = path.join(STUDIO_PUBLIC, 'storyboard', 'active.json');
const AUDIO_FILES = ['voice.mp3', 'voice-data.json', 'voice.json'];
const VISUAL_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.mov']);

const fail = (message) => {
  console.error(`[sync] ${message}`);
  process.exit(1);
};

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const round2 = (value) => Math.round(value * 100) / 100;

const projectArg = process.argv.find((arg) => arg.startsWith('--project='))
  ?.slice('--project='.length)
  .trim();
const noActivate = process.argv.includes('--no-activate');

const active = await readJson(ACTIVE_FILE).catch(() => null);
const project = projectArg || active?.project || 'herencia';
if (!project) {
  fail('No hay proyecto activo. Usá --project=<id> o creá projects/active.json.');
}

const projectDir = path.join(PROJECTS, project);
const storyboardFile = path.join(projectDir, 'storyboard.json');
const storyboard = await readJson(storyboardFile).catch(() => null);
if (!storyboard) {
  fail(`No existe ${path.relative(ROOT, storyboardFile)}.`);
}

const audioBase = (storyboard.audio?.base ?? `audio/${project}`)
  .replace(/\\/g, '/')
  .replace(/^\/+|\/+$/g, '');
if (!/^audio(\/|$)/.test(audioBase) || audioBase.includes('..')) {
  fail(`audio.base inválido: "${audioBase}". Tiene que quedar dentro de public/audio.`);
}

const audioTarget = path.join(STUDIO_PUBLIC, audioBase);
const audioSource = path.join(projectDir, 'audio');
await mkdir(audioTarget, {recursive: true});

let copiedAudio = 0;
for (const file of AUDIO_FILES) {
  const source = path.join(audioSource, file);
  const fileStat = await stat(source).catch(() => null);
  if (!fileStat?.isFile()) {
    continue;
  }
  await copyFile(source, path.join(audioTarget, file));
  copiedAudio += 1;
}

const hasVoice = Boolean(
  await stat(path.join(audioTarget, 'voice.mp3')).catch(() => null),
);
const hasData = Boolean(
  await stat(path.join(audioTarget, 'voice-data.json')).catch(() => null),
);
if (!hasVoice || !hasData) {
  fail(
    `"${project}" no tiene voice.mp3 + voice-data.json. Ejecutá pnpm voice y pnpm analyze.`,
  );
}

const voice = await readJson(path.join(audioTarget, 'voice-data.json'));
if (!voice.words?.length) {
  fail('voice-data.json no tiene palabras indexadas.');
}

const scenes = [...storyboard.scenes].sort((a, b) => {
  const aIndex = a.fromWord ?? 0;
  const bIndex = b.fromWord ?? 0;
  return aIndex - bIndex;
});

for (const scene of scenes) {
  if (scene.fromWord !== undefined) {
    const word = voice.words[scene.fromWord];
    if (!word) {
      fail(`La escena "${scene.id}" apunta a fromWord ${scene.fromWord}, fuera de rango.`);
    }
    scene.from = round2(word.startMs / 1000);
  }
}

for (let index = 0; index < scenes.length; index += 1) {
  const scene = scenes[index];
  const next = scenes[index + 1];
  if (next && next.from > scene.from) {
    scene.to = next.from;
  } else {
    scene.to = round2(voice.durationMs / 1000);
  }
}

// Copia los visuales del proyecto a public/assets/<id>/ y resuelve las rutas.
const visualsSource = path.join(projectDir, 'visuals');
const visualsTarget = path.join(STUDIO_PUBLIC, 'assets', project);
await mkdir(visualsTarget, {recursive: true});
const visualFiles = await readdir(visualsSource).catch(() => []);
let copiedVisuals = 0;
for (const file of visualFiles) {
  const fileStat = await stat(path.join(visualsSource, file)).catch(() => null);
  if (!fileStat?.isFile()) {
    continue;
  }
  if (!VISUAL_EXTENSIONS.has(path.extname(file).toLowerCase())) {
    continue;
  }
  await copyFile(path.join(visualsSource, file), path.join(visualsTarget, file));
  copiedVisuals += 1;
}

const resolveVisual = (visual) => {
  if (!visual?.src) {
    return;
  }
  if (visual.src.startsWith('assets/')) {
    return;
  }
  visual.src = `assets/${project}/${path.basename(visual.src)}`;
};

for (const scene of scenes) {
  resolveVisual(scene.visual);
}
if (storyboard.cover?.image) {
  storyboard.cover.image = storyboard.cover.image.startsWith('assets/')
    ? storyboard.cover.image
    : `assets/${project}/${path.basename(storyboard.cover.image)}`;
}

storyboard.scenes = scenes;

await mkdir(path.dirname(ACTIVE_STORYBOARD), {recursive: true});
await writeFile(
  ACTIVE_STORYBOARD,
  `${JSON.stringify(storyboard, null, 2)}\n`,
  'utf8',
);

if (projectArg && active?.project !== project && !noActivate) {
  await writeFile(
    ACTIVE_FILE,
    `${JSON.stringify({project}, null, 2)}\n`,
    'utf8',
  );
}

const duration = (voice.durationMs / 1000).toFixed(1);
console.log(
  `[sync] ${project} → ${path.relative(ROOT, ACTIVE_STORYBOARD)} · ${duration}s · ${scenes.length} escenas · audio ${copiedAudio} archivo(s) · visuals ${copiedVisuals} archivo(s)`,
);
