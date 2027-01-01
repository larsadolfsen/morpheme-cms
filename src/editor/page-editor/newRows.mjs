import { blockHtml, blockIdsOf, isBlockRow, MEDIA_TYPES } from '../../../lib/blocks.mjs';
import { PAGE_BLOCK, storedBlock, withEntryIds } from '../../../lib/storage/pageFileBlocks.mjs';
import { placesIn, withInside } from '../../../lib/storage/ownBlocks.mjs';

/** The blocks `page` places that the saved one doesn't, with what is inside them and their media.
 * @param {Record<string, any>} page @param {Record<string, any>} saved @param {Map<string, Record<string, any>>} byId */
export function newRowsOf(page, saved, byId) {
  const before = blockIdsOf(saved);
  const rows = [...byId.values()];
  const added = blockIdsOf(page).filter((id) => !before.includes(id));
  const ids = withInside(added, placesIn(rows));
  const blocks = rows.filter((row) => ids.has(row['@id']) && isBlockRow(row));
  const used = JSON.stringify(blocks);
  return [...blocks, ...rows.filter((row) => MEDIA_TYPES.includes(row['@type']) && used.includes(`"${row['@id']}"`))];
}

/** A new block as it is stored, from what a person filled in, or null for one that has no stored form yet.
 * @param {string} type @param {Record<string, any>} props @param {() => string} newId */
export function newBlockOf(type, props, newId) {
  const [[, , , name, json]] = blockHtml(type, props).matchAll(PAGE_BLOCK);
  const block = storedBlock(name, json);
  return block && { ...withEntryIds(block, newId), '@id': newId() };
}
