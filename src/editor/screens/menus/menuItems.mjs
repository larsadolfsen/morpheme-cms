/**
 * The items of a menu as the Menu screen changes them. Every function answers a new list and leaves the given one as it was.
 *
 * @typedef {{ '@type': 'SiteNavigationElement', '@id': string, name?: string, icon?: string, about?: { '@id': string },
 *   url?: string, opensInNewTab?: boolean, hasPart?: MenuItem[] }} MenuItem
 */

/** @param {MenuItem} item @param {MenuItem[]} children @returns {MenuItem} */
function without(item, children) {
  const { hasPart, ...rest } = item;
  return children.length ? { ...rest, hasPart: children } : rest;
}

/** The list that holds the item, with its place in it and the item it is under. @returns {{ list: MenuItem[], index: number, parent: MenuItem | null } | null} */
export function placeOf(items, id, parent = null) {
  for (const [index, item] of items.entries()) {
    if (item['@id'] === id) return { list: items, index, parent };
    const found = placeOf(item.hasPart ?? [], id, item);
    if (found) return found;
  }
  return null;
}

/** Changes the list that holds the item. @param {MenuItem[]} items @param {string} id @param {(list: MenuItem[], index: number) => MenuItem[]} change @returns {MenuItem[]} */
function changed(items, id, change) {
  const index = items.findIndex((item) => item['@id'] === id);
  if (index >= 0) return change(items, index);
  return items.map((item) => (item.hasPart ? without(item, changed(item.hasPart, id, change)) : item));
}

/** @param {MenuItem[]} items @param {MenuItem} item @returns {MenuItem[]} */
export const replaced = (items, item) => changed(items, item['@id'], (list, index) => list.with(index, item));

/** @param {MenuItem[]} items @param {string} id @returns {MenuItem[]} */
export const removed = (items, id) => changed(items, id, (list, index) => list.toSpliced(index, 1));

/** With `item` right after the item `id`. @param {MenuItem[]} items @param {string} id @param {MenuItem} item @returns {MenuItem[]} */
export const addedAfter = (items, id, item) => changed(items, id, (list, index) => list.toSpliced(index + 1, 0, item));

/** With `item` as the last sub-item of the item `id`.
 * @param {MenuItem[]} items @param {string} id @param {MenuItem} item @returns {MenuItem[]} */
export const addedUnder = (items, id, item) =>
  changed(items, id, (list, index) => list.with(index, { ...list[index], hasPart: [...(list[index].hasPart ?? []), item] }));

/** Moved, with its sub-items, under `parent` (null: the top level), before the sibling `before` (null: last).
 * @param {MenuItem[]} items @param {{ id: string, parent: string | null, before: string | null }} move @returns {MenuItem[]} */
export function movedTo(items, { id, parent, before }) {
  const place = placeOf(items, id);
  if (!place) return items;
  const put = (list) =>
    list.toSpliced(before === null ? list.length : list.findIndex((item) => item['@id'] === before), 0, place.list[place.index]);
  const rest = removed(items, id);
  return parent === null
    ? put(rest)
    : changed(rest, parent, (list, index) => list.with(index, { ...list[index], hasPart: put(list[index].hasPart ?? []) }));
}

/** The names of the top-level items with nothing to open but their sub-items. The site shows none of them while submenus are off.
 * @param {MenuItem[]} items @param {Map<string, { url?: string }>} pages @returns {string[]} */
export const withoutLink = (items, pages) =>
  items.flatMap(({ name, about, url }) => (name && !(about ? pages.get(about['@id'])?.url : url) ? [name] : []));

/** @param {MenuItem} item @returns {number} */
const levelsUnder = (item) => (item.hasPart?.length ? 1 + Math.max(...item.hasPart.map(levelsUnder)) : 0);

/** The rows the screen shows, top to bottom, as the pick up and move behavior reads them.
 * @param {MenuItem[]} items @param {ReadonlySet<string>} folded @returns {{ id: string, depth: number, below: number }[]} */
export const rowsOf = (items, folded, depth = 0) =>
  items.flatMap((item) =>
    folded.has(item['@id'])
      ? [{ id: item['@id'], depth, below: levelsUnder(item) }]
      : [{ id: item['@id'], depth, below: 0 }, ...rowsOf(item.hasPart ?? [], folded, depth + 1)],
  );
