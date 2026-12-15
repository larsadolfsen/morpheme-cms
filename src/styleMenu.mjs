const LISTS = ['bullet', 'check', 'ordered'];
const HEADINGS = ['h1', 'h2', 'h3'];

/** Whether the cursor is in a list item. @param {Iterable<string>} active */
export const inListItem = (active) => LISTS.some((name) => new Set(active).has(name));

/** Whether the cursor is in a heading. @param {Iterable<string>} active */
export const inHeading = (active) => HEADINGS.some((name) => new Set(active).has(name));

/**
 * The rows of the Text style menu, in order: the heading levels the text may have (`levels`: 1, 2, 3), a divider ('-'), then the body sizes (the largest first, as the headings: Body large, medium, small),
 * Label (where the line can be one) and Quote. Ids: 'h1' ... 'h3', '-', 'large', 'medium', 'small', 'label', 'quote'.
 * @param {Iterable<string>} active
 * @param {number[]} levels
 * @returns {string[]}
 */
export function styleRows(active, levels) {
  const on = new Set(active);
  const list = inListItem(on);
  const heading = inHeading(on);
  const rows = list ? [] : levels.map((level) => `h${level}`);
  if (rows.length) rows.push('-');
  rows.push('large', 'medium', 'small');
  if (!list && on.has('labelable')) rows.push('label');
  if (!list && !heading) rows.push('-', 'quote');
  return rows;
}

/** The list rows (Bulleted, Check, Numbered): none in a heading. @param {Iterable<string>} active @returns {string[]} */
export const listRows = (active) => (inHeading(active) ? [] : LISTS);
