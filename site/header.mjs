/** @typedef {{ text: string, menuSide: 'start' | 'end', readingProgress: boolean, scrollBehavior: 'Sticky' | 'Static' | 'HideOnScroll' }} Header */

/**
 * Reads src/data/header.json's content. Missing or wrong → defaults.
 * @param {unknown} raw
 * @returns {Header}
 */
export function headerOf(raw) {
  const data = raw && typeof raw === 'object' ? /** @type {Record<string, any>} */ (raw) : {};
  return {
    text: typeof data.text === 'string' ? data.text : '',
    menuSide: data.menuSide === 'end' ? 'end' : 'start',
    readingProgress: data.readingProgress === true,
    scrollBehavior: data.scrollBehavior === 'Static' || data.scrollBehavior === 'HideOnScroll' ? data.scrollBehavior : 'Sticky',
  };
}

const SEARCH_LINE = /data-block="search"/;

/**
 * The header's text split by lines (each block is a line of its own): the Search block's lines, always in the bar, and the rest, the
 * buttons, which are in the bar from 600 dp up and at the bottom of the navigation drawer.
 * @param {string} text
 * @returns {{ search: string, actions: string }}
 */
export function headerBlocks(text) {
  const lines = text.split('\n');
  return {
    search: lines.filter((line) => SEARCH_LINE.test(line)).join('\n'),
    actions: lines.filter((line) => !SEARCH_LINE.test(line)).join('\n'),
  };
}

/** @typedef {{ label: string, href: string }} NavLink */
/** @typedef {NavLink & { children?: NavLink[] }} NavItem */

/**
 * The main menu's items (menu.json) as the header draws them: the sub-items in alphabetical order (Danish order: ae, oe and aa letters last).
 * @template {NavItem} T
 * @param {T[]} items
 * @returns {T[]}
 */
export const sortedNav = (items) =>
  items.map((item) =>
    item.children ? { ...item, children: [...item.children].sort((a, b) => a.label.localeCompare(b.label, 'da')) } : item,
  );
