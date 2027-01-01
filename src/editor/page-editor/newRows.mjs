import { blockIdsOf, isBlockRow, MEDIA_TYPES } from '../../../lib/blocks.mjs';

/** The blocks `page` places that the saved one doesn't, with what is inside them and their media.
 * @param {Record<string, any>} page @param {Record<string, any>} saved @param {Map<string, Record<string, any>>} byId */
export function newRowsOf(page, saved, byId) {
  const before = blockIdsOf(saved);
  const ids = new Set(blockIdsOf(page).filter((id) => !before.includes(id)));
  for (const id of ids) for (const inside of blockIdsOf(byId.get(id) ?? {})) ids.add(inside);
  const rows = [...byId.values()];
  const blocks = rows.filter((row) => ids.has(row['@id']) && isBlockRow(row));
  const used = JSON.stringify(blocks);
  return [...blocks, ...rows.filter((row) => MEDIA_TYPES.includes(row['@type']) && used.includes(`"${row['@id']}"`))];
}
