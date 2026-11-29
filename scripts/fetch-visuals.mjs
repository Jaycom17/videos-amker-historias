import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'projects', 'herencia', 'visuals');
const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice(7);

const style =
  'cinematic film still, 35mm, moody family drama, vertical 9:16 portrait composition, muted teal shadows and warm amber light, fine film grain, shallow depth of field, realistic, intimate, faceless, no text, no watermark';

const visuals = [
  {
    name: '01-caja',
    prompt: `Extreme close-up of a middle-aged Latina woman's hands holding an old wooden box tied with a faded blue ribbon on a dark wooden dining table, only the hands and the box are visible, face completely out of frame, scattered legal papers and reading glasses, warm lamp light from the left, deep shadows, ${style}`,
  },
  {
    name: '02-casa',
    prompt: `Exterior of a modest two-story Spanish-style family house at dusk after rain, wet pavement reflecting warm light, warm glow in the lace-curtained windows, single porch light, quiet suburban street, ${style}, no people`,
  },
  {
    name: '03-cuidado',
    prompt: `Close-up of a woman's hands holding an old black-and-white family photograph beside a bedside table with medicine bottles and a glass of water, soft window light, warm and sad atmosphere, ${style}`,
  },
  {
    name: '04-testamento',
    prompt: `Dark mahogany lawyer's desk with an open will document, a set of brass house keys, and two women's hands folded on the table, warm desk lamp, tense atmosphere, shot from a low angle across the desk, no legible text, ${style}`,
  },
  {
    name: '05-auto',
    prompt: `A woman's hands resting on the steering wheel of an old car at night, a wooden box with a faded blue ribbon on the passenger seat, rain streaking the windshield, streetlights as warm bokeh, ${style}`,
  },
  {
    name: '06-cartas',
    prompt: `Overhead shot of twelve handwritten letters spread on a dark wooden table, an old black-and-white photograph of a grandmother, a cup of tea, warm lamp light, paper texture, intimate atmosphere, no legible text, ${style}`,
  },
  {
    name: '07-escritura',
    prompt: `Close-up of an old notarized property deed with a red wax seal and a fountain pen on a dark wooden desk, a woman's hand resting beside it, warm side light, deep shadows, no legible text, ${style}`,
  },
  {
    name: '08-hermana',
    prompt: `A woman in a dark coat standing in a hallway with her back to the camera, holding a handbag, a warm living room glowing through an open door, cold blue shadows, tension and finality, ${style}, faceless`,
  },
  {
    name: '09-casa-final',
    prompt: `A woman's silhouette from behind standing in a sunlit living room with lace curtains, holding a framed handwritten letter, dust motes floating in the morning light, warm amber tones, quiet relief, ${style}, faceless`,
  },
  {
    name: 'cover',
    prompt: `A single brass house key resting on top of a handwritten letter on a dark wooden table, dramatic warm side light, deep teal shadows, negative space at the top for a title, cinematic vertical video cover, ${style}`,
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const download = async (item, attempt = 1) => {
  const seed = [...item.name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const url =
    'https://image.pollinations.ai/prompt/' +
    encodeURIComponent(item.prompt) +
    `?width=1080&height=1920&seed=${seed}&model=flux&nologo=true&enhance=false&negative_prompt=${encodeURIComponent('face, portrait, eyes, mouth, glasses, watermark, logo, text, extra fingers, deformed hands')}`;
  const response = await fetch(url, {
    headers: {
      'user-agent': 'video-funny/0.1 (+https://opencode.ai)',
      accept: 'image/*',
    },
  });
  if (!response.ok) {
    throw new Error(`${item.name}: HTTP ${response.status}`);
  }
  const type = response.headers.get('content-type') ?? '';
  if (!type.startsWith('image/')) {
    const text = await response.text();
    throw new Error(`${item.name}: respuesta no-imagen (${type}): ${text.slice(0, 200)}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 20_000) {
    throw new Error(`${item.name}: imagen demasiado chica (${bytes.length} bytes)`);
  }
  await writeFile(path.join(outDir, `${item.name}.jpg`), bytes);
  console.log(`[visual] ${item.name}.jpg (${Math.round(bytes.length / 1024)} KB)`);
};

await mkdir(outDir, {recursive: true});
const selected = only ? visuals.filter((item) => item.name === only) : visuals;
if (selected.length === 0) {
  console.error(`No existe el visual "${only}".`);
  process.exit(1);
}

for (const item of selected) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      await download(item, attempt);
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      console.warn(`[visual] ${item.name}: intento ${attempt} falló: ${error.message}`);
      await sleep(2500 * attempt);
    }
  }
  if (lastError) {
    console.error(`[visual] ${item.name}: no se pudo generar.`);
  }
  await sleep(1200);
}
