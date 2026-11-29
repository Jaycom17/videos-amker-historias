import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'apps', 'studio', 'public', 'audio');
const sampleRate = 44100;

const writeWav = (name, duration, sampleAt) => {
  const channels = 2;
  const totalFrames = Math.floor(sampleRate * duration);
  const dataSize = totalFrames * channels * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * 2, 28);
  buffer.writeUInt16LE(channels * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let peak = 0;
  const samples = [];
  for (let frame = 0; frame < totalFrames; frame += 1) {
    const t = frame / sampleRate;
    const [left, right] = sampleAt(t);
    peak = Math.max(peak, Math.abs(left), Math.abs(right));
    samples.push([left, right]);
  }
  const normalize = peak > 0 ? 0.85 / peak : 1;
  samples.forEach(([left, right], frame) => {
    const offset = 44 + frame * 4;
    buffer.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, left * normalize)) * 32767),
      offset,
    );
    buffer.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, right * normalize)) * 32767),
      offset + 2,
    );
  });
  writeFileSync(path.join(outDir, name), buffer);
  console.log(`wrote ${name} (${duration}s)`);
};

// Golpe grave para revelaciones.
writeWav('boom.wav', 1.4, (t) => {
  const env = Math.exp(-3.2 * t);
  const click = t < 0.008 ? (Math.random() * 2 - 1) * 0.5 : 0;
  const low = Math.sin(2 * Math.PI * 54 * t) * 0.8;
  const sub = Math.sin(2 * Math.PI * 36.7 * t) * 0.5;
  const value = (low + sub) * env + click;
  return [value, value * 0.92];
});

// Vibración de teléfono.
writeWav('phone.wav', 1.6, (t) => {
  const pulse = t % 0.42 < 0.28 ? 1 : 0;
  const env = Math.min(1, t / 0.02) * Math.min(1, (1.6 - t) / 0.05);
  const buzz =
    Math.sin(2 * Math.PI * 150 * t) * 0.55 +
    Math.sin(2 * Math.PI * 300 * t) * 0.18;
  const modulation = 0.65 + 0.35 * Math.sin(2 * Math.PI * 28 * t);
  const value = buzz * modulation * pulse * env;
  return [value, value];
});

// Papel / carta.
writeWav('paper.wav', 0.9, (t) => {
  const env = Math.min(1, t / 0.015) * Math.exp(-4.2 * t);
  const noise = (Math.random() * 2 - 1) * 0.45;
  const crackle = Math.random() > 0.985 ? Math.random() * 0.6 : 0;
  const value = (noise + crackle) * env;
  return [value, value * 0.85];
});
