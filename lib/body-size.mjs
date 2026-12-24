export const BODY_SIZES = ['medium', 'small'];

const CLASSES = { medium: 'mo-typescale-body-medium', small: 'mo-typescale-body-small' };

/** The class of a paragraph in this size, from a fixed list; '' for any other size. @param {string} size */
export const bodySizeClass = (size) => (Object.hasOwn(CLASSES, size) ? CLASSES[size] : '');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const unescape = (s) =>
  s
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const LINE = new RegExp(`^<p class="(${BODY_SIZES.map(bodySizeClass).join('|')})">([^<]*)</p>$`);

/** The line of HTML of a paragraph in this size with this text; a size not in the list gives a paragraph with no class.
 * @param {string} size @param {string} text */
export const bodySizeHtml = (size, text) => {
  const name = bodySizeClass(size);
  return `<p${name ? ` class="${name}"` : ''}>${escape(String(text))}</p>`;
};

/** The size and text of a line of HTML, or null for any other HTML, and for a line the editor would not write back the same.
 * @param {string} html @returns {{ size: string; text: string } | null} */
export function bodySizeText(html) {
  const line = String(html).trim();
  const found = line.match(LINE);
  if (!found) return null;
  const size = found[1].slice('mo-typescale-body-'.length);
  const text = unescape(found[2]);
  return bodySizeHtml(size, text) === line ? { size, text } : null;
}
