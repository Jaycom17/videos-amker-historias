import {copyFile, mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'projects', 'casa', 'visuals');

const newItems = [
  {name: '01-casa', id: '20219148', alt: 'Illuminated townhouse on a peaceful street at dusk.'},
  {name: '02-llaves', id: '20270229', alt: 'Close-up of a wooden door with a key in the lock.'},
  {name: '03-puerta', id: '12748725', alt: 'Warmly illuminated front door at night.'},
  {name: '07-banco', id: '7111576', alt: 'Pen, calculator and cash on a notepad.'},
  {name: '12-martin', id: '11038242', alt: 'Silhouette of a man standing in a dark doorway.'},
  {name: '14-nulidad', id: '7654118', alt: 'Hand stamping documents at a desk.'},
];

const reused = [
  {name: '04-telefono', from: 'anillo/visuals/09-telefono.jpg', id: '10302621', alt: 'Hand picking up a vintage rotary phone.'},
  {name: '05-madre', from: 'herencia/visuals/03-cuidado.jpg', id: '10948905', alt: 'Elderly hands holding a vintage family photo.'},
  {name: '06-poder', from: 'anillo/visuals/17-testamento.jpg', id: '8730977', alt: 'Hand signing a formal document.'},
  {name: '08-grabacion', from: 'anillo/visuals/15-grabacion.jpg', id: '3943951', alt: 'Hands using a smartphone.'},
  {name: '09-abogada', from: 'anillo/visuals/11-abogada.jpg', id: '8111815', alt: 'Justice figurine on a desk with a blurred lawyer.'},
  {name: '10-notario', from: 'anillo/visuals/17-testamento.jpg', id: '8730977', alt: 'Hand signing a formal document.'},
  {name: '11-mensajes', from: 'anillo/visuals/10-mensajes.jpg', id: '10302621', alt: 'Hand picking up a vintage rotary phone.'},
  {name: '13-legal', from: 'anillo/visuals/17-testamento.jpg', id: '8730977', alt: 'Hand signing a formal document.'},
  {name: '15-casa', from: 'casa/visuals/01-casa.jpg', id: '20219148', alt: 'Illuminated townhouse on a peaceful street at dusk.'},
  {name: '16-manos', from: 'anillo/visuals/16-abuela.jpg', id: '17066490', alt: 'Adult and elderly women hands showing affection.'},
  {name: '17-cocina', from: 'anillo/visuals/20-cocina.jpg', id: '34941860', alt: 'Handwritten recipe book on a wooden table.'},
];

await mkdir(outDir, {recursive: true});
const manifest = [];

for (const item of newItems) {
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
  console.log(`[casa] ${item.name}.jpg (${Math.round(bytes.length / 1024)} KB)`);
}

// La casa se reutiliza para el regreso, el cierre y la portada, con otros encuadres.
await copyFile(
  path.join(outDir, '01-casa.jpg'),
  path.join(outDir, '18-atardecer.jpg'),
);
await copyFile(
  path.join(outDir, '01-casa.jpg'),
  path.join(outDir, 'cover.jpg'),
);
for (const name of ['18-atardecer', 'cover']) {
  manifest.push({
    file: `${name}.jpg`,
    source: 'https://www.pexels.com/photo/20219148/',
    photoId: '20219148',
    alt: 'Illuminated townhouse on a peaceful street at dusk.',
    license: 'Pexels License (free commercial use)',
  });
  console.log(`[casa] ${name}.jpg (reutilizada)`);
}

for (const item of reused) {
  const source = path.join(root, 'projects', item.from);
  await copyFile(source, path.join(outDir, `${item.name}.jpg`));
  manifest.push({
    file: `${item.name}.jpg`,
    source: `https://www.pexels.com/photo/${item.id}/`,
    photoId: item.id,
    alt: item.alt,
    license: 'Pexels License (free commercial use)',
  });
  console.log(`[casa] ${item.name}.jpg (reutilizada)`);
}

await writeFile(
  path.join(outDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);
console.log(`[casa] manifest.json (${manifest.length} imágenes)`);
