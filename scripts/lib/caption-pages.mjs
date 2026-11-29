/**
 * Paginado de subtítulos. Mantiene el estilo de 2–3 palabras por página, pero
 * corta en puntuación y evita huérfanos siempre que sea posible.
 */

const STRONG_END = /[.!?…]["'»)]*$/;
const SOFT_END = /[,;:]["'»)]*$/;

const normalizeToken = (token) => ({
  text: String(token.text ?? '').trim(),
  startMs: Number(token.startMs ?? 0),
  endMs: Number(token.endMs ?? 0),
});

export const buildCaptionPages = (
  words,
  durationMs,
  options = {},
) => {
  const maxWords = options.maxWords ?? 3;
  const maxChars = options.maxChars ?? 26;
  const maxDurationMs = options.maxDurationMs ?? 1600;
  const holdMs = options.holdMs ?? 180;

  const tokens = words.map(normalizeToken).filter((word) => word.text);
  const pages = [];
  let current = [];

  const flush = () => {
    if (current.length === 0) {
      return;
    }
    pages.push({
      startMs: current[0].startMs,
      endMs: current[current.length - 1].endMs,
      tokens: current,
    });
    current = [];
  };

  for (const word of tokens) {
    const start = current[0]?.startMs ?? word.startMs;
    const chars = current.reduce(
      (sum, item) => sum + item.text.length + 1,
      0,
    );
    const tooLong =
      current.length >= maxWords ||
      word.endMs - start > maxDurationMs ||
      chars + word.text.length > maxChars;
    if (tooLong && current.length > 0) {
      flush();
    }

    current.push(word);

    if (STRONG_END.test(word.text) && current.length >= 2) {
      flush();
    } else if (SOFT_END.test(word.text) && current.length >= 3) {
      flush();
    }
  }
  flush();

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const nextStart = pages[index + 1]?.startMs ?? null;
    const naturalEnd = page.endMs + holdMs;
    const maxEnd = nextStart ?? durationMs;
    page.endMs = Math.min(
      Math.max(naturalEnd, page.endMs + 40),
      maxEnd,
    );
  }

  return pages;
};
