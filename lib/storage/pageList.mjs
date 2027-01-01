import { randomUUID } from 'node:crypto';
import { blockIdsOf, isBlockRow } from '../blocks.mjs';
import { lookupBy } from './liveLoader.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { withOwnBlocks } from './ownBlocks.mjs';
import { blockRows } from './pageBody.mjs';
import { must, PageFileError, VISITOR, WRITER } from './pageFiles.mjs';

const PAGE_TYPES = ['WebPage', 'BlogPosting'];
const newId = () => randomUUID().slice(0, 8);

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
 * The media record of an image, the one with the ID `held` when it has that address, and whether it is new and has to be saved too.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ kind: 'account', id: string }} writer
 * @param {string} contentUrl
 * @param {string} [held]
 * @returns {Promise<{ record: Record<string, any>, isNew: boolean }>}
 */
export async function recordOf(gateway, writer, contentUrl, held) {
  const filter = { match: 'all', rules: [{ field: 'contentUrl', comparison: 'equals', value: contentUrl }] };
  const records = must(await gateway.list(writer, { type: 'ImageObject', filter }));
  const found = records.find((each) => each['@id'] === held) ?? records.find(isLive);
  return { record: found ?? { '@type': 'ImageObject', '@id': newId(), contentUrl }, isNew: !found };
}

/**
 * The pages and posts as the page editor reads them: documents. `open` answers the one at a URL with the rows of its blocks and
 * images, its status: `draft`, `scheduled`, `changed` (the website shows an older version) or `published`,
 * `times`: when it is published and unpublished, and `shells`: the URLs on the website to draw it into. That is its own URL there,
 * or for one the website doesn't show, those of pages it does show, its own type first. The changes answer the page, its status and
 * its times. `published` answers the page visitors see, with its rows. A line `save` gets for a block of another page places a copy of it, and an `image` it gets with a `contentUrl` points to
 * the record of that file. `redirects` answers the pages its visitors can be
 * sent to, or null for a page kept in a file, which can't send them on.
 *
 * @typedef {{ id: string, openedAt: string }} Version the page as it was saved at `openedAt`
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
    const [live, scheduled] = (await Promise.all([gateway.get(VISITOR, { id: page['@id'] }), gateway.schedule.list(writer)])).map(must);
    const times = scheduled.find(({ id }) => id === page['@id']) ?? {};
    if (!live) return { status: times.publishTime ? 'scheduled' : 'draft', times };
    const same = fileOf(live, await rowsOf(VISITOR, live)) === fileOf(page, await reading);
    return { status: same ? 'published' : 'changed', times, shells: [live.url] };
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
    const [rows, { status, times, shells = await othersOf(page) }] = await Promise.all([reading, statusOf(page, reading)]);
    return { page, rows: [...rows.values()], status, times, shells };
  };

  /** The page, its image as a reference, and the record of an image that has none yet, which gets its alt text and decorative mark. In
   * a database, the page has only those its record doesn't have. In a file, it has both, because one left out means unchanged there. */
  const withRecord = async (page, stored) => {
    if (!page.image || JSON.stringify(page.image) === JSON.stringify(stored?.image)) return [page];
    const { contentUrl, '@id': id, ...use } = page.image;
    const { record, isNew } = contentUrl
      ? await recordOf(gateway, writer, contentUrl, stored?.image?.['@id'])
      : { record: must(await gateway.get(writer, { id })), isNew: false };
    if (!record) return [page];
    const isFile = !!stored && must(await gateway.schedule.redirects(writer, stored['@id'])).pages === null;
    const kept = stored?.image?.['@id'] === record['@id'] ? stored.image : {};
    for (const field of ['description', 'decorative']) {
      if (isNew && use[field]) record[field] = use[field];
      use[field] ??= kept[field];
      if (!isFile && (use[field] || undefined) === (record[field] || undefined)) delete use[field];
    }
    return [{ ...page, image: { ...use, '@id': record['@id'] } }, ...(isNew ? [record] : [])];
  };

  /** The page, and a copy of each block it places that it didn't place before and that is somewhere else. */
  const withCopies = async (page, stored) => {
    const before = new Set(blockIdsOf(stored ?? {}));
    const rows = new Map();
    let added = blockIdsOf(page).filter((id) => !before.has(id));
    while (added.length) {
      const found = [...(await lookupBy(gateway, writer)(added)).values()].filter(isBlockRow);
      for (const block of found) rows.set(block['@id'], block);
      added = found.flatMap(blockIdsOf).filter((id) => !rows.has(id));
    }
    return withOwnBlocks([page], { own: new Set(), rowOf: (id) => rows.get(id), newId });
  };

  const mustBePage = (document) => {
    if (!PAGE_TYPES.includes(document?.['@type'])) throw new PageFileError('refused', 'This is not a page or a post.');
  };

  const saved = async (id) => {
    const page = must(await gateway.get(writer, { id }));
    return { page, ...(await statusOf(page, rowsOf(writer, page))) };
  };

  /** Makes `change` to the page as it was saved at `openedAt`. */
  const changeSaved = async ({ id, openedAt }, change) => {
    const stored = must(await gateway.get(writer, { id }));
    mustBePage(stored);
    if (stored.dateModified !== openedAt) throw new PageFileError('conflict', 'Someone else saved this page first.');
    must(await change());
    return saved(id);
  };

  return {
    /** @param {{ url: unknown }} input */
    async open({ url }) {
      const filter = { match: 'all', rules: [{ field: '"url"', comparison: 'equals', value: url }] };
      const found = must(await gateway.list(writer, { filter }));
      const page = found.find((each) => PAGE_TYPES.includes(each['@type']) && isLive(each));
      return page ? answer(page) : { page: null };
    },

    /** @param {{ id: string }} page */
    async published({ id }) {
      const page = must(await gateway.get(VISITOR, { id }));
      return { page, rows: page ? [...(await rowsOf(VISITOR, page)).values()] : [] };
    },

    /** @param {{ page: Record<string, any>, openedAt: string | null }} change */
    async save({ page, openedAt }) {
      mustBePage(page);
      const stored = must(await gateway.get(writer, { id: page['@id'] }));
      const [pointing, ...records] = await withRecord(page, stored);
      const [document, ...copies] = await withCopies(pointing, stored);
      must(
        await gateway.save(writer, [
          { document, openedAt },
          ...[...records, ...copies].map((added) => ({ document: added, openedAt: null })),
        ]),
      );
      return saved(page['@id']);
    },

    /** @param {Version} version */
    publish: (version) => changeSaved(version, () => gateway.publish(writer, version.id)),

    /** @param {Version & { times: { publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null } }} change */
    schedule: ({ times, ...version }) => changeSaved(version, () => gateway.schedule.save(writer, version.id, times)),

    /** `redirect` is the page its visitors are sent to. @param {Version & { redirect?: string }} change */
    unpublish: ({ redirect, ...version }) => changeSaved(version, () => gateway.unpublish(writer, version.id, { redirect })),

    /** @param {{ id: string }} page */
    redirects: async ({ id }) => must(await gateway.schedule.redirects(writer, id)),
  };
}
