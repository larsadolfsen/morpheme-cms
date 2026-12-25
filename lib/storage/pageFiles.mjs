import { randomUUID } from 'node:crypto';
import { blobId } from '../git.mjs';
import { DRAFTS, draftPath } from '../versions.mjs';
import { isPageFilePath, livePathOf, PAGES, POSTS } from './pagePaths.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { BLOCK_LINE } from './storage.mjs';

export const WRITER = { kind: 'account', id: 'editor' };
export const VISITOR = { kind: 'visitor', asStored: true };
const encoder = new TextEncoder();

export const oidOf = (text) => blobId(encoder.encode(text));
const isPageDocument = (document) => document['@type'] === 'WebPage' || document['@type'] === 'BlogPosting';
const blocksOf = (document) => [...(document.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]);
const stripped = (document) => JSON.stringify({ ...document, dateModified: undefined });

export class PageFileError extends Error {
  /** @param {'conflict' | 'exists' | 'refused' | 'git' | 'failed'} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.name = 'PageFileError';
    this.code = code;
  }
}

export const livePath = livePathOf;

export { isPageFilePath };

const fromPath = (path) => {
  const waiting = path.startsWith(`${DRAFTS}/`);
  const live = waiting ? `src/content/${path.slice(DRAFTS.length + 1)}` : path;
  const kind = live.startsWith(POSTS) ? 'post' : 'page';
  const slug = live.slice((kind === 'post' ? POSTS : PAGES).length, -'.md'.length);
  return { waiting, live, kind, slug };
};

export const must = (answer) => {
  if (answer.ok) return answer.value;
  throw new PageFileError(answer.error.code === 'conflict' ? 'conflict' : 'failed', answer.error.message);
};

/**
 * The ids and media records a new save of a document from the editor's Markdown takes: a block keeps the id of the block at its
 * place, and what is new gets a random id, so a name or an address never leads back to something archived. Throws a
 * PageFileError where a save would lose or change something the editor can't show.
 *
 * @param {Map<string, Record<string, any>>} rows the database's rows as saved, by `@id`
 * @param {Record<string, any> | undefined} existing the document saved over
 * @param {string} key the key of the document in `documentsFromMarkdown`: `<kind>:<slug>`
 */
export function savedIds(rows, existing, key) {
  const ownBlocks = blocksOf(existing ?? {});
  const taken = new Set(
    [...rows.values()]
      .filter((row) => row['@id'] !== existing?.['@id'] && !ownBlocks.includes(row['@id']) && row['@type'] !== 'ImageObject')
      .map((row) => row['@id']),
  );
  const make = idMaker(taken);
  const salt = randomUUID();
  const shared = ownBlocks.find((id) => [...rows.values()].some((row) => row['@id'] !== existing?.['@id'] && blocksOf(row).includes(id)));
  if (shared)
    throw new PageFileError('refused', `The block ${shared} is also used somewhere else, so saving this would change it there too.`);
  const changedImages = ownBlocks.filter((id) => JSON.stringify(rows.get(id) ?? {}).match(/"(caption|focalPoint)"/));
  if (changedImages.length)
    throw new PageFileError(
      'refused',
      `A block holds an image caption or focal point the editor cannot show (${changedImages.join(', ')}).`,
    );
  const newId = (made) => {
    if (existing && made === key) return existing['@id'];
    const block = made.startsWith(`${key}:block:`) ? Number(made.slice(`${key}:block:`.length)) : 0;
    if (block && ownBlocks[block - 1]) return ownBlocks[block - 1];
    return make(made.startsWith('media:') ? made : `${salt}:${made}`);
  };
  const media = new Map(
    [...rows.values()].filter((row) => row['@type'] === 'ImageObject' && row.contentUrl).map((row) => [row.contentUrl, row]),
  );
  const known = new Set(media.keys());
  const newMedia = () => [...media.values()].filter((record) => !known.has(record.contentUrl));
  const orphans = (blocks) => ownBlocks.filter((id) => !blocks.some((block) => block['@id'] === id));
  return { newId, media, newMedia, orphans };
}

/**
 * The pages and posts of the database as the files the editor reads: `src/content/pages/<slug>.md`, `src/content/blog/<slug>.md`
 * and, where a page has changes that are not published, its waiting version `src/drafts/<the same>.md`. A file's `oid` is git's
 * id of its text, so the editor's check that nobody saved first works unchanged.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function pageFiles(gateway, { writer = WRITER } = {}) {
  const load = async () => {
    const [saved, live] = await Promise.all([gateway.list(writer, {}), gateway.list(VISITOR, {})]);
    const draft = new Map(must(saved).map((document) => [document['@id'], document]));
    const published = new Map(must(live).map((document) => [document['@id'], document]));
    return { draft, published };
  };

  const textOf = (page, rows, path = livePath(page)) => markdownFromDocuments(page, rows, { slug: fromPath(path).slug });

  const filesOf = async ({ draft, published }, { archived = false } = {}) => {
    const files = [];
    for (const page of draft.values()) {
      if (!isPageDocument(page) || (page.creativeWorkStatus === 'Archived') !== archived) continue;
      const liveDocument = published.get(page['@id']);
      const path = livePath(liveDocument ?? page);
      const liveText = textOf(liveDocument ?? page, liveDocument ? published : draft);
      files.push({
        path,
        text: liveText,
        oid: await oidOf(liveText),
        dateModified: page.dateModified,
        id: page['@id'],
        published: !!liveDocument,
      });
      if (liveDocument) {
        const draftText = textOf(page, draft, path);
        if (draftText !== liveText)
          files.push({
            path: draftPath(path),
            text: draftText,
            oid: await oidOf(draftText),
            dateModified: page.dateModified,
            id: page['@id'],
          });
      }
    }
    return files;
  };

  const taken = ({ draft, published }, page) =>
    [...draft.values(), ...published.values()].some(
      (row) => row.url === page.url && row['@id'] !== page['@id'] && row.creativeWorkStatus !== 'Archived',
    );

  const archive = async (id) => {
    must(await gateway.archive(writer, id));
  };

  return {
    /** Every page and post file, and the token the editor compares to see that something changed. */
    async list() {
      const rows = await load();
      const files = await filesOf(rows);
      const token = `${files.length}-${
        files
          .map((file) => file.dateModified)
          .sort()
          .at(-1) ?? ''
      }`;
      return {
        files: files.map(({ path, text, oid, dateModified, published }) => ({ path, text, oid, at: dateModified, published })),
        token,
      };
    },

