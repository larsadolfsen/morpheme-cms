import { blobId } from '../git.mjs';
import { DRAFTS, draftPath, timeOf } from '../versions.mjs';
import { isPageFilePath, isUploadPath, livePathOf, PAGES, POSTS } from './pagePaths.mjs';
import { blocksOf, fileBlocksOf, markdownFromDocuments, strayLine, unreadable } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { blocksWithIds, pageFileOf } from './pageFileIds.mjs';
import { blockIdsOf } from './storage.mjs';

export const WRITER = { kind: 'account', id: 'editor' };
export const VISITOR = { kind: 'visitor', asStored: true };
const encoder = new TextEncoder();

export const oidOf = (text) => blobId(encoder.encode(text));
const isPageDocument = (document) => document['@type'] === 'WebPage' || document['@type'] === 'BlogPosting';
const stripped = (document) => JSON.stringify({ ...document, dateModified: undefined });

/** Whether a media record is of an uploaded file, whose name holds the record's id. @param {Record<string, any>} document */
export const isUpload = ({ '@id': id, contentUrl }) => isUploadPath(`public${contentUrl}`) && contentUrl.includes(`-${id}.`);

/** The document without the alt text an uploaded file has in its record. @param {Record<string, any>} document */
export const asShown = (document) => (isUpload(document) ? { ...document, description: undefined, decorative: undefined } : document);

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

/** @param {{ history: (reader: any, id: string) => Promise<any> }} gateway @param {{ kind: 'account', id: string }} writer */
export const revisionsFrom = (gateway, writer) => async (id) => must(await gateway.history(writer, id)).map(({ data }) => data);

const usedElsewhere = (id) =>
  new PageFileError('refused', `The block ${id} is also used somewhere else, so saving this would change it there too.`);

/** Throws a PageFileError when another document places a block of `document`, or a block inside one, because a restore changes them all.
 * @param {Map<string, Record<string, any>>} rows @param {Record<string, any>} document @param {Map<string, Record<string, any>>} published */
const refuseSharedBlocks = (rows, document, published) => {
  const own = new Set([document['@id']]);
  for (const id of own) for (const each of blockIdsOf(rows.get(id) ?? {})) own.add(each);
  const others = [...rows.values(), ...published.values()].filter((row) => !own.has(row['@id']));
  const shared = others.flatMap(blockIdsOf).find((id) => own.has(id));
  if (shared) throw usedElsewhere(shared);
};

/**
 * What a new save of a document from the editor's Markdown takes: `documentsOf` reads the Markdown, where each block and entry keeps
 * its id. Throws a PageFileError where a save would lose or change something the editor can't show.
 *
 * @param {Map<string, Record<string, any>>} rows the database's rows as saved, by `@id`
 * @param {Record<string, any> | undefined} existing the document saved over
 * @param {string} key the key of the document in `documentsFromMarkdown`: `<kind>:<slug>`
 * @param {Map<string, Record<string, any>>} [published] the published version of each row that has one
 * @param {(id: string) => Promise<Record<string, any>[]>} [revisionsOf] a document as it was in each of its revisions
 */
