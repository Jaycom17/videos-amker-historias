import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'apps', 'studio', 'public', 'fonts');

const fonts = [
  {
    file: 'Fraunces-Variable.ttf',
    urls: [
      'https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf',
    ],
  },
  {
    file: 'Figtree-Variable.ttf',
    urls: [
      'https://raw.githubusercontent.com/google/fonts/main/ofl/figtree/Figtree%5Bwght%5D.ttf',
    ],
  },
];

await mkdir(outDir, {recursive: true});

for (const font of fonts) {
  let saved = false;
  for (const url of font.urls) {
    try {
      const response = await fetch(url, {
        headers: {'user-agent': 'video-funny/0.1'},
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 50_000) {
        throw new Error(`archivo demasiado chico (${bytes.length} bytes)`);
      }
      await writeFile(path.join(outDir, font.file), bytes);
      console.log(`[font] ${font.file} (${Math.round(bytes.length / 1024)} KB)`);
      saved = true;
      break;
    } catch (error) {
      console.warn(`[font] ${font.file}: ${error.message}`);
    }
  }
  if (!saved) {
    console.error(`[font] no se pudo descargar ${font.file}`);
  }
}
