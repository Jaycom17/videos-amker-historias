const pad = (value, size = 2) => String(value).padStart(size, '0');

const time = (ms, separator = ',') => {
  const total = Math.max(0, Math.round(ms));
  const hours = Math.floor(total / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);
  const millis = total % 1000;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}${separator}${pad(millis, 3)}`;
};

export const buildSentenceCues = (words, options = {}) => {
  const maxWords = options.maxWords ?? 14;
  const maxDurationMs = options.maxDurationMs ?? 6500;
  const holdMs = options.holdMs ?? 180;
  const cues = [];
  let current = [];

  const flush = () => {
    if (current.length === 0) {
      return;
    }
    cues.push({
      startMs: current[0].startMs,
      endMs: current[current.length - 1].endMs,
      text: current.map((word) => word.text).join(' '),
    });
    current = [];
  };

  for (const word of words) {
    current.push(word);
    const duration = word.endMs - current[0].startMs;
    const strongEnd = /[.!?…]["'»)]*$/.test(word.text);
    if (strongEnd || current.length >= maxWords || duration >= maxDurationMs) {
      flush();
    }
  }
  flush();

  for (let index = 0; index < cues.length; index += 1) {
    const cue = cues[index];
    const next = cues[index + 1];
    cue.endMs = Math.min(
      cue.endMs + holdMs,
      next ? next.startMs - 20 : cue.endMs + holdMs,
    );
  }

  return cues;
};

export const toSrt = (cues) =>
  cues
    .map(
      (cue, index) =>
        `${index + 1}\n${time(cue.startMs)} --> ${time(cue.endMs)}\n${cue.text}\n`,
    )
    .join('\n');

export const toVtt = (cues) =>
  `WEBVTT\n\n${cues
    .map(
      (cue) =>
        `${time(cue.startMs, '.')} --> ${time(cue.endMs, '.')}\n${cue.text}\n`,
    )
    .join('\n')}`;
