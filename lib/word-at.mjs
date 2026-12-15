const IN_WORD = /[\p{L}\p{M}\p{N}_'’-]/u;
const LETTER = /[\p{L}\p{N}]/u;

export function wordAt(text, offset) {
  const inWord = (i) => i >= 0 && i < text.length && IN_WORD.test(text[i]);
  if (!inWord(offset - 1) && !inWord(offset)) return null;
  let from = offset;
  let to = offset;
  while (inWord(from - 1)) from--;
  while (inWord(to)) to++;
  while (from < to && !LETTER.test(text[from])) from++;
  while (to > from && !LETTER.test(text[to - 1])) to--;
  return from < to ? { from, to } : null;
}
