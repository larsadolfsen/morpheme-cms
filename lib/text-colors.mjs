export const TEXT_COLORS = ['accent', 'muted'];

export const colorClass = (name) => `mo-has-${name}-color`;

export const colorOpen = (name) => `<span class="${colorClass(name)}">`;
export const COLOR_CLOSE = '</span>';

const OPEN = new RegExp(`^<span class="mo-has-(${TEXT_COLORS.join('|')})-color">$`);
const COLORED = new RegExp(`<span class="mo-has-(${TEXT_COLORS.join('|')})-color">([\\s\\S]*?)</span>`, 'g');

export const colorOpened = (html) => String(html).match(OPEN)?.[1] ?? null;

export const withoutColors = (s) => String(s).replace(COLORED, '$2');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function coloredHtml(s, plain) {
  let some = false;
  const marked = String(s).replace(COLORED, (_, color, text) => {
    some = true;
    return `\uE000${TEXT_COLORS.indexOf(color)}${text}\uE001`;
  });
  if (!some) return undefined;
  return escape(plain(marked))
    .replace(/\uE000(\d)/g, (_, i) => colorOpen(TEXT_COLORS[Number(i)]))
    .replace(/\uE001/g, COLOR_CLOSE);
}
