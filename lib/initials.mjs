export function initials(title) {
  const word =
    String(title ?? '')
      .trim()
      .split(/\s+/)[0] ?? '';
  const chars = Array.from(word).filter((c) => /[\p{L}\p{N}]/u.test(c));
  if (!chars.length) return '#';
  const [first, second] = chars;
  return (first + (second ?? '')).toLocaleUpperCase();
}
