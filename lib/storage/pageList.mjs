import { lookupBy } from './liveLoader.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { blockRows } from './pageBody.mjs';
import { must, WRITER } from './pageFiles.mjs';

const VISITOR = { kind: 'visitor', asStored: true };
const PAGE_TYPES = ['WebPage', 'BlogPosting'];

/**
 * The pages and posts as the page editor reads them: documents. `open` answers the one at a URL with the rows of its blocks and
 * images, its status: `draft`, `scheduled`, `changed` (the website shows an older version) or `published`,
 * and, when the website doesn't show it, the URLs of other pages of its type that it does show.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function pageList(gateway, { writer = WRITER } = {}) {
  const rowsOf = async (reader, page) => {
    const lookup = lookupBy(gateway, reader);
    const image = page.image ? [page.image['@id']] : [];
    return new Map([...(await blockRows(lookup, [page])), ...(await lookup(image))]);
  };

  const fileOf = (page, rows) => markdownFromDocuments(page, rows, { slug: '' });

  const statusOf = async (page, rows) => {
    if (page.datePublished > new Date().toISOString()) return 'scheduled';
    const live = must(await gateway.get(VISITOR, { id: page['@id'] }));
    if (!live) return 'draft';
    return fileOf(live, await rowsOf(VISITOR, live)) === fileOf(page, rows) ? 'published' : 'changed';
  };

  const othersOf = async (page) =>
    must(await gateway.list(VISITOR, { type: page['@type'] }))
      .filter((other) => other.url !== page.url && !(other.datePublished > new Date().toISOString()))
      .slice(0, 5)
      .map((other) => other.url);

  return {
    /** @param {{ url: unknown }} input */
    async open({ url }) {
      const filter = { match: 'all', rules: [{ field: '"url"', comparison: 'equals', value: url }] };
      const found = await Promise.all(PAGE_TYPES.map(async (type) => must(await gateway.list(writer, { type, filter }))));
      const [page] = found.flat();
      if (!page) return { page: null };
      const rows = await rowsOf(writer, page);
      const status = await statusOf(page, rows);
      const others = status === 'draft' || status === 'scheduled' ? await othersOf(page) : [];
      return { page, rows: [...rows.values()], status, others };
    },
  };
}
