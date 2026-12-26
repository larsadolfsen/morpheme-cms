import { localTime, untilTime } from '../notice.mjs';
import { blobId } from '../git.mjs';
import {
  clean,
  draftPage,
  draftPath,
  due,
  pageOf,
  publish as publishChanges,
  unpublish as unpublishChanges,
  published,
  saveDraft,
  schedule,
  timeOf,
  WAITING,
} from '../versions.mjs';
import { DATA_TYPES, githubData } from './githubData.mjs';
import { draftOf, FOOTER, isPageFilePath, livePathOf } from './pagePaths.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { patchMarkdown, PatchRefused } from './markdownPatch.mjs';
import { BLOCK_LINE, byPublishAt, selected } from './storage.mjs';

const encoder = new TextEncoder();
const oidOf = (text) => blobId(encoder.encode(text));
const isPage = (document) => document['@type'] === 'WebPage' || document['@type'] === 'BlogPosting';
const kindOf = (path) => (path.includes('/blog/') ? 'post' : 'page');
const slugOf = (path) =>
  path.slice(path.indexOf(kindOf(path) === 'post' ? '/blog/' : '/pages/') + (kindOf(path) === 'post' ? 6 : 7), -'.md'.length);
/** The `@id` of the page or post a file holds. @param {string} path */
export const idOf = (path) => idMaker(new Set())(`${kindOf(path)}:${slugOf(path)}`);
const idsAsked = ({ match, rules } = {}) =>
  match === 'any' && rules?.length && rules.every(({ field, comparison }) => field === '"@id"' && comparison === 'equals')
    ? rules.map(({ value }) => value)
    : undefined;
const unsupported = (what) => new Error(`The GitHub provider does not do ${what}: it does not work on page files either`);

/**
 * @typedef {{ list(): Promise<string[]>, read(paths: string[]): Promise<Map<string, string>>,
 *   commit(message: string, changes: { path: string, text: string | null }[]): Promise<string | void>,
 *   history(path: string): Promise<{ id: string, savedAt: string, savedBy: string }[]>,
 *   versionText(path: string, id: string): Promise<string | null>,
 *   removed(): Promise<string[]>, removedText(path: string): Promise<string | null> }} PageFiles
 * The repository as the provider sees it: the page and post files and their waiting versions, one commit for a set of changes, a
 * file's history, the page files that were deleted, and the text a deleted file had. `list` gives every `.md` path under `src/content/{pages,blog}` and `src/drafts`,
 * and the data files that hold documents (`githubData.mjs`).
 */

/**
 * The repository for one set of operations: each file is read once, and `flush` makes their commits one.
 *
 * @param {PageFiles} files
 * @returns {PageFiles & { flush(message: string): Promise<void> }}
 */
export function batched(files) {
  const held = new Map();
  const reading = new Map();
  let listing;
  const before = async (paths) => {
    const missing = paths.filter((path) => !reading.has(path));
    if (missing.length) {
      const texts = files.read(missing);
      for (const path of missing)
        reading.set(
          path,
          texts.then((found) => found.get(path)),
        );
    }
    return new Map(await Promise.all(paths.map(async (path) => [path, await reading.get(path)])));
  };
  return {
    ...files,
    async list() {
      const paths = new Set(await (listing ??= files.list()));
      for (const [path, text] of held) text === null ? paths.delete(path) : paths.add(path);
      return [...paths];
    },
    async read(paths) {
      const texts = await before(paths.filter((path) => !held.has(path)));
      for (const path of paths) if (typeof held.get(path) === 'string') texts.set(path, held.get(path));
      return texts;
    },
    async commit(_message, changes) {
      for (const { path, text } of changes) held.set(path, text);
    },
    async flush(message) {
      const texts = await before([...held.keys()]);
      const changes = [...held].filter(([path, text]) => (texts.get(path) ?? null) !== text).map(([path, text]) => ({ path, text }));
      if (changes.length) await files.commit(message, changes);
    },
  };
}

/**
 * The storage provider for a site that keeps its content in its repository: pages and posts as Markdown files, and headers, menus,
 * the footer, colors and apps' documents as JSON files (`githubData.mjs`). It speaks the storage contract's documents; each page is the file a
 * person would have written. A save changes only what the document changed
 * (`markdownPatch.mjs`), a save of a live page is its waiting version, and Publish makes it the page file, so what the editor does
 * to file pages today (`lib/versions.mjs`) is what the contract's operations do. A document's `dateModified` is its file's git
 * id, and `openedAt` is the one the writer opened.
 *
 * @param {PageFiles} files
 * @param {{ colors?: string }} [options] colors: the path of the site's colors file
 */
