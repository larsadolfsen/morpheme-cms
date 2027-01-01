import { lookupBy } from './liveLoader.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { blockRows } from './pageBody.mjs';
import { must, PageFileError, VISITOR, WRITER } from './pageFiles.mjs';

const PAGE_TYPES = ['WebPage', 'BlogPosting'];

/** Whether a document isn't deleted. @param {Record<string, any>} document */
export const isLive = ({ creativeWorkStatus }) => creativeWorkStatus !== 'Archived';

/**
 * The pages and posts a person can choose, by name. Only a post has tags to be found by.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ kind: 'account', id: string }} writer
 */
export async function pagesToChoose(gateway, writer) {
  const listed = await Promise.all(PAGE_TYPES.map(async (type) => must(await gateway.list(writer, { type }))));
  return listed
    .flat()
    .filter(isLive)
    .map((page) => ({
      id: page['@id'],
      name: page.headline ?? page.name,
      url: page.url,
      tags: page['@type'] === 'BlogPosting' ? (page.keywords ?? []) : [],
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * The pages and posts as the page editor reads them: documents. `open` answers the one at a URL with the rows of its blocks and
 * images, its status: `draft`, `scheduled`, `changed` (the website shows an older version) or `published`,
 * and `shells`: the URLs on the website to draw it into. That is its own URL there, or for one the website doesn't show, those
 * of pages it does show, its own type first. `save` and `publish` answer the page and its status.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function pageList(gateway, { writer = WRITER } = {}) {
  const rowsOf = async (reader, page) => {
    const lookup = lookupBy(gateway, reader);
    const image = page.image ? [page.image['@id']] : [];
    const [blocks, images] = await Promise.all([blockRows(gateway, [page], lookup), lookup(image)]);
    return new Map([...blocks, ...images]);
  };

  const fileOf = (page, rows) => markdownFromDocuments(page, rows, { slug: '' });

  const statusOf = async (page, reading) => {
    const live = must(await gateway.get(VISITOR, { id: page['@id'] }));
    if (!live) {
      const set = must(await gateway.schedule.list(writer)).find(({ id }) => id === page['@id']);
      return { status: set?.publishTime ? 'scheduled' : 'draft' };
    }
    const same = fileOf(live, await rowsOf(VISITOR, live)) === fileOf(page, await reading);
    return { status: same ? 'published' : 'changed', shells: [live.url] };
  };

  const othersOf = async (page) => {
    const types = [page['@type'], ...PAGE_TYPES.filter((type) => type !== page['@type'])];
    const shown = await Promise.all(types.map(async (type) => must(await gateway.list(VISITOR, { type, limit: 6 }))));
    return shown
      .flat()
      .filter((other) => other.url !== page.url)
      .slice(0, 5)
      .map((other) => other.url);
  };

  const answer = async (page) => {
    const reading = rowsOf(writer, page);
    const [rows, { status, shells = await othersOf(page) }] = await Promise.all([reading, statusOf(page, reading)]);
    return { page, rows: [...rows.values()], status, shells };
  };

  const mustBePage = (document) => {
    if (!PAGE_TYPES.includes(document?.['@type'])) throw new PageFileError('refused', 'This is not a page or a post.');
  };

  const saved = async (id) => {
    const page = must(await gateway.get(writer, { id }));
    const { status } = await statusOf(page, rowsOf(writer, page));
    return { page, status };
  };

  return {
    /** @param {{ url: unknown }} input */
    async open({ url }) {
      const filter = { match: 'all', rules: [{ field: '"url"', comparison: 'equals', value: url }] };
      const found = must(await gateway.list(writer, { filter }));
      const page = found.find((each) => PAGE_TYPES.includes(each['@type']) && isLive(each));
      return page ? answer(page) : { page: null };
    },

    /** @param {{ page: Record<string, any>, openedAt: string | null }} change */
    async save({ page, openedAt }) {
      mustBePage(page);
      must(await gateway.save(writer, [{ document: page, openedAt }]));
      return saved(page['@id']);
    },

    /** Publishes the page as it was saved at `openedAt`. @param {{ id: string, openedAt: string }} version */
    async publish({ id, openedAt }) {
      const stored = must(await gateway.get(writer, { id }));
      mustBePage(stored);
      if (stored.dateModified !== openedAt) throw new PageFileError('conflict', 'Someone else saved this page first.');
      must(await gateway.publish(writer, id));
      return saved(id);
    },
  };
}
