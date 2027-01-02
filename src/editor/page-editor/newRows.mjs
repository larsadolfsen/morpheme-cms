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

/** `held` with what differs between `from` and `to`. What neither of them has stays as it is, and so does the ID of a list's entry. */
function patched(held, from, to) {
  if (same(from, to)) return held;
  if ([held, from, to].every(Array.isArray)) {
    const left = new Set(from.keys());
    const take = (fits) => {
      const at = [...left].find((each) => fits(from[each], each)) ?? -1;
      left.delete(at);
      return at;
    };
    const places = to.map((each) => take((was) => (each?.['@id'] ? was?.['@id'] === each['@id'] : same(was, each))));
    return to.map((each, place) => {
      const at = places[place] < 0 && from.length === to.length ? take((_, was) => was === place) : places[place];
      if (at < 0) return each;
      const { '@id': id } = Object(from[at]);
      return patched(held[at], from[at], id && isObject(each) ? { '@id': id, ...each } : each);
    });
  }
  if (![held, from, to].every(isObject) || from.contentUrl !== to.contentUrl) return to;
  const keys = [...new Set([...Object.keys(held), ...Object.keys(to)])].filter((key) => key in to || !(key in from));
  return Object.fromEntries(keys.map((key) => [key, patched(held[key], from[key], to[key])]));
}

/** A stored block with what a person changed in its settings, `from` what they were `to` what they are.
 * @param {Record<string, any>} row @param {Record<string, any>} from @param {Record<string, any>} to @returns {Record<string, any>} */
export const changedBlockOf = (row, from, to) => {
  const type = /** @type {string} */ (editorTypeOf(row));
  return withEntryIds(patched(row, storedForm(type, from), storedForm(type, to)), (id) => id ?? newId());
};
