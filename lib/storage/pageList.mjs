import { lookupBy } from './liveLoader.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { blockRows } from './pageBody.mjs';
import { must, WRITER } from './pageFiles.mjs';

const VISITOR = { kind: 'visitor', asStored: true };
const PAGE_TYPES = ['WebPage', 'BlogPosting'];

/**
 * The pages and posts as the page editor reads them: documents. `open` answers the one at a URL with the rows of its blocks and
 * images, its status: `draft`, `scheduled`, `changed` (the website shows an older version) or `published`,
 * and `shells`: the URLs on the website to draw it into. That is its own URL there, or for one the website doesn't show, those
 * of pages it does show, its own type first.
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

  const isAhead = (page) => page.datePublished > new Date().toISOString();

  const statusOf = async (page, rows) => {
    if (isAhead(page)) return { status: 'scheduled' };
    const live = must(await gateway.get(VISITOR, { id: page['@id'] }));
    if (!live) return { status: 'draft' };
    const same = fileOf(live, await rowsOf(VISITOR, live)) === fileOf(page, rows);
    return { status: same ? 'published' : 'changed', shells: [live.url] };
  };

  const othersOf = async (page) => {
    const types = [page['@type'], ...PAGE_TYPES.filter((type) => type !== page['@type'])];
    const shown = await Promise.all(types.map(async (type) => must(await gateway.list(VISITOR, { type }))));
    return shown
      .flat()
      .filter((other) => other.url !== page.url && !isAhead(other))
      .slice(0, 5)
      .map((other) => other.url);
  };

  return {
    /** @param {{ url: unknown }} input */
    async open({ url }) {
      const filter = { match: 'all', rules: [{ field: '"url"', comparison: 'equals', value: url }] };
      const found = await Promise.all(PAGE_TYPES.map(async (type) => must(await gateway.list(writer, { type, filter }))));
      const [page] = found.flat().filter((each) => each.creativeWorkStatus !== 'Archived');
      if (!page) return { page: null };
      const rows = await rowsOf(writer, page);
      const { status, shells = await othersOf(page) } = await statusOf(page, rows);
      return { page, rows: [...rows.values()], status, shells };
    },
  };
}
