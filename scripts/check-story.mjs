import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argProject = process.argv.find((arg) => arg.startsWith('--project='))
  ?.slice('--project='.length)
  .trim();
const active = await readFile(path.join(root, 'projects', 'active.json'), 'utf8')
  .then((raw) => JSON.parse(raw))
  .catch(() => ({project: 'herencia'}));
const project = argProject || active.project || 'herencia';
const dir = path.join(root, 'projects', project);

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const script = (await readFile(path.join(dir, 'script.txt'), 'utf8')).trim();
const meta = await readJson(path.join(dir, 'story-meta.json'));
const scenes = await readJson(path.join(dir, 'scenes.json'));

const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[.,!?;:¡¿"“”«»()…\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const words = script.split(/\s+/).filter(Boolean).length;
const rate = Number(String(meta.audio?.rate ?? '+0%').replace(/[^0-9-]/g, '')) || 0;
const wpm = 155 * (1 + rate / 100);
const minutes = words / wpm;
const seconds = Math.round(minutes * 60);
const mm = Math.floor(seconds / 60);
const ss = String(seconds % 60).padStart(2, '0');

const warnings = [];
const ok = [];

if (words < 450) warnings.push(`Guion corto: ${words} palabras. Para 3 min apuntá a 500–700.`);
else if (words > 1700) warnings.push(`Guion largo: ${words} palabras. Para 7 min el techo es ~1.600.`);
else ok.push(`Guion: ${words} palabras ≈ ${mm}:${ss} a ${Math.round(wpm)} wpm.`);

const sceneSeconds = seconds / scenes.length;
if (sceneSeconds < 10) warnings.push(`Demasiadas escenas: una cada ${sceneSeconds.toFixed(0)} s. Bajá a 12–18 para 3 min.`);
else if (sceneSeconds > 30) warnings.push(`Pocas escenas: una cada ${sceneSeconds.toFixed(0)} s. Sumá 2–4 imágenes.`);
else ok.push(`Escenas: ${scenes.length}, una cada ${sceneSeconds.toFixed(0)} s.`);

const scriptNormalized = normalize(script);
for (const scene of scenes) {
  if (!scriptNormalized.includes(normalize(scene.marker))) {
    warnings.push(`El marcador de "${scene.id}" no aparece en el guion: "${scene.marker}".`);
  }
  const file = path.join(dir, 'visuals', scene.visual.src);
  const fileStat = await stat(file).catch(() => null);
  if (!fileStat?.isFile()) {
    warnings.push(`Falta el visual "${scene.visual.src}" de la escena "${scene.id}".`);
  }
}

if (!meta.disclosure) warnings.push('Falta el disclosure de ficción/IA.');
if (!meta.hashtags?.length) warnings.push('Faltan hashtags.');
if (!meta.cta) warnings.push('Falta CTA.');

const hook = script.split(/\n\s*\n/)[0] ?? '';
const hookWords = hook.split(/\s+/).filter(Boolean).length;
if (hookWords < 20 || hookWords > 40) {
  warnings.push(`Hook de ${hookWords} palabras; apuntá a 20–40.`);
} else {
  ok.push(`Hook: ${hookWords} palabras.`);
}

console.log(`\n[check] ${project}`);
for (const line of ok) console.log(`  ✓ ${line}`);
for (const line of warnings) console.log(`  ! ${line}`);
console.log('\nScorecard manual (1–10): hook, apuesta, injusticia, protagonista, especificidad, diálogo, twist, pago, originalidad, ritmo.');
console.log('Publicá solo si suma 36/50 o más.');
