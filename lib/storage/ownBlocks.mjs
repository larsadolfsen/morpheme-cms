import { blockIdsOf, isBlockRow, withPlaced } from '../blocks.mjs';
import { withEntryIds } from './pageFileBlocks.mjs';

/** @typedef {{ id: string, isBlock: boolean, blocks: string[] }} Place the blocks one version of a document places */
/** @typedef {ReturnType<typeof placesIn>} Places */

/** The places of `documents`, to look up from a document and from a block. @param {Record<string, any>[]} documents every version of each document */
export function placesIn(documents) {
  const byDocument = new Map();
  const byBlock = new Map();
  const listed = (map, id) => map.get(id) ?? map.set(id, new Set()).get(id);
  const add = (added) => {
    const places = added.map((document) => ({ id: document['@id'], isBlock: isBlockRow(document), blocks: blockIdsOf(document) }));
    for (const place of places) {
      listed(byDocument, place.id).add(place);
      for (const block of place.blocks) listed(byBlock, block).add(place);
    }
    return places;
  };
  const remove = (places) => {
    for (const place of places) {
      byDocument.get(place.id).delete(place);
      for (const block of place.blocks) byBlock.get(block).delete(place);
    }
  };
  add(documents);
  return {
    add,
    remove,
    /** @param {string} id @returns {Place[]} */
    of: (id) => [...(byDocument.get(id) ?? [])],
    /** @param {string} block @returns {Place[]} */
    withBlock: (block) => [...(byBlock.get(block) ?? [])],
  };
}

/** The IDs of the documents, and of every block they place, also inside other blocks. @param {string[]} ids @param {Places} places */
export function withInside(ids, places) {
  const found = new Set(ids);
  const isPage = (id) => places.of(id).some(({ isBlock }) => !isBlock);
  for (const each of found)
    for (const { blocks } of places.of(each)) for (const block of blocks) if (!found.has(block) && !isPage(block)) found.add(block);
  return found;
}

/** The IDs of the blocks a document places, and of those inside them, that no other document places. @param {string} id @param {Places} places */
export function ownBlocksOf(id, places) {
  const own = withInside([id], places);
  let size;
  do {
    size = own.size;
    for (const block of own) if (block !== id && places.withBlock(block).some((place) => !own.has(place.id))) own.delete(block);
  } while (own.size !== size);
  own.delete(id);
  return own;
}

/**
 * A document and the blocks it places, where each block is its own. A line for a block that another document places, or that this one
 * placed already, places a copy with new IDs, and so do the lines inside it. A breakpoint's text replaces the one below it, so the two
 * place the same block. A line for no block stays as it is.
 *
 * @param {Record<string, any>[]} documents the document, and the blocks saved with it
 * @param {{ own: Set<string>, rowOf: (id: string) => Record<string, any> | undefined, newId: (key: string) => string }} context own: the
 * IDs of the blocks that no other document places; rowOf: the stored document with an ID; newId: the same ID for the same key
 * @returns {Record<string, any>[]} the document, and every block it places
 */
export function withOwnBlocks([document, ...sent], { own, rowOf, newId }) {
  const { creativeWorkStatus } = document;
  const held = new Map(sent.map((block) => [block['@id'], block]));
  const placed = new Set();
  const blocks = [];
  const isFree = (id) => !placed.has(id) && (!rowOf(id) || (own.has(id) && isBlockRow(rowOf(id))));
  const copyIdOf = (id) => {
    for (let time = 1; ; time++) {
      const copyId = newId(`${document['@id']}:${id}:${time}`);
      if (isFree(copyId) && !held.has(copyId)) return copyId;
    }
  };
  const settled = (from, above) => {
    const lines = new Map();
    const times = new Map();
    return withPlaced(from, (line, id, size) => {
      const block = held.get(id) ?? rowOf(id);
      if (!block || (!held.has(id) && !isBlockRow(block)) || above.includes(id)) return line;
      const time = (times.get(`${size}:${id}`) ?? 0) + 1;
      times.set(`${size}:${id}`, time);
      const key = `${id}:${time}`;
      if (lines.has(key)) return lines.get(key);
      const stays = isFree(id);
      const ownId = stays ? id : copyIdOf(id);
      placed.add(ownId);
      const filled = settled(block, [...above, id]);
      if (stays) {
        const isAsSaved = held.has(id) || (block.creativeWorkStatus !== 'Archived' && `${blockIdsOf(filled)}` === `${blockIdsOf(block)}`);
        blocks.push(isAsSaved ? filled : { ...filled, creativeWorkStatus });
      } else {
        const { dateModified, ...copied } = filled;
        blocks.push({ ...withEntryIds(copied, (entry) => entry && newId(`${ownId}:${entry}`)), '@id': ownId, creativeWorkStatus });
      }
      lines.set(key, `::block{#${ownId}}`);
      return lines.get(key);
    });
  };
  return [settled(document, []), ...blocks];
}
