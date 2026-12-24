export const BODY_LARGE_CLASS = 'mo-typescale-body-large';

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const LINE = new RegExp(`^<p class="${BODY_LARGE_CLASS}">([^<]*)</p>$`);

/** The line of HTML of an intro paragraph with this text. @param {string} text */
export const bodyLargeHtml = (text) => `<p class="${BODY_LARGE_CLASS}">${escape(String(text))}</p>`;

/** The text of an intro paragraph's line of HTML, or null for any other HTML, and for a line the editor would not write
 * back the same. @param {string} html @returns {string | null} */
export function bodyLargeText(html) {
  const line = String(html).trim();
  const found = line.match(LINE);
  if (!found) return null;
  const text = unescape(found[1]);
  return bodyLargeHtml(text) === line ? text : null;
}