    /** The files at these paths, those the database holds. @param {string[]} paths */
    async get(paths) {
      const { files } = await this.list();
      return files.filter((file) => paths.includes(file.path));
    },

    /** Whether the database holds a page or post file at `path`, archived or not, or its waiting version. @param {string} path */
    async has(path) {
      const rows = await load();
      const live = fromPath(path).live;
      return [...(await filesOf(rows)), ...(await filesOf(rows, { archived: true }))].some((file) => file.path === live);
    },

    /** The archived pages and posts, with the time each was last changed. */
    async archived() {
      return (await filesOf(await load(), { archived: true })).map(({ path, text, oid, dateModified, id }) => ({
        path,
        text,
        oid,
        at: dateModified,
        id,
      }));
    },

    /**
     * Brings an archived page or post back as it was. Its `@id` alone says which one. Throws a PageFileError where another page has
     * its address.
     * @param {string} id @returns {Promise<{ oid: string, placed: 'database' }>}
     */
    async restore(id) {
      const rows = await load();
      const page = rows.draft.get(id);
      if (!page || !isPageDocument(page) || page.creativeWorkStatus !== 'Archived') throw new PageFileError('conflict', id);
      if (taken(rows, page)) throw new PageFileError('exists', page.url);
      must(await gateway.restore(writer, id));
      const file = (await filesOf(await load())).find((each) => each.id === id);
      return { oid: file.oid, placed: 'database' };
    },

