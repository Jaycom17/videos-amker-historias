import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {
  copyFile,
  mkdir,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const args = process.argv.slice(2);
const getArg = (name) => {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
};
const hasFlag = (name) => args.includes(`--${name}`);

const project = getArg('project') || 'herencia';
const textFile = getArg('text-file');
const outDir = getArg('out-dir');
const providerArg = getArg('provider');
const providersArg = getArg('providers') || process.env.TTS_PROVIDERS || 'edge,elevenlabs';
const voice = getArg('voice') || 'es-MX-DaliaNeural';
const voiceId =
  getArg('voice-id') || process.env.ELEVENLABS_VOICE_ID || '';
const rate = getArg('rate') || '+8%';
const pitch = getArg('pitch') || '+0Hz';
const force = hasFlag('force');

if (!textFile || !outDir) {
  console.error('Uso: node scripts/tts.mjs --text-file=... --out-dir=... [--project=...]');
  process.exit(1);
}

const text = (await readFile(path.resolve(root, textFile), 'utf8')).trim();
if (!text) {
  console.error('El guion está vacío.');
  process.exit(1);
}

const cacheRoot = path.join(
  root,
  'projects',
  project,
  'audio',
  'cache',
);
const targetDir = path.resolve(root, outDir);
const providerOrder = [...new Set(
  (providerArg ? [providerArg, ...providersArg.split(',')] : providersArg.split(','))
    .map((item) => item.trim())
    .filter(Boolean),
)];

const hashFor = (provider) =>
  createHash('sha256')
    .update(
      JSON.stringify({
        provider,
        text,
        voice,
        voiceId,
        rate,
        pitch,
        model: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
      }),
    )
    .digest('hex');

const run = (command, commandArgs) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, {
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

const copyEntry = async (entry) => {
  await mkdir(targetDir, {recursive: true});
  await copyFile(path.join(entry, 'voice.mp3'), path.join(targetDir, 'voice.mp3'));
  await copyFile(
    path.join(entry, 'voice.json'),
    path.join(targetDir, 'voice.json'),
  );
};

const edgeProvider = async (entry) => {
  await mkdir(entry, {recursive: true});
  await run('python', [
    'scripts/generate-voice.py',
    '--text-file',
    path.relative(root, path.resolve(root, textFile)),
    '--out-dir',
    path.relative(root, entry),
    '--voice',
    voice,
    '--rate',
    rate,
    '--pitch',
    pitch,
  ]);
  const payload = JSON.parse(
    await readFile(path.join(entry, 'voice.json'), 'utf8'),
  );
  payload.provider = 'edge';
  await writeFile(
    path.join(entry, 'voice.json'),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  );
};

const alignmentWords = (alignment) => {
  const chars = alignment.characters ?? [];
  const starts = alignment.character_start_times_seconds ?? [];
  const ends = alignment.character_end_times_seconds ?? [];
  const words = [];
  let current = null;
  const flush = () => {
    if (!current) {
      return;
    }
    words.push(current);
    current = null;
  };
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    const startMs = Number(starts[index] ?? 0) * 1000;
    const endMs = Number(ends[index] ?? starts[index] ?? 0) * 1000;
    if (/\s/.test(char)) {
      flush();
      continue;
    }
    if (!current) {
      current = {text: char, startMs, endMs};
    } else {
      current.text += char;
      current.endMs = Math.max(current.endMs, endMs);
    }
    if (/[.!?…]/.test(char)) {
      flush();
    }
  }
  flush();
  return words;
};

const elevenLabsProvider = async (entry) => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('Falta ELEVENLABS_API_KEY.');
  }
  const selectedVoice =
    voiceId ||
    (voice.includes('-Neural') ? '' : voice) ||
    '21m00Tcm4TlvDq8ikWAM';
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
      selectedVoice,
    )}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.4,
          similarity_boost: 0.75,
        },
      }),
    },
  );
  if (!response.ok) {
    throw new Error(
      `ElevenLabs ${response.status}: ${(await response.text()).slice(0, 500)}`,
    );
  }
  const json = await response.json();
  if (!json.audio_base64) {
    throw new Error('ElevenLabs no devolvió audio_base64.');
  }
  const alignment = json.normalized_alignment ?? json.alignment;
  if (!alignment?.characters?.length) {
    throw new Error('ElevenLabs no devolvió alignment para los timings.');
  }
  const words = alignmentWords(alignment);
  const last = words.at(-1);
  const payload = {
    text,
    provider: 'elevenlabs',
    voice: selectedVoice,
    rate: '',
    pitch: '',
    durationMs: last ? Math.round(last.endMs) : 0,
    words,
  };
  await mkdir(entry, {recursive: true});
  await writeFile(
    path.join(entry, 'voice.mp3'),
    Buffer.from(json.audio_base64, 'base64'),
  );
  await writeFile(
    path.join(entry, 'voice.json'),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  );
};

const providers = {
  edge: edgeProvider,
  elevenlabs: elevenLabsProvider,
};

const errors = [];
for (const provider of providerOrder) {
  const generate = providers[provider];
  if (!generate) {
    errors.push(`${provider}: proveedor desconocido`);
    continue;
  }
  if (provider === 'elevenlabs' && !process.env.ELEVENLABS_API_KEY) {
    errors.push('elevenlabs: falta ELEVENLABS_API_KEY');
    continue;
  }
  const hash = hashFor(provider);
  const entry = path.join(cacheRoot, hash);
  const cached = await stat(path.join(entry, 'voice.mp3')).catch(() => null);
  try {
    if (!force && cached?.isFile()) {
      await copyEntry(entry);
      console.log(`[tts] provider=${provider} cache=hit ${path.relative(root, entry)}`);
      process.exit(0);
    }
    console.log(`[tts] provider=${provider} cache=miss`);
    await generate(entry);
    await copyEntry(entry);
    console.log(
      `[tts] provider=${provider} cache=write ${path.relative(root, entry)}`,
    );
    process.exit(0);
  } catch (error) {
    await rm(entry, {recursive: true, force: true}).catch(() => undefined);
    errors.push(`${provider}: ${error instanceof Error ? error.message : error}`);
    console.error(`[tts] provider=${provider} falló: ${errors.at(-1)}`);
  }
}

console.error(`[tts] no se pudo generar la voz.\n- ${errors.join('\n- ')}`);
process.exit(1);
