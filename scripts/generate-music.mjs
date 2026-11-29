import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.join(root, 'apps', 'studio', 'public', 'audio', 'music.wav');

const sampleRate = 44100;
const duration = 40;
const channels = 2;
const totalFrames = Math.floor(sampleRate * duration);
const bytesPerSample = 2;
const dataSize = totalFrames * channels * bytesPerSample;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(channels, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * channels * bytesPerSample, 28);
buffer.writeUInt16LE(channels * bytesPerSample, 32);
buffer.writeUInt16LE(16, 34);
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

// Progresión en Re menor: Dm → Bb → Gm → A. Cada acorde dura 10 s.
const progression = [
  {start: 0, end: 10, freqs: [73.42, 174.61, 220.0]},
  {start: 10, end: 20, freqs: [58.27, 146.83, 174.61]},
  {start: 20, end: 30, freqs: [49.0, 116.54, 146.83]},
  {start: 30, end: 40, freqs: [55.0, 138.59, 164.81]},
];

const chordAt = (time) =>
  progression.find((chord) => time >= chord.start && time < chord.end) ??
  progression[progression.length - 1];

const crossfade = (time, chord) => {
  const local = time - chord.start;
  const length = chord.end - chord.start;
  const fade = Math.min(1, local / 1.6, (length - local) / 1.6);
  return Math.max(0, fade);
};

for (let frame = 0; frame < totalFrames; frame += 1) {
  const t = frame / sampleRate;
  const fadeIn = Math.min(1, t / 0.06);
  const fadeOut = Math.min(1, (duration - t) / 0.06);
  const globalFade = Math.max(0, fadeIn * fadeOut);
  const chord = chordAt(t);
  const chordGain = crossfade(t, chord) * 0.55;
  const tremolo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.055 * t);

  let left = 0;
  let right = 0;

  chord.freqs.forEach((frequency, index) => {
    const amplitude = [0.14, 0.075, 0.045][index] ?? 0.04;
    const phase = index * 1.1;
    const detune = 1 + (index % 2 === 0 ? 0.0012 : -0.0012);
    left += amplitude * Math.sin(2 * Math.PI * frequency * detune * t + phase);
    right +=
      amplitude *
      Math.sin(2 * Math.PI * frequency * (2 - detune) * t + phase + 0.5);
  });

  // Drone grave y aire lejano.
  const drone = 0.065 * Math.sin(2 * Math.PI * 36.71 * t);
  const air =
    0.008 *
    Math.sin(2 * Math.PI * 660 * t + Math.sin(2 * Math.PI * 0.05 * t) * 1.2);

  // Pulso lento tipo latido, muy bajo.
  const beatPhase = t % 2.0;
  const heartbeat =
    beatPhase < 0.16 ? 0.05 * Math.sin(2 * Math.PI * 52 * t) * (1 - beatPhase / 0.16) : 0;

  const gain = globalFade * tremolo * chordGain;
  left = Math.max(-1, Math.min(1, (left + drone + air + heartbeat) * gain));
  right = Math.max(-1, Math.min(1, (right + drone + air + heartbeat) * gain));

  const offset = 44 + frame * 4;
  buffer.writeInt16LE(Math.round(left * 32767), offset);
  buffer.writeInt16LE(Math.round(right * 32767), offset + 2);
}

writeFileSync(out, buffer);
console.log(`wrote ${path.relative(root, out)} (${duration}s suspense loop)`);