export function githubProvider(files, { colors } = {}) {
  const data = githubData(files, colors);
  const pagesOf = async (naming) => {
    const paths = (await files.list()).filter(isPageFilePath);
    const texts = await files.read(paths);
    const lives = paths.filter((path) => path.startsWith('src/content/'));
    const pages = new Map(lives.map((path) => [path, { path, text: texts.get(path) ?? '', drafts: {}, oids: {} }]));
    for (const path of paths) {
      const found = path.startsWith('src/drafts/') ? pageOf(path, lives) : null;
      if (!found) continue;
      if (!pages.has(found.path)) pages.set(found.path, { path: found.path, text: '', drafts: {}, oids: {} });
      pages.get(found.path).drafts[found.id] = texts.get(path) ?? '';
    }
    const wanted = [...pages.values()].filter(
      (page) => !naming || [page.text, page.drafts.waiting].some((text) => naming.test(text ?? '')),
    );
    for (const page of wanted) {
      page.oids.live = await oidOf(page.text);
      if (page.drafts.waiting !== undefined) page.oids.waiting = await oidOf(page.drafts.waiting);
    }
    return wanted;
  };

  const documentsOf = (page, text, modified) => {
    const media = new Map();
    const { documents, broken } = documentsFromMarkdown(text, {
      kind: kindOf(page.path),
      slug: slugOf(page.path),
      newId: idMaker(new Set()),
      media,
    });
    return {
      broken,
      documents: [...documents.map((document) => ({ ...document, dateModified: modified })), ...media.values()],
    };
  };

  const view = (reader, pages) =>
    pages.flatMap((page) => {
      const own = reader.kind !== 'visitor';
      const text = own ? (page.drafts.waiting ?? page.text) : published(page.text) ? page.text : '';
      if (!text) return [];
      const { documents, broken } = documentsOf(page, text, own ? (page.oids.waiting ?? page.oids.live) : page.oids.live);
      if (broken) return [];
      const [first] = documents;
      if (!own && (first.creativeWorkStatus !== 'Published' || (first.datePublished && first.datePublished > new Date().toISOString())))
        return [];
      return documents.map((document) => ({ document, page }));
    });

  const find = (reader, pages, id) => view(reader, pages).find(({ document }) => document['@id'] === id);

  const commit = async (message, changes) => {
    if (changes.length) await files.commit(message, changes);
  };

  const everything = async (reader, { type, ids, naming } = {}) => {
    const kept = type === 'WebPage' || type === 'BlogPosting' ? [] : await data.documents(reader, type);
    const held = new Set(kept.flatMap((document) => (document['@type'] === 'ImageObject' ? [] : [document['@id']])));
    const pagesHold = !DATA_TYPES.has(type) && !ids?.every((id) => held.has(id));
    const paged = pagesHold ? view(reader, await pagesOf(naming)).map(({ document }) => document) : [];
    return [...new Map([...kept, ...paged].map((document) => [document['@id'], document])).values()];
  };

  /** What a save writes to page files, without writing it. */
  const pageSave = async (pages, current, changes) => {
    const owner = (id) => current.find(({ document }) => document['@id'] === id)?.page;
    const referencing = (id) => changes.find(({ document }) => isPage(document) && JSON.stringify(document).includes(`"${id}"`))?.document;
    const pathOf = (document) => owner(document['@id'])?.path ?? livePathOf(document);
    const byPath = new Map();
    for (const change of changes) {
      const id = change.document['@id'];
      const holder = isPage(change.document) ? change.document : referencing(id);
      const path = owner(id)?.path ?? (holder && pathOf(holder));
      if (!path) throw new Error(`${id} is not on a page this save has, so there is no page file to keep it in`);
      byPath.set(path, [...(byPath.get(path) ?? []), change]);
    }
    const conflicts = [];
    for (const [path, list] of byPath) {
      const page = pages.find((each) => each.path === path);
      const opened = page?.oids.waiting ?? page?.oids.live;
      for (const { document, openedAt, revision } of list)
        if (page && (openedAt !== opened || (revision && !timeOf(page.drafts[revision] ?? '')))) conflicts.push(document['@id']);
    }
    if (conflicts.length) return { conflicts, writes: [], saved: [], names: [] };

    const writes = [];
    const saved = [];
    try {
      for (const [path, list] of byPath) {
        const held = pages.find((each) => each.path === path) ?? { path, text: '', drafts: {}, oids: {} };
        const revision = list.find((each) => each.revision)?.revision;
        const version = revision ?? WAITING;
        const cancelled = revision ? schedule(held, null, revision) : [];
        writes.push(...cancelled);
        const page = cancelled.length ? { ...held, drafts: { ...held.drafts, [revision]: cancelled[0].text } } : held;
        const base = page.drafts[version] ?? page.text;
        const rows = new Map(
          base ? documentsOf(page, base, page.oids.waiting ?? page.oids.live).documents.map((document) => [document['@id'], document]) : [],
        );
        for (const { document } of list) rows.set(document['@id'], document);
        const document = list.find((each) => isPage(each.document))?.document ?? [...rows.values()].find(isPage);
        const text = base
          ? patchMarkdown(base, document, rows, { kind: kindOf(path), slug: slugOf(path) })
          : markdownFromDocuments(document, rows, { slug: slugOf(path) });
        const publishAt = list.find((each) => each.publishAt)?.publishAt;
        let result = text;
        if (!page.text || !published(page.text)) {
          result = draftPage(text);
          if (result !== page.text) writes.push({ path, text: result });
        } else if (text === page.text) {
          if (page.drafts[version] !== undefined) writes.push({ path: draftPath(path, version), text: null });
        } else {
          const [draft] = saveDraft(page, text, version);
          result = draft.text;
          if (result !== page.drafts[version]) writes.push(draft);
        }
        if (publishAt && published(page.text))
          writes.push(...schedule({ ...page, drafts: { [version]: result } }, localTime(publishAt), version));
        const modified = await oidOf(result);
        saved.push(...list.map(({ document: each }) => ({ ...each, dateModified: modified })));
      }
    } catch (error) {
      if (error instanceof PatchRefused) throw new Error(error.message);
      throw error;
    }
    return {
      conflicts,
      writes: [...new Map(writes.map((write) => [write.path, write])).values()],
      saved,
      names: [...byPath.keys()].map(slugOf),
    };
  };

  return {
    async get(reader, { id, url }) {
      const found = await everything(reader, { ids: id ? [id] : undefined });
      return found.find((document) => (id ? document['@id'] === id : document.url === url)) ?? null;
    },

    async list(reader, { type, filter, sort, limit, query } = {}) {
      const naming = query?.toLowerCase().startsWith('"header":') ? /^["']?header["']?\s*:/m : undefined;
      const found = await everything(reader, { type, ids: idsAsked(filter), naming });
      return selected(
        found.filter((document) => !type || document['@type'] === type),
        { filter, sort, limit, query },
      );
    },

    async versions(needles) {
      const paged = (await pagesOf()).flatMap((page) =>
        [[undefined, page.text], ...Object.entries(page.drafts)].flatMap(([id, text]) => {
          if (!text) return [];
          const unscheduled = id === WAITING && !timeOf(text);
          const state = id === undefined ? (published(text) ? 'live' : 'draft') : unscheduled ? 'draft' : 'change';
          return documentsOf(page, text, '').documents.map((document) => ({ state, document, file: true }));
        }),
      );
      return [...paged, ...(await data.versions())].filter(({ document }) => {
        const json = JSON.stringify(document);
        return needles.some((needle) => json.includes(needle));
      });
    },

    unkept: (documents) => data.unkept(documents),

    async urls() {
      return view({ kind: 'account' }, await pagesOf()).flatMap(({ document }) => (isPage(document) ? [document.url] : []));
    },

    async save(reader, changes, { changeSet } = {}) {
      if (changeSet) throw unsupported('change sets');
      const app = reader.kind === 'app';
      let pages = [];
      let current = [];
      let kept = await data.save(changes, undefined, app);
      const needsPages = ({ document }) => document['@type'] === 'ImageObject' || !kept.claimed.has(document['@id']);
      if (!kept || changes.some(needsPages)) {
        pages = await pagesOf();
        current = view(reader, pages);
        kept = await data.save(changes, new Map(current.map(({ document }) => [document['@id'], document])), app);
      }
      const rest = changes.filter(({ document }) => !kept.claimed.has(document['@id']));
      const paged = await pageSave(pages, current, rest);
      const conflicts = [...kept.conflicts, ...paged.conflicts];
      if (conflicts.length) return { conflicts };
      const names = [...new Set([...kept.names, ...paged.names])];
      await commit(`Save ${names.join(', ')}`, [...kept.writes, ...paged.writes]);
      return { saved: [...kept.saved, ...paged.saved] };
    },

    /**
     * The editor's door until the 0.21 page editor works on documents: it sends a page's Markdown, or the footer or colors file, and
     * the file is written as it was sent, in one commit; the footer's or colors' waiting version is dropped. `oid` is git's id of the
     * file as the editor opened it, `null` for a new file; `text` is `null` to delete.
     * @param {string} message
     * @param {{ path: string, text: string | null, oid: string | null }[]} changes
     * @returns {Promise<{ saved: Record<string, string>, commit: string } | { conflicts: { path: string, code: 'changed' | 'exists' }[] }>}
     */
    async saveText(message, changes) {
      const isData = (path) => path === FOOTER || path === colors;
      if (changes.some(({ path }) => !isPageFilePath(path) && !isData(path)))
        throw new Error('The GitHub provider takes page, post, footer and colors files only');
      const paths = changes.map(({ path }) => path);
      const texts = await files.read([...paths, ...paths.filter(isData).map(draftOf)]);
      const conflicts = [];
      const writes = [];
      for (const { path, text, oid } of changes) {
        const now = typeof texts.get(path) === 'string' ? await oidOf(texts.get(path)) : null;
        if (now !== oid) conflicts.push({ path, code: oid ? 'changed' : 'exists' });
        else if (text !== null || now !== null) writes.push({ path, text });
        if (isData(path) && typeof texts.get(draftOf(path)) === 'string') writes.push({ path: draftOf(path), text: null });
      }
      if (conflicts.length) return { conflicts };
      const done = writes.length ? await files.commit(message, writes) : undefined;
      const saved = await Promise.all(writes.filter(({ text }) => text !== null).map(async ({ path, text }) => [path, await oidOf(text)]));
      return { saved: Object.fromEntries(saved), commit: done ?? '' };
    },

    async publish(reader, id) {
      const held = await data.find(id);
      if (held) {
        const { writes, documents } = await data.publish(held);
        await commit(`Publish ${id}`, writes);
        return documents;
      }
      const found = find(reader, await pagesOf(), id);
      if (!found) throw new Error(`${id} is not a page or block of this site`);
      const { page } = found;
      await commit(`Publish ${slugOf(page.path)}`, publishChanges(page));
      const { documents } = documentsOf(page, page.drafts.waiting ?? clean(page.text), page.oids.waiting ?? page.oids.live);
      return documents.filter((document) => document['@type'] !== 'ImageObject');
    },

    async unpublish(reader, id) {
      const page = find(reader, await pagesOf(), id)?.page;
      if (!page || idOf(page.path) !== id || !published(page.text)) throw new Error(`${id} is not a published page`);
      const changes = unpublishChanges(page);
      await commit(`Unpublish ${slugOf(page.path)}`, changes);
      return documentsOf(page, changes[0].text, await oidOf(changes[0].text)).documents[0];
    },

    async publishDue() {
      const pages = await pagesOf();
      const ready = due(pages.filter((page) => page.text !== ''));
      const ids = [];
      for (const { page, id } of ready) {
        await commit(`Publish scheduled ${slugOf(page.path)}`, publishChanges(page, id));
        ids.push(documentsOf(page, page.drafts[id], '').documents[0]['@id']);
      }
      return ids;
    },

    async archive(reader, id) {
      const held = await data.find(id);
      if (held) return commit(`Archive ${id}`, data.archive(held, id));
      const found = find(reader, await pagesOf(), id);
      if (!found) return;
      const { page } = found;
      const waiting = Object.keys(page.drafts).map((version) => ({ path: draftPath(page.path, version), text: null }));
      await commit(`Archive ${slugOf(page.path)}`, [{ path: page.path, text: null }, ...waiting]);
    },

    async restore(reader, id) {
      const held = await data.find(id);
      if (held) return commit(`Restore ${id}`, data.restore(held, id));
      const path = (await files.removed()).find((each) => idOf(each) === id);
      if (!path) throw new Error(`${id} has no archived file to bring back`);
      const text = await files.removedText(path);
      if (text === null) throw new Error(`${id} has no archived file to bring back`);
      await commit(`Restore ${slugOf(path)}`, [{ path, text }]);
    },

    async delete(reader, id) {
      const held = await data.find(id);
      if (held) await commit(`Delete ${id}`, data.delete(held, id));
    },

    async history(reader, id) {
      const held = await data.find(id);
      if (held) return data.history(held, id);
      const found = find(reader, await pagesOf(), id);
      if (!found) return [];
      const versions = await files.history(found.page.path);
      return Promise.all(
        versions.map(async ({ id: version, savedAt, savedBy }) => {
          const text = await files.versionText(found.page.path, version);
          return {
            id: version,
            savedAt,
            savedBy,
            publishAt: text ? (timeOf(text) ?? null) : null,
            data: text ? documentsOf(found.page, text, await oidOf(text)).documents[0] : null,
          };
        }),
      );
    },

    async scheduled() {
      const changes = (await pagesOf()).flatMap((page) =>
        Object.entries(page.drafts).flatMap(([id, text]) =>
          untilTime(timeOf(text))
            ? [
                {
                  id,
                  savedAt: null,
                  savedBy: null,
                  publishAt: new Date(untilTime(timeOf(text))).toISOString(),
                  data: documentsOf(page, text, page.oids[id]).documents[0],
                },
              ]
            : [],
        ),
      );
      return changes.sort(byPublishAt);
    },

    async usage() {
      throw unsupported('a space report (git has no limit the backend shows)');
    },
  };
}
