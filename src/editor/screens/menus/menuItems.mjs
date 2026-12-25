import { movedList } from '../../../../theme/behaviors/sortable/moveItem.mjs';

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

/** Moved one place up (-1) or down (1) among its siblings.
 * @param {MenuItem[]} items @param {string} id @param {number} by @returns {MenuItem[]} */
export const moved = (items, id, by) => changed(items, id, (list, index) => movedList(list, index, index + by));

/** Made the last sub-item of the sibling above it. @param {MenuItem[]} items @param {string} id @returns {MenuItem[]} */
export function movedIn(items, id) {
  const place = placeOf(items, id);
  if (!place || place.index === 0) return items;
  return addedUnder(removed(items, id), place.list[place.index - 1]['@id'], place.list[place.index]);
}

/** Moved out a level, right after the item it was under. @param {MenuItem[]} items @param {string} id @returns {MenuItem[]} */
export function movedOut(items, id) {
  const place = placeOf(items, id);
  if (!place?.parent) return items;
  return addedAfter(removed(items, id), place.parent['@id'], place.list[place.index]);
}
