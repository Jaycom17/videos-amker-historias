import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'projects', 'herencia', 'visuals');

// Fotos de Pexels (licencia Pexels: uso comercial gratis, sin atribución obligatoria).
const items = [
  {
    name: '01-caja',
    id: '30521987',
    alt: 'A vintage rustic wooden box in an old workshop.',
  },
  {
    name: '10-abrir',
    id: '6917050',
    alt: 'Person opening a red tin box filled with vintage letters and postcards.',
  },
  {
    name: '02-casa',
    id: '17587644',
    alt: 'Vintage weather-beaten house exterior with ornate balcony and shuttered windows.',
  },
  {
    name: '03-cuidado',
    id: '10948905',
    alt: 'Elderly hands holding a vintage family photo.',
  },
  {
    name: '04-testamento',
    id: '8111815',
    alt: 'Justice figurine on a desk with a blurred female lawyer in the office.',
  },
  {
    name: '05-auto',
    id: '1600909',
    alt: 'View from a car interior with raindrops on the windshield and blurred lights at night.',
  },
  {
    name: '06-cartas',
    id: '37947885',
    alt: 'Assorted vintage handwritten letters on aged paper.',
  },
  {
    name: '07-escritura',
    id: '36824936',
    alt: 'Elegant letter with a red wax seal on a wooden desk.',
  },
  {
    name: '08-hermana',
    id: '25492966',
    alt: 'Silhouette of a woman walking down a monochrome corridor.',
  },
  {
    name: '09-casa-final',
    id: '16099197',
    alt: 'Back view of a woman with long hair silhouetted against a sunlit window.',
  },
  {
    name: 'cover',
    id: '16076657',
    alt: 'Vintage key resting on handwritten antique letters.',
  },
];

await mkdir(outDir, {recursive: true});
const manifest = [];

for (const item of items) {
  const url =
    `https://images.pexels.com/photos/${item.id}/pexels-photo-${item.id}.jpeg` +
    '?auto=compress&cs=tinysrgb&w=1080&h=1920&fit=crop';
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      accept: 'image/*',
    },
  });
  if (!response.ok) {
    throw new Error(`${item.name}: HTTP ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 20_000) {
    throw new Error(`${item.name}: imagen demasiado chica (${bytes.length} bytes)`);
  }
  await writeFile(path.join(outDir, `${item.name}.jpg`), bytes);
  manifest.push({
    file: `${item.name}.jpg`,
    source: `https://www.pexels.com/photo/${item.id}/`,
    photoId: item.id,
    alt: item.alt,
    license: 'Pexels License (free commercial use)',
  });
  console.log(`[stock] ${item.name}.jpg (${Math.round(bytes.length / 1024)} KB)`);
}

await writeFile(
  path.join(outDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);
console.log(`[stock] manifest.json (${manifest.length} imágenes)`);