    /**
     * Saves the file at `path` as `text`. `oid` is the id of the file as the editor opened it, `null` for a new file. The live file is
     * saved and published; a waiting version is saved and stays unpublished. Throws a PageFileError.
     * @param {{ path: string, text: string, oid: string | null }} change @returns {Promise<{ oid: string, placed: 'database' }>}
     */
    async save({ path, text, oid }) {
      const { waiting, live, kind, slug } = fromPath(path);
      const rows = await load();
      const files = await filesOf(rows);
      const here = files.find((file) => file.path === path);
      const livePage = files.find((file) => file.path === live);
      if (here && here.oid !== oid) throw new PageFileError(oid ? 'conflict' : 'exists', here.path);
      if (!here && oid) throw new PageFileError('conflict', path);
      if (waiting && !livePage) {
        const parent = `${live.slice(0, live.lastIndexOf('/'))}.md`;
        if (files.some((file) => file.path === parent))
          throw new PageFileError('refused', 'A named version of a page in the database is not built yet.');
        throw new PageFileError('git', 'The page of this waiting version is a file.');
      }
      const existing = livePage ? rows.draft.get(livePage.id) : undefined;
      if (!waiting && existing) {
        const waitingFile = files.find((file) => file.path === draftPath(live));
        if (waitingFile)
          throw new PageFileError(
            'refused',
            'This page has changes that are not published yet. Publish them or discard them, then save again.',
          );
      }

      const { newId, media, newMedia, orphans } = savedIds(rows.draft, existing, `${kind}:${slug}`);
      const made = documentsFromMarkdown(text, { kind, slug, newId, media });
      if (made.problems.length || made.lost.length) {
        const held = existing || waiting || (await filesOf(rows, { archived: true })).some((file) => file.path === live);
        throw new PageFileError(held ? 'refused' : 'git', [...made.problems, ...made.lost].join('\n'));
      }
      const [page, ...blocks] = made.documents;
      if (taken(rows, page)) throw new PageFileError('exists', page.url);
      if (!waiting && existing && rows.published.has(existing['@id']) && page.creativeWorkStatus === 'Draft')
        throw new PageFileError('refused', 'Taking a published page back to a draft is not built yet for pages in the database.');
      const documents = [page, ...blocks, ...newMedia()];
      must(
        await gateway.save(
          writer,
          documents.map((document) => ({ document, openedAt: rows.draft.get(document['@id'])?.dateModified ?? null })),
        ),
      );
      if (!waiting && page.creativeWorkStatus === 'Published') {
        must(await gateway.publish(writer, page['@id']));
        for (const orphan of orphans(blocks)) await archive(orphan);
      }
      const after = await load();
      const file = (await filesOf(after)).find((each) => each.path === (waiting ? path : live));
      return { oid: file?.oid ?? (await oidOf(text)), placed: 'database' };
    },

    /** Archives the page (the live file) or discards its waiting version (the waiting file). @param {{ path: string, oid: string }} change */
    async remove({ path, oid }) {
      const { waiting } = fromPath(path);
      const rows = await load();
      const files = await filesOf(rows);
      const here = files.find((file) => file.path === path);
      if (!here) throw new PageFileError('conflict', path);
      if (here.oid !== oid) throw new PageFileError('conflict', path);
      if (!waiting) return archive(here.id);
      const page = rows.published.get(here.id);
      const documents = [
        page,
        ...blocksOf(page)
          .map((id) => rows.published.get(id))
          .filter(Boolean),
      ];
      must(
        await gateway.save(
          writer,
          documents.map((document) => ({ document, openedAt: rows.draft.get(document['@id'])?.dateModified ?? null })),
        ),
      );
    },

    /** The revisions of a page file, newest first: `{ id, at, by }`. @param {string} path */
    async history(path) {
      const { live } = fromPath(path);
      const rows = await load();
      const file = (await filesOf(rows)).concat(await filesOf(rows, { archived: true })).find((each) => each.path === live);
      if (!file) return [];
      return must(await gateway.history(writer, file.id))
        .filter((revision) => !revision.publishAt)
        .map((revision) => ({ id: revision.id, at: revision.savedAt, by: revision.savedBy ?? '' }));
    },

    /** The text of a page file as it was in one revision: its blocks as they were at that time. @param {string} path @param {string} revisionId */
    async revisionText(path, revisionId) {
      const { live } = fromPath(path);
      const rows = await load();
      const file = (await filesOf(rows)).concat(await filesOf(rows, { archived: true })).find((each) => each.path === live);
      if (!file) return null;
      const revisions = must(await gateway.history(writer, file.id));
      const revision = revisions.find((each) => each.id === revisionId);
      if (!revision) return null;
      const byId = new Map(rows.draft);
      for (const id of blocksOf(revision.data)) {
        const before = must(await gateway.history(writer, id)).find((each) => each.savedAt <= revision.savedAt);
        if (before) byId.set(id, before.data);
      }
      return textOf(revision.data, byId);
    },
  };
}
