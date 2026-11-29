import {copyFile, mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'projects', 'hija', 'visuals');

const newItems = [
  {name: '01-funeral', id: '6494464', alt: 'Misty cemetery with a cross and a bird.'},
  {name: '02-taller', id: '6106506', alt: 'Cluttered auto repair workshop with tools.'},
  {name: '04-cementerio', id: '6494464', alt: 'Misty cemetery with a cross and a bird.'},
  {name: '05-adn', id: '3908178', alt: 'Blood sample vial and slide for medical testing.'},
  {name: '07-colegio', id: '18339461', alt: 'Historic brick school building with trees.'},
  {name: '10-luna', id: '18940219', alt: 'Teenager with a backpack walking on a city street.'},
  {name: '12-adn-real', id: '3908178', alt: 'Blood sample vial and slide for medical testing.'},
  {name: '18-cuarto', id: '29100031', alt: 'Cozy room with a warm lamp on a nightstand.'},
  {name: '19-taller-final', id: '33146279', alt: 'Old toolbox with wrenches on a workbench.'},
  {name: 'cover', id: '10951196', alt: 'Father and child holding hands walking in winter.'},
];

const reused = [
  {name: '03-carla', from: 'herencia/visuals/03-cuidado.jpg', id: '10948905', alt: 'Elderly hands holding a vintage family photo.'},
  {name: '06-documentos', from: 'anillo/visuals/17-testamento.jpg', id: '8730977', alt: 'Hand signing a formal document.'},
  {name: '08-cartas', from: 'herencia/visuals/06-cartas.jpg', id: '37947885', alt: 'Assorted vintage handwritten letters.'},
  {name: '11-carta', from: 'herencia/visuals/07-escritura.jpg', id: '36824936', alt: 'Elegant letter with a red wax seal.'},
  {name: '13-abogada', from: 'anillo/visuals/11-abogada.jpg', id: '8111815', alt: 'Justice figurine on a desk with a blurred lawyer.'},
  {name: '14-grabacion', from: 'anillo/visuals/15-grabacion.jpg', id: '3943951', alt: 'Hands using a smartphone.'},
  {name: '15-juicio', from: 'casa/visuals/14-nulidad.jpg', id: '7654118', alt: 'Hand stamping documents at a desk.'},
  {name: '16-sentencia', from: 'anillo/visuals/17-testamento.jpg', id: '8730977', alt: 'Hand signing a formal document.'},
  {name: '17-abuela', from: 'anillo/visuals/07-suegra.jpg', id: '4661283', alt: 'Elderly woman hands with jewelry.'},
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
  console.log(`[hija] ${item.name}.jpg (${Math.round(bytes.length / 1024)} KB)`);
}

await copyFile(path.join(outDir, '02-taller.jpg'), path.join(outDir, '09-taller-noche.jpg'));
manifest.push({
  file: '09-taller-noche.jpg',
  source: 'https://www.pexels.com/photo/6106506/',
  photoId: '6106506',
  alt: 'Cluttered auto repair workshop with tools.',
  license: 'Pexels License (free commercial use)',
});
console.log('[hija] 09-taller-noche.jpg (reutilizada)');

for (const item of reused) {
  await copyFile(
    path.join(root, 'projects', item.from),
    path.join(outDir, `${item.name}.jpg`),
  );
  manifest.push({
    file: `${item.name}.jpg`,
    source: `https://www.pexels.com/photo/${item.id}/`,
    photoId: item.id,
    alt: item.alt,
    license: 'Pexels License (free commercial use)',
  });
  console.log(`[hija] ${item.name}.jpg (reutilizada)`);
}

await writeFile(
  path.join(outDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);
console.log(`[hija] manifest.json (${manifest.length} imágenes)`);