export function savedIds(rows, existing, key, published = new Map(), revisionsOf = async () => []) {
  const others = [...rows.values(), ...published.values()].filter((row) => row['@id'] !== existing?.['@id']);
  const elsewhere = new Set(others.flatMap(blocksOf));
  const savedOver = blocksOf(existing ?? {});
  const live = blocksOf(published.get(existing?.['@id']) ?? {}).filter((id) => !elsewhere.has(id));
  const ownBlocks = [...new Set([...savedOver, ...live])];
  const taken = new Set(ownBlocks);
  for (const row of rows.values()) if (row['@id'] !== existing?.['@id']) taken.add(row['@id']);
  const make = idMaker(taken);
  const shared = savedOver.find((id) => elsewhere.has(id));
  if (shared) throw usedElsewhere(shared);
  const refuseChangedImages = (ids, from) => {
    const changed = ids.filter((id) => JSON.stringify(from.get(id) ?? {}).match(/"(caption|focalPoint)"/));
    if (changed.length)
      throw new PageFileError('refused', `A block holds an image caption or focal point the editor cannot show (${changed.join(', ')}).`);
  };
  refuseChangedImages(savedOver, rows);
  const media = new Map(
    [...rows.values()].filter((row) => row['@type'] === 'ImageObject' && row.contentUrl).map((row) => [row.contentUrl, row]),
  );
  const known = new Set(media.keys());
  const newMedia = () => [...media.values()].filter((record) => !known.has(record.contentUrl));
  const orphans = (blocks) => ownBlocks.filter((id) => !blocks.some((block) => block['@id'] === id));
  const removedBlocks = async (id) => {
    const placed = new Set((await revisionsOf(id)).flatMap(blocksOf));
    return new Map(await Promise.all([...placed].map(async (each) => [each, (await revisionsOf(each)).flatMap(blockIdsOf)])));
  };
  const documentsOf = async (text, context) => {
    const id = existing?.['@id'] ?? make(key);
    const versionOf = (ids, from) => fileBlocksOf([existing, ...ids.flatMap((own) => from.get(own) ?? [])], media);
    const base = versionOf(savedOver, rows);
    const blocks = blocksWithIds(text, { id, before: [...base, ...versionOf(live, published)], base, taken });
    refuseChangedImages(
      live.filter((own) => blocks.some(({ block }) => block['@id'] === own)),
      published,
    );
    const placed = new Map(blocks.map(({ block }, index) => [`${key}:block:${index + 1}`, block['@id']]));
    const made = documentsFromMarkdown(pageFileOf(text, id, blocks), {
      ...context,
      pageId: id,
      newId: (each) => placed.get(each) ?? make(each),
      media,
    });
    const [page, ...own] = made.documents;
    const problem = unreadable(made.documents);
    if (problem) throw new PageFileError('refused', problem);
    const nested = [rows, published].flatMap((from) => ownBlocks.flatMap((each) => blockIdsOf(from.get(each) ?? {})));
    const back = [...new Set(own.flatMap(blockIdsOf))].filter((each) => !nested.includes(each));
    if (back.length) {
      const removed = await removedBlocks(id);
      const outside = [...rows.values(), ...published.values()].filter((row) => row['@id'] !== id && !removed.has(row['@id']));
      const placed = new Set(outside.flatMap(blockIdsOf));
      const inside = [...removed.values()].flat();
      const stray = back.find((each) => !rows.has(each) || !inside.includes(each) || placed.has(each));
      if (stray) throw new PageFileError('refused', strayLine(stray));
      const missing = back.filter((each) => !own.some((block) => block['@id'] === each));
      made.documents.push(...missing.map((each) => ({ ...rows.get(each), creativeWorkStatus: page.creativeWorkStatus })));
    }
    return made;
  };
  return { documentsOf, make, media, newMedia, orphans };
}

