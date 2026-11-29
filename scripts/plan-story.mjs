import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {StoryboardSchema} from '../packages/schema/dist/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const projectArg = process.argv.find((arg) => arg.startsWith('--project='))
  ?.slice('--project='.length)
  .trim();
const active = await readFile(path.join(root, 'projects', 'active.json'), 'utf8')
  .then((raw) => JSON.parse(raw))
  .catch(() => ({project: 'herencia'}));
const project = projectArg || active.project || 'herencia';
const dir = path.join(root, 'projects', project);

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[.,!?;:¡¿"“”«»()…\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const meta = await readJson(path.join(dir, 'story-meta.json'));
const draftScenes = await readJson(path.join(dir, 'scenes.json'));
const voice = await readJson(path.join(dir, 'audio', 'voice.json'));
const words = voice.words.map((word) => normalize(word.text));

const findMarker = (marker) => {
  const target = normalize(marker);
  if (!target) {
    return -1;
  }
  const targetWords = target.split(' ');
  const maxWindow = Math.min(words.length, targetWords.length + 4);
  for (let index = 0; index < words.length; index += 1) {
    for (let size = targetWords.length; size <= maxWindow; size += 1) {
      if (index + size > words.length) {
        break;
      }
      const joined = words.slice(index, index + size).join(' ');
      if (joined === target || joined.startsWith(`${target} `)) {
        return index;
      }
    }
  }
  return -1;
};

const scenes = draftScenes.map((scene, index) => {
  const fromWord = findMarker(scene.marker);
  if (fromWord < 0) {
    throw new Error(
      `No encontré el marcador de la escena "${scene.id}": "${scene.marker}"`,
    );
  }
  return {
    id: scene.id,
    from: 0,
    to: 0,
    fromWord,
    visual: scene.visual,
    transition: scene.transition ?? 'fade',
    sfx: scene.sfx ?? 'none',
    ...(scene.emphasis ? {emphasis: scene.emphasis} : {}),
  };
});

for (let index = 0; index < scenes.length; index += 1) {
  const next = scenes[index + 1];
  if (next) {
    scenes[index].toWord = Math.max(
      scenes[index].fromWord,
      next.fromWord - 1,
    );
  } else {
    scenes[index].toWord = words.length - 1;
  }
}

const storyboard = {
  ...meta,
  scenes,
};

const parsed = StoryboardSchema.safeParse(storyboard);
if (!parsed.success) {
  console.error(parsed.error.issues);
  process.exit(1);
}

await writeFile(
  path.join(dir, 'storyboard.json'),
  `${JSON.stringify(storyboard, null, 2)}\n`,
  'utf8',
);

console.log(
  `[plan] ${project}: ${scenes.length} escenas · ${voice.words.length} palabras`,
);
for (const scene of scenes) {
  console.log(
    `  ${scene.id.padEnd(18)} fromWord=${String(scene.fromWord).padStart(4)}  "${scene.visual.src}"`,
  );
}
