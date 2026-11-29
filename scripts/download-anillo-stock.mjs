import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'projects', 'anillo', 'visuals');

const items = [
  {name: '01-anillo', id: '13091862', alt: 'Hands with gemstone rings under natural light.'},
  {name: '02-cena', id: '13979148', alt: 'Refined table arrangement with glasses and cutlery.'},
  {name: '03-anillo-detalle', id: '25758264', alt: 'Close-up of a green gemstone ring on a hand.'},
  {name: '04-caja', id: '18362749', alt: 'Gold ring in a decorative box.'},
  {name: '05-bolso', id: '3973974', alt: 'Hand placing a smartphone into a black handbag.'},
  {name: '06-hallazgo', id: '22434773', alt: 'Brown leather handbag on a light background.'},
  {name: '07-suegra', id: '4661283', alt: 'Elderly woman hands with jewelry on marble.'},
  {name: '08-auto', id: '1600909', alt: 'Car interior with rain on the windshield at night.'},
  {name: '09-telefono', id: '10302621', alt: 'Hand picking up a vintage rotary phone.'},
  {name: '10-mensajes', id: '10302621', alt: 'Hand picking up a vintage rotary phone.'},
  {name: '11-abogada', id: '8111815', alt: 'Justice figurine on a desk with a blurred lawyer.'},
  {name: '12-policia', id: '13702504', alt: 'Hand dialing a classic rotary phone.'},
  {name: '13-comisaria', id: '9606925', alt: 'Silhouette in a modern illuminated hallway.'},
  {name: '14-valeria', id: '25492966', alt: 'Silhouette of a woman walking down a corridor.'},
  {name: '15-grabacion', id: '3943951', alt: 'Hands using a smartphone.'},
  {name: '16-abuela', id: '17066490', alt: 'Adult and elderly women hands showing affection.'},
  {name: '17-testamento', id: '8730977', alt: 'Hand signing a formal document on a wooden table.'},
  {name: '18-divorcio', id: '5387261', alt: 'Woman signing a contract with a gold pen.'},
  {name: '19-anillo-caja', id: '8997971', alt: 'Vintage script paper with rings and flowers.'},
  {name: '20-cocina', id: '34941860', alt: 'Handwritten recipe book on a wooden table.'},
  {name: 'cover', id: '4544718', alt: 'Diamond ring on handwritten calligraphy.'},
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
