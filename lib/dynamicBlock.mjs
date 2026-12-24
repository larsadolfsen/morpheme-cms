import { resolveAlt } from '../src/imageAlt.mjs';
import { lookupBy } from './storage/liveLoader.mjs';

const VISITOR = { kind: 'visitor' };
const ASCENDING = 'https://schema.org/ItemListOrderAscending';

/** @param {unknown} value */
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * A stored `ItemList` block as the site draws it: when its `entryMode` is `dynamic`, its `itemListElement` is what its `source` reads
 * through the storage gateway, one `ListItem` for each document, and the stored entries are left out. A block that isn't dynamic is
 * returned as it is. `source` is a content type's address like `/blog/`, which `typeOf` turns into the `@type` that `list` takes, or
 * `{ "@id": "…" }` for one document. An entry's picture and video are filled from their media records, the entry's own settings over the record's. A `page:` or `site:` source reads nothing yet, so its block has no entries. A read that fails
 * throws, so a build never draws a list that silently lost its entries. The newest come first unless `itemListOrder` is ascending.
 *
 * @param {Record<string, (reader: any, query: any) => Promise<any>>} gateway
 * @param {Record<string, any>} block
 * @param {{ typeOf: (address: string) => string | undefined, reader?: { kind: string } }} options
 * @returns {Promise<Record<string, any>>}
 */
export async function readDynamic(gateway, block, { typeOf, reader = VISITOR }) {
  if (block.entryMode !== 'dynamic') return block;
  const { itemListElement: _stored, ...rest } = block;
  const source = block.source;
  const documents = async () => {
    if (isObject(source) && typeof source['@id'] === 'string') {
      const got = await gateway.get(reader, { id: source['@id'] });
      if (!got.ok) throw new Error(got.error.message);
      return got.value ? [got.value] : [];
    }
    const type = typeof source === 'string' && source.startsWith('/') ? typeOf(source) : undefined;
    if (!type) return [];
    const listed = await gateway.list(reader, {
      type,
      filter: block.filter?.rules?.length ? block.filter : undefined,
      sort: { field: 'datePublished', direction: block.itemListOrder === ASCENDING ? 'asc' : 'desc' },
      limit: block.numberOfItems,
    });
    if (!listed.ok) throw new Error(listed.error.message);
    return listed.value;
  };
  const items = await documents();
  const media = await lookupBy(
    gateway,
    reader,
  )(new Set(items.flatMap(({ image, video }) => [image?.['@id'], video?.['@id']]).filter(Boolean)));
  const filled = (value) => {
    const record = media.get(value?.['@id']);
    if (!record) return value;
    const own = { alt: value.description, decorative: value.decorative };
    const { alt } = resolveAlt(own, { alt: record.description, decorative: record.decorative });
    return { ...record, ...value, description: alt || undefined };
  };
  return {
    ...rest,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { ...item, ...(item.image && { image: filled(item.image) }), ...(item.video && { video: filled(item.video) }) },
    })),
  };
}
