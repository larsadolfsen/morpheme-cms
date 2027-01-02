import { blockIdsOf, isBlockRow, MEDIA_TYPES, storedForm } from '../../../lib/blocks.mjs';
import { editorTypeOf, withEntryIds } from '../../../lib/storage/pageFileBlocks.mjs';
import { placesIn, withInside } from '../../../lib/storage/ownBlocks.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** What a stored block says, without when and how it was saved. @param {Record<string, any>} [row] */
export const contentOf = ({ dateModified: _time, creativeWorkStatus: _status, ...content } = {}) => content;

/** Whether two stored blocks say the same. @param {Record<string, any>} [a] @param {Record<string, any>} [b] */
export const hasSameContent = (a, b) => a === b || same(contentOf(a), contentOf(b));

/** The blocks of `page` that aren't what is `stored`.
 * @param {Record<string, any>} page @param {Map<string, Record<string, any>>} byId @param {Map<string, Record<string, any>>} stored */
export const changedIn = (page, byId, stored) => blockIdsOf(page).filter((id) => !hasSameContent(byId.get(id), stored.get(id)));

/** The blocks `page` places that the saved one doesn't, or that aren't what is `stored`, with what is inside them and their media. Each
 * has the time of its `stored` version.
 * @param {Record<string, any>} page @param {Record<string, any>} saved @param {Map<string, Record<string, any>>} byId
 * @param {Map<string, Record<string, any>>} [stored] */
export function newRowsOf(page, saved, byId, stored = byId) {
  const before = blockIdsOf(saved);
  const rows = [...byId.values()];
  const added = blockIdsOf(page).filter((id) => !before.includes(id));
  const ids = withInside([...added, ...changedIn(page, byId, stored)], placesIn(rows));
  const blocks = rows
    .filter((row) => ids.has(row['@id']) && isBlockRow(row))
    .map((row) => (stored.has(row['@id']) ? { ...row, dateModified: stored.get(row['@id'])?.dateModified } : row));
  const used = JSON.stringify(blocks);
  return [...blocks, ...rows.filter((row) => MEDIA_TYPES.includes(row['@type']) && used.includes(`"${row['@id']}"`))];
}

/** A short ID for a new block or entry. */
export const newId = () => crypto.randomUUID().slice(0, 8);

/** A new block as it is stored, from what a person filled in.
 * @param {string} type @param {Record<string, any>} props */
export const newBlockOf = (type, props) => ({ ...withEntryIds(storedForm(type, props), newId), '@id': newId() });

const withoutPlace = (entry) => (isObject(entry) ? { ...entry, position: undefined } : entry);
const nameOf = (entry) => entry?.item?.name ?? entry?.name;
const SAME_ENTRY = [
  (was, now) => (now?.['@id'] ? was?.['@id'] === now['@id'] : same(withoutPlace(was), withoutPlace(now))),
  (was, now) => !now?.['@id'] && Boolean(nameOf(now)) && nameOf(was) === nameOf(now),
];

/** An image that is only an address, as the object it is stored as. */
const asImage = (value, held) =>
  typeof value === 'string' && held.contentUrl === value ? { '@type': held['@type'], contentUrl: value } : value;

/** `held` with what differs between `from` and `to`. What neither of them has stays as it is, and so does the ID of a list's entry. */
function patched(held, from, to) {
  if (same(from, to)) return held;
  if ([held, from, to].every(Array.isArray)) {
    const left = new Set(from.keys());
    const places = new Map();
    for (const fits of [...SAME_ENTRY, (_was, _now, at, place) => from.length === to.length && at === place])
      to.forEach((each, place) => {
        const at = places.has(place) ? undefined : [...left].find((at) => fits(from[at], each, at, place));
        if (at === undefined) return;
        left.delete(at);
        places.set(place, at);
      });
    return to.map((each, place) => {
      const at = places.get(place);
      if (at === undefined) return each;
      const { '@id': id } = Object(from[at]);
      return patched(held[at], from[at], id && isObject(each) ? { '@id': id, ...each } : each);
    });
  }
  if (!isObject(held)) return to;
  const [was, now] = [from, to].map((each) => asImage(each, held));
  if (![was, now].every(isObject) || was.contentUrl !== now.contentUrl) return to;
  const keys = [...new Set([...Object.keys(held), ...Object.keys(now)])].filter((key) => key in now || !(key in was));
  return Object.fromEntries(keys.map((key) => [key, patched(held[key], was[key], now[key])]));
}

/** A stored block with what a person changed in its settings, `from` what they were `to` what they are.
 * @param {Record<string, any>} row @param {Record<string, any>} from @param {Record<string, any>} to @returns {Record<string, any>} */
export const changedBlockOf = (row, from, to) => {
  const type = /** @type {string} */ (editorTypeOf(row));
  return withEntryIds(patched(row, storedForm(type, from), storedForm(type, to)), (id) => id ?? newId());
};