/**
 * The pages and posts of the database as the files the editor reads: `src/content/pages/<slug>.md`, `src/content/blog/<slug>.md`
 * and, where a page has changes that are not published, its waiting version `src/drafts/<the same>.md`. A file's `oid` is git's
 * id of its text, so the editor's check that nobody saved first works unchanged. The alt text an uploaded file has in its record is
 * not in the page's text, so a change of it is not a change of the page.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage> & { schedule: ReturnType<typeof import('../gateway/schedule.mjs').gatewaySchedule> }} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function pageFiles(gateway, { writer = WRITER } = {}) {
  const load = async () => {
    const [saved, live, times] = await Promise.all([gateway.list(writer, {}), gateway.list(VISITOR, {}), gateway.schedule.list(writer)]);
    const draft = new Map(must(saved).map((document) => [document['@id'], asShown(document)]));
    const published = new Map(must(live).map((document) => [document['@id'], asShown(document)]));
    const scheduled = new Map(must(times).map((each) => [each.id, each]));
    return { draft, published, scheduled };
  };

  const textOf = (page, rows, path = livePath(page)) => markdownFromDocuments(page, rows, { slug: fromPath(path).slug });

  const timesOf = (published, { publishTime, unpublishTime, redirect } = {}) => {
    const target = published.get(redirect);
    return {
      ...(publishTime && { publishTime }),
      ...(unpublishTime && { unpublishTime }),
      ...(target && { redirect: livePath(target) }),
    };
  };

  const filesOf = async (rows, { archived = false } = {}) => {
    const { draft, published } = rows;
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
        times: timesOf(published, rows.scheduled.get(page['@id'])),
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

  const archive = async (id) => {
    must(await gateway.archive(writer, id));
  };

  const holds = async (rows, path) => {
    const { live } = fromPath(path);
    return [...(await filesOf(rows)), ...(await filesOf(rows, { archived: true }))].some((file) => file.path === live);
  };

  const refuseTakenAddress = (rows, page) => {
    const clash = [...rows.draft.values(), ...rows.published.values()].find(
      (row) => row.url === page.url && row['@id'] !== page['@id'] && row.creativeWorkStatus !== 'Archived',
    );
    if (clash) throw new PageFileError('exists', page.url);
  };

  const planSave = async (rows, { path, text, oid, restore, from = path, publishTime, waiting: replaced }, files) => {
    const { waiting, live, kind, slug } = fromPath(path);
    const { live: opened } = fromPath(from);
    const here = files.find((file) => file.path === from);
    if (here && here.oid !== oid) throw new PageFileError(oid ? 'conflict' : 'exists', here.path);
    if (!here && (oid || from !== path)) throw new PageFileError('conflict', path);
    if (restore) {
      const archived = rows.draft.get(restore);
      if (!isPageDocument(archived ?? {}) || archived.creativeWorkStatus !== 'Archived' || livePath(archived) !== path)
        throw new PageFileError('conflict', path);
      const page = { ...archived, creativeWorkStatus: 'Draft' };
      refuseTakenAddress(rows, page);
      refuseSharedBlocks(rows.draft, archived, rows.published);
      return { page, documents: [page] };
    }
    const livePage = files.find((file) => file.path === opened);
    if (waiting && !livePage) {
      const parent = `${live.slice(0, live.lastIndexOf('/'))}.md`;
      if (files.some((file) => file.path === parent))
        throw new PageFileError('refused', 'A named version of a page in the database is not built yet.');
      if (await holds(rows, live)) throw new PageFileError('conflict', path);
      throw new PageFileError('git', 'The page of this waiting version is a file.');
    }
    if (publishTime !== undefined && publishTime !== (rows.scheduled.get(livePage?.id)?.publishTime ?? null))
      throw new PageFileError('conflict', path);
    const existing = livePage ? rows.draft.get(livePage.id) : undefined;
    if (!waiting && existing) {
      const waitingFile = files.find((file) => file.path === draftPath(opened));
      if (replaced !== undefined && waitingFile?.oid !== replaced) throw new PageFileError('conflict', draftPath(opened));
      if (waitingFile && !replaced)
        throw new PageFileError(
          'refused',
          'This page has changes that are not published yet. Publish them or discard them, then save again.',
        );
    }

    if (timeOf(text)) throw new PageFileError('refused', 'The page is in the database, so its time is set in Schedule.');
    const { documentsOf, make, newMedia, orphans } = savedIds(
      rows.draft,
      existing,
      `${kind}:${slug}`,
      rows.published,
      revisionsFrom(gateway, writer),
    );
    const made = await documentsOf(text, { kind, slug });
    if (made.problems.length || made.lost.length) {
      const inDatabase = existing || waiting || (await holds(rows, path));
      throw new PageFileError(inDatabase ? 'refused' : 'git', [...made.problems, ...made.lost].join('\n'));
    }
    const [written, ...blocks] = made.documents;
    const kept = Object.entries(existing ?? {}).filter(([field]) => !made.fields.includes(field));
    const page = { ...Object.fromEntries(kept), ...written };
    refuseTakenAddress(rows, page);
    const shownAt = rows.published.get(page['@id'])?.url;
    const old = page.previousUrls ?? [];
    if (shownAt && shownAt !== page.url && !old.some(({ url }) => url === shownAt))
      page.previousUrls = [...old, { '@id': make(`${page['@id']}:previousUrl:${shownAt}`), url: shownAt }];
    return {
      waiting,
      page,
      documents: [page, ...blocks, ...newMedia()],
      orphans: orphans(blocks),
      discarded: Boolean(replaced) && page.creativeWorkStatus === 'Draft',
    };
  };

  const planRemoval = (rows, { path, oid }, files) => {
    const here = files.find((file) => file.path === path);
    if (here?.oid !== oid) throw new PageFileError('conflict', path);
    if (!fromPath(path).waiting) return { archived: here.id, documents: [{ ...rows.draft.get(here.id), creativeWorkStatus: 'Archived' }] };
    const page = rows.published.get(here.id);
    const blocks = blocksOf(page).map((id) => rows.published.get(id));

    return { waiting: true, discarded: true, documents: [page, ...blocks.filter(Boolean)] };
  };

  const write = async (rows, { discarded, documents }, times) => {
    const id = documents[0]['@id'];
    const changes = documents.map((document) => ({ document, openedAt: rows.draft.get(document['@id'])?.dateModified ?? null }));
    const next = times ?? (discarded && rows.scheduled.get(id)?.publishTime ? { publishTime: null } : undefined);
    must(await (next ? gateway.schedule.save(writer, id, next, changes) : gateway.save(writer, changes)));
  };

  const shown = ({ path, text, oid, dateModified, published, times }) => ({ path, text, oid, at: dateModified, published, times });

  const pageAt = (files, path) => {
    const page = files.find((file) => file.path === path && file.times);
    if (!page) throw new PageFileError('conflict', path);
    return page;
  };

  const targetOf = (files, path) => {
    if (!path) return path;
    const target = files.find((file) => file.path === path && file.published);
    if (!target) throw new PageFileError('refused', 'The page to send visitors to is not published.');
    return target.id;
  };

  return {
    /** Every page and post file, and the token the editor compares to see that something changed. */
    async list() {
      const rows = await load();
      const files = await filesOf(rows);
      const token = await oidOf(files.map((file) => `${file.path} ${file.oid} ${JSON.stringify(file.times)}`).join('\n'));
      return {
        files: files.map(shown),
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
      return holds(await load(), path);
    },

    /**
     * Throws what the first of these changes that can't be saved would throw, and writes nothing. Each is checked against the pages as
     * the ones before it leave them. A `text` of `null` removes the file. A change that belongs in a file is passed over.
     * @param {{ path: string, text: string | null, oid: string | null, restore?: string, from?: string, waiting?: string }[]} changes
     */
    async check(changes) {
      const rows = await load();
      for (const change of changes) {
        const { path, text, oid, from = path } = change;
        const files = await filesOf(rows);
        const opened = files.find((file) => file.path === from);
        if ((text === null || oid) && !opened && !(await holds(rows, from))) continue;
        try {
          const { waiting, archived, page, documents } =
            text === null ? planRemoval(rows, change, files) : await planSave(rows, change, files);
          for (const document of documents) {
            rows.draft.set(document['@id'], document);
            if (!waiting && page?.creativeWorkStatus === 'Published') rows.published.set(document['@id'], document);
          }
          if (!waiting && page?.creativeWorkStatus === 'Draft') rows.published.delete(page['@id']);
          if (text === null && archived) rows.published.delete(archived);
        } catch (e) {
          if (!(e instanceof PageFileError)) throw e;
          if (e.code === 'refused') throw new PageFileError('refused', `${rows.draft.get(opened?.id)?.name ?? path}: ${e.message}`);
          if (e.code !== 'git') throw e;
        }
      }
    },

    /** The archived pages and posts, with their id and the time each was last changed. */
    async archived() {
      return (await filesOf(await load(), { archived: true })).map(({ id, path, text, oid, dateModified }) => ({
        id,
        path,
        text,
        oid,
        at: dateModified,
      }));
    },

    /**
     * Saves the file at `path` as `text`. `oid` is the id of the file as the editor opened it, `null` for a new file. The live file is
     * saved and published, or unpublished when its status is `draft`; a waiting version is saved and stays unpublished. `restore` is the id
     * of the archived page to bring back as it was, whatever `text` says. `from` is the file a page with a new address was opened as, with
     * its `oid`. The answer's `path` is the file the page is now: its address decides the name. `waiting` is the `oid` of the waiting
     * version that the text replaces. `publishTime` is the time the editor knew, so a time someone else set is a conflict. `times` are
     * saved with the text, or neither is.
     * Throws a PageFileError.
     * @param {{ path: string, text: string, oid: string | null, restore?: string, from?: string, waiting?: string, publishTime?: string | null, times?: { publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null } }} change @returns {Promise<{ path: string, oid: string, placed: 'database' }>}
     */
    async save(change) {
      const { path, text, times, restore } = change;
      const rows = await load();
      const files = await filesOf(rows);
      const plan = await planSave(rows, change, files);
      const { waiting, page, orphans } = plan;
      if (restore) must(await gateway.restore(writer, restore));
      else await write(rows, plan, times && { ...times, redirect: targetOf(files, times.redirect) });
      if (!waiting && page.creativeWorkStatus === 'Published') {
        must(await gateway.publish(writer, page['@id']));
        for (const orphan of orphans) await archive(orphan);
      }
      if (!waiting && page.creativeWorkStatus === 'Draft' && rows.published.has(page['@id']))
        must(await gateway.unpublish(writer, page['@id']));
      const after = await load();
      const file = (await filesOf(after)).find((each) => (waiting ? each.path === path : each.id === page['@id']));
      return { path: file?.path ?? path, oid: file?.oid ?? (await oidOf(text)), placed: 'database' };
    },

    /** Archives the page (the live file) or discards its waiting version (the waiting file). @param {{ path: string, oid: string }} change */
    async remove(change) {
      const rows = await load();
      const plan = planRemoval(rows, change, await filesOf(rows));
      if (plan.archived) return archive(plan.archived);
      await write(rows, plan);
    },

    /**
     * Sets when the page is published and unpublished, and the live page its visitors are sent to after that. A time that is left out
     * stays as it is, and `null` cancels it. The answer is the page's times. Throws a PageFileError.
     * @param {{ path: string, publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null }} change `redirect` is a page's file
     */
    async schedule({ path, publishTime, unpublishTime, redirect }) {
      const rows = await load();
      const files = await filesOf(rows);
      const times = { publishTime, unpublishTime, redirect: targetOf(files, redirect) };
      return timesOf(rows.published, must(await gateway.schedule.save(writer, pageAt(files, path).id, times)));
    },

    /**
     * Takes the page off the site now, and sends its visitors to `redirect` when there is one. The answer is the file it is now, which
     * holds the changes that waited. Throws a PageFileError.
     * @param {{ path: string, oid: string, redirect?: string | null }} change
     */
    async unpublish({ path, oid, redirect }) {
      const files = await filesOf(await load());
      const page = pageAt(files, path);
      if (page.oid !== oid) throw new PageFileError('conflict', path);
      must(await gateway.unpublish(writer, page.id, { redirect: targetOf(files, redirect) ?? undefined }));
      return shown((await filesOf(await load())).find((file) => file.id === page.id));
    },

    /** The revisions of a page file, and when it was published and unpublished, each newest first. @param {string} path */
    async history(path) {
      const { live } = fromPath(path);
      const rows = await load();
      const file = (await filesOf(rows)).concat(await filesOf(rows, { archived: true })).find((each) => each.path === live);
      if (!file) return { revisions: [], publications: [] };
      const [revisions, publications] = await Promise.all([gateway.history(writer, file.id), gateway.publications(writer, file.id)]);
      return {
        revisions: must(revisions).map(({ id, savedAt, savedBy }) => ({ id, at: savedAt, by: savedBy ?? '' })),
        publications: must(publications).map(({ id, operation, startTime, agent }) => ({ id, operation, at: startTime, by: agent ?? '' })),
      };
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
