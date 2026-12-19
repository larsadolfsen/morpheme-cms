/** @typedef {import('../src/standard/buttons/fields').Button} Button */
/** @typedef {{ button: Button | null, phone: boolean, menuSide: 'start' | 'end', search: string | null, readingProgress: boolean, scrollBehavior: 'Sticky' | 'Static' | 'HideOnScroll' }} Header */

/**
 * Reads src/data/header.json's content. Missing or wrong → defaults.
 * @param {unknown} raw
 * @returns {Header}
 */
export function headerOf(raw) {
  const data = raw && typeof raw === 'object' ? /** @type {Record<string, any>} */ (raw) : {};
  const { enabled, phone, ...button } = data.button && typeof data.button === 'object' ? data.button : { enabled: false };
  const search = data.search && typeof data.search === 'object' ? data.search : {};
  return {
    search: search.enabled === true ? String(search.label ?? '').trim() : null,
    button: enabled === true ? button : null,
    phone: phone !== false,
    menuSide: data.menuSide === 'end' ? 'end' : 'start',
    readingProgress: data.readingProgress === true,
    scrollBehavior: data.scrollBehavior === 'Static' || data.scrollBehavior === 'HideOnScroll' ? data.scrollBehavior : 'Sticky',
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
