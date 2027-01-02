import { randomUUID } from 'node:crypto';
import { BLOCK_TYPES, blockIdsOf, isBlockRow, MEDIA_TYPES } from '../blocks.mjs';
import { lookupBy } from './liveLoader.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { withInside, withOwnBlocks } from './ownBlocks.mjs';
import { imageRefs, withImages } from './pageFileBlocks.mjs';
import { blockRows } from './pageBody.mjs';
import { must, PageFileError, VISITOR, WRITER } from './pageFiles.mjs';
import { blocksInside, holdsPrivate, idsIn, placesOf } from './storage.mjs';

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
 * images, its status: `draft`, `scheduled`, `changed` (the website shows an older version) or `published`, `times`: when it is
 * published and unpublished, and `shells`: the URLs on the website to draw it into. That is its own URL there, or for one the
 * website doesn't show, those of pages it does show, its own type first. The changes answer the page with its rows, its status
 * and its times. A line `save` gets for a block of another page, or for the same block again, places a copy of it, and an image
 * it gets with a `contentUrl`, of the page or in a block, points to the record of that file. `redirects` answers the pages its
 * visitors can be sent to, or null for a page kept in a file, which can't send them on.
 *
 * @typedef {{ id: string, openedAt: string, blocks?: Record<string, string> }} Version the page as it was saved at `openedAt`, with its
 * `blocks` as each was saved at the time by its ID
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

  const contentOf = (document) => JSON.stringify({ ...document, dateModified: undefined, creativeWorkStatus: undefined });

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

  const withStatus = async (page) => {
    const reading = rowsOf(writer, page);
    const [rows, status] = await Promise.all([reading, statusOf(page, reading)]);
    return { page, rows: [...rows.values()], ...status };
  };

  const answer = async (page) => {
    const found = await withStatus(page);
    return { ...found, shells: found.shells ?? (await othersOf(page)) };
  };

  /** The page, its image as a reference, and the record of an image that has none yet, which starts with this
   * use's alt text and decorative mark. */
  const withRecord = async (page, stored) => {
    if (!page.image || JSON.stringify(page.image) === JSON.stringify(stored?.image)) return [page];
    const { contentUrl, '@id': id, ...use } = page.image;
    const { record, isNew } = contentUrl
      ? await recordOf(gateway, writer, contentUrl, stored?.image?.['@id'])
      : { record: must(await gateway.get(writer, { id })), isNew: false };
    if (!record) return [page];
    const kept = stored?.image?.['@id'] === record['@id'] ? stored.image : {};
    for (const field of ['description', 'decorative']) {
      use[field] ??= kept[field];
      if (!use[field]) delete use[field];
      else if (isNew) record[field] = use[field];
    }
    return [{ ...page, image: { ...use, '@id': record['@id'] } }, ...(isNew ? [record] : [])];
  };

  const blocksOf = async (documents, reader = writer) => {
    const read = async (ids) => [...(await lookupBy(gateway, reader)(ids)).values()];
    return new Map((await blocksInside(documents.flatMap(blockIdsOf), read)).map((block) => [block['@id'], block]));
  };

  /** The ids of the archived blocks among `blocks` that an earlier version of `page` had, with those inside them. */
  const removedIn = async (page, blocks) => {
    const archived = [...blocks.values()].filter((block) => !isLive(block)).map((block) => block['@id']);
    if (!archived.length) return new Set();
    const had = must(await gateway.history(writer, page['@id'])).flatMap(({ data }) => (data ? blockIdsOf(data) : []));
    const back = withInside(
      blockIdsOf(page).filter((id) => had.includes(id)),
      placesOf([...blocks.values()]),
    );
    return new Set(archived.filter((id) => back.has(id)));
  };

  /** `blocks` with each image that has an address as a reference to its record, and the records of the images that had none yet.
   * `own`: new records the save has already. */
  const withImageRecords = async (blocks, own) => {
    const media = new Map(own.map((record) => [record.contentUrl, record]));
    withImages(blocks, imageRefs(media, newId));
    const images = [...media.values()].filter((record) => !own.includes(record));
    const found = await Promise.all(images.map(({ contentUrl }) => recordOf(gateway, writer, contentUrl)));
    for (const { record, isNew } of found) if (!isNew) media.set(record.contentUrl, record);
    return { blocks: withImages(blocks, imageRefs(media, newId)), images: images.filter((_, at) => found[at].isNew) };
  };

  /** What saves the page with its changed blocks and those that are new to it: the ones in `sent` with their media, and a copy of each that
   * another page has, that this one places again, or that it puts back with other content than is saved. `back`: whether a removed block is
   * among them, unchanged. The save brings it back when it gets the line. */
  const withBlocks = async (page, stored, sent, records) => {
    const before = blockIdsOf(stored ?? {});
    const placed = blockIdsOf(page);
    if (!sent.length && new Set(placed).size === placed.length && placed.every((id) => before.includes(id)))
      return { changes: [{ document: page }] };
    const media = sent.filter((row) => MEDIA_TYPES.includes(row['@type']));
    const blocks = sent.filter((row) => !media.includes(row));
    if (!blocks.every(isBlockRow) || holdsPrivate(sent)) throw new PageFileError('refused', 'This is not a block.');
    const live = must(await gateway.get(VISITOR, { id: page['@id'] }));
    const had = [stored, live].filter(Boolean);
    const all = [...had, page, ...blocks];
    const [found, shown, taken] = await Promise.all([
      blocksOf(all),
      blocksOf(all, VISITOR),
      lookupBy(gateway, writer)(sent.map((block) => block['@id'])),
    ]);
    const held = [...withInside(had.flatMap(blockIdsOf), placesOf([...found.values(), ...shown.values()]))].filter(
      (id) => found.has(id) || shown.has(id),
    );
    const onPage = withInside(before, placesOf([...found.values()]));
    const removed = await removedIn(page, found);
    const own = new Set([...held, ...removed]);
    const rows = new Map([...taken, ...found]);
    const { creativeWorkStatus } = page;
    const { blocks: pointing, images } = await withImageRecords(blocks, records);
    const openedAt = new Map();
    const made = [];
    for (const { dateModified = null, ...block } of pointing) {
      const id = block['@id'];
      const saved = own.has(id) ? found.get(id) : undefined;
      if (saved && contentOf(block) === contentOf(saved)) continue;
      const isChange = !!saved && (onPage.has(id) || (isLive(saved) && saved.dateModified === dateModified));
      if (isChange && block['@type'] !== saved['@type'] && !BLOCK_TYPES.has(block['@type']))
        throw new PageFileError('refused', 'This is not a block.');
      if (isChange) openedAt.set(id, dateModified);
      else if (saved) own.delete(id);
      made.push({ ...block, creativeWorkStatus: isChange ? saved.creativeWorkStatus : creativeWorkStatus });
    }
    const documents = withOwnBlocks([page, ...made], { own, rowOf: (id) => rows.get(id) ?? shown.get(id), newId });
    const used = idsIn(documents);
    const missing = [...media, ...images]
      .filter(({ '@id': id }) => used.has(id) && !taken.has(id))
      .map(({ dateModified, ...record }) => record);
    const comesBack = (document) =>
      removed.has(document['@id']) && `${blockIdsOf(document)}` === `${blockIdsOf(rows.get(document['@id']))}`;
    return {
      changes: [...documents.filter((document) => !comesBack(document)), ...missing].map((document) => ({
        ...changeOf(document, rows),
        ...(openedAt.has(document['@id']) && { openedAt: openedAt.get(document['@id']) }),
      })),
      back: documents.some(comesBack),
    };
  };

  const changeOf = (document, rows) => ({ document, openedAt: rows.get(document['@id'])?.dateModified ?? null });

  /** Gives the saved page a copy of each block that stayed archived, because an archived page still has it. */
  const withCopies = async (page) => {
    const rows = await blocksOf([page]);
    const own = new Set([...rows].filter(([, block]) => isLive(block)).map(([id]) => id));
    if (own.size === rows.size) return page;
    const documents = withOwnBlocks([page], { own, rowOf: (id) => rows.get(id), newId });
    const changes = documents.map((document) => changeOf(document, new Map([...rows, [page['@id'], page]])));
    return must(await gateway.save(writer, changes)).find((each) => each['@id'] === page['@id']);
  };

  const mustBePage = (document) => {
    if (!PAGE_TYPES.includes(document?.['@type'])) throw new PageFileError('refused', 'This is not a page or a post.');
  };

  const conflict = () => new PageFileError('conflict', 'Someone else saved this page first.');

  /** Makes `change` to the page as it was saved at `openedAt`. */
  const changeSaved = async ({ id, openedAt, blocks = {} }, change) => {
    const stored = must(await gateway.get(writer, { id }));
    mustBePage(stored);
    const rows = await lookupBy(gateway, writer)(blockIdsOf(stored));
    if (stored.dateModified !== openedAt || [...rows.values()].some((row) => row.dateModified !== blocks[row['@id']])) throw conflict();
    must(await change());
    const now = must(await gateway.get(writer, { id }));
    return withStatus(contentOf(now) === contentOf(stored) ? now : stored);
  };

  return {
    /** The page with this `id`, or the one at this `url`. @param {{ id?: string, url?: unknown }} input */
    async open({ id, url }) {
      const byUrl = { filter: { match: 'all', rules: [{ field: '"url"', comparison: 'equals', value: url }] } };
      const found = id ? [must(await gateway.get(writer, { id }))] : must(await gateway.list(writer, byUrl));
      const page = found.find((each) => PAGE_TYPES.includes(each?.['@type']) && isLive(each));
      return page ? answer(page) : { page: null };
    },

    /** `rows` are the blocks that were made for the page, put back in it or changed, and their media. `blocks`: when each block was saved
     * that the writer has seen. @param {{ page: Record<string, any>, rows?: Record<string, any>[], openedAt: string | null, blocks?: Record<string, string> }} change */
    async save({ page, rows = [], openedAt, blocks = {} }) {
      mustBePage(page);
      const stored = must(await gateway.get(writer, { id: page['@id'] }));
      if (stored) {
        mustBePage(stored);
        const seen = await lookupBy(gateway, writer)(blockIdsOf(stored).filter((id) => id in blocks));
        if ([...seen].some(([id, { dateModified }]) => dateModified !== blocks[id])) throw conflict();
      }
      const [pointing, ...records] = await withRecord(page, stored);
      const {
        changes: [{ document }, ...added],
        back,
      } = await withBlocks(pointing, stored, rows, records);
      const images = records.map((record) => ({ document: record, openedAt: null }));
      const changed = must(await gateway.save(writer, [{ document, openedAt }, ...images, ...added]));
      const saved = changed.find((each) => each['@id'] === page['@id']);
      return withStatus(back && isLive(saved) ? await withCopies(saved) : saved);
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
