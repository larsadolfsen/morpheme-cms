import { isDeepStrictEqual } from 'node:util';
import { byteLength } from '../autosave.mjs';
import { blobId } from '../git.mjs';
import {
  clean,
  draftPage,
  draftPath,
  isDraftPage,
  pageOf,
  publish as publishChanges,
  unpublish as unpublishChanges,
  published,
  saveDraft,
  timeOf,
  WAITING,
} from '../versions.mjs';
import { APP_FILE_BYTES, DATA_TYPES, githubData } from './githubData.mjs';
import { draftOf, FOOTER, isPageFilePath, livePathOf } from './pagePaths.mjs';
import { pageFileFromDocuments } from './markdownExport.mjs';
import { buildProblem, documentsFromMarkdown, idMaker, writtenId } from './markdownImport.mjs';
import { patchMarkdown, PatchRefused } from './markdownPatch.mjs';
import { kindOf, pageFilesOf, pageIdOf, readPages, slugOf, writtenIds } from './pageFileIds.mjs';
import { blockIdsOf, idsIn, MEDIA_TYPES, selected } from './storage.mjs';

const encoder = new TextEncoder();
const oidOf = (text) => blobId(encoder.encode(text));
const isPage = (document) => document['@type'] === 'WebPage' || document['@type'] === 'BlogPosting';
const idsAsked = ({ match, rules } = {}) =>
  match === 'any' && rules?.length && rules.every(({ field, comparison }) => field === '"@id"' && comparison === 'equals')
    ? rules.map(({ value }) => value)
    : undefined;
const isMedia = (document) => MEDIA_TYPES.includes(document['@type']);
const NEW_PAGE_ADDRESS = /^\/(?:(?!index\/)[a-z0-9][a-z0-9_-]{0,99}\/){0,4}$/;
/** The name the site's build knows a file by: two files with one name are one page there. */
const buildName = (path) =>
  path
    .toLowerCase()
    .replaceAll(' ', '-')
    .replace(/\/index\.md$/, '.md');
const FROM_THE_FILE = ['creativeWorkStatus', 'dateModified', 'dateCreated'];
const ALT = ['description', 'decorative'];
const isEmpty = (value) => !value || value.length === 0;
const isObject = (value) => value !== null && typeof value === 'object';

/** Whether `kept` holds all of `sent`: the file gives an entry without an `@id` one of its own. */
const holds = (kept, sent) =>
  isDeepStrictEqual(kept, sent) ||
  (isObject(kept) &&
    isObject(sent) &&
    Array.isArray(kept) === Array.isArray(sent) &&
    (!Array.isArray(sent) || kept.length === sent.length) &&
    Object.entries(sent).every(([key, value]) => value === undefined || holds(kept[key], value)));

/** `value` with the `@id`s in `ids` as the ones there. */
const withIds = (value, ids) => JSON.parse(JSON.stringify(value), (key, each) => (key === '@id' && ids.get(each)) || each);

const unsupported = (what) => new Error(`The GitHub provider does not do ${what}: it does not work on page files either`);

/**
 * @typedef {{ list(): Promise<string[]>, read(paths: string[]): Promise<Map<string, string>>,
 *   commit(message: string, changes: { path: string, text: string | null }[]): Promise<string | void>,
 *   history(path: string): Promise<{ id: string, savedAt: string, savedBy: string }[]>,
 *   versionText(path: string, id: string): Promise<string | null>,
 *   removed(): Promise<Map<string, string>> }} PageFiles
 * The repository as the provider sees it: the page and post files and their waiting versions, one commit for a set of changes, a
 * file's history, and the page files that were deleted with the text each had. `list` gives every `.md` path under `src/content/{pages,blog}` and `src/drafts`,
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
    const { pages, owners } = await readPages(files);
    const wanted = pages
      .filter((page) => !naming || [page.text, page.drafts.waiting].some((text) => naming.test(text ?? '')))
      .map((page) => ({ ...page, owners, oids: {} }));
    for (const page of wanted) {
      page.oids.live = await oidOf(page.text);
      if (page.drafts.waiting !== undefined) page.oids.waiting = await oidOf(page.drafts.waiting);
    }
    return wanted;
  };

  const contextOf = ({ path, id, owners }, text) => {
    const owns = (written) => (owners.get(written) ?? path) === path;
    return {
      kind: kindOf(path),
      slug: slugOf(path),
      newId: idMaker(new Set([id, ...writtenIds(text)]), { has: (made) => !owns(made) }),
      owns,
      pageId: id,
    };
  };

  const documentsOf = (page, text, modified) => {
    const media = new Map();
    const { documents, broken, fields } = documentsFromMarkdown(text, { ...contextOf(page, text), media });
    return {
      broken,
      fields,
      documents: [...documents, ...media.values()].map((document) => ({ ...document, dateModified: modified })),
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
    const paged = pagesHold
      ? view(reader, await pagesOf(naming)).flatMap(({ document }) => (held.has(document['@id']) ? [] : [document]))
      : [];
    return [...new Map([...kept, ...paged].map((document) => [document['@id'], document])).values()];
  };

  /** The image `id` of what a save holds, or of a page file or a data file. */
  const imageOf = async (id, documents, current) => {
    const image =
      documents.find((document) => document['@id'] === id) ??
      current.find(({ document }) => document['@id'] === id)?.document ??
      (await data.documents({ kind: 'account' })).find((document) => document['@id'] === id);
    return image && isMedia(image) ? image : undefined;
  };

  /** What the `changes` of a save of `documents` write to page files, without writing it. */
  const pageSave = async (pages, current, changes, documents) => {
    const byId = new Map(changes.map(({ document }) => [document['@id'], document]));
    const held = (id) => current.find(({ document }) => document['@id'] === id);
    const uses = (page, id) => blockIdsOf(page).includes(id) || idsIn([page, ...blockIdsOf(page).map((block) => byId.get(block))]).has(id);
    const pathOf = (document) => held(document['@id'])?.page.path ?? livePathOf(document);
    const byPath = new Map();
    for (const change of changes) {
      const { document } = change;
      const id = document['@id'];
      const holder = isPage(document) ? document : changes.find((each) => isPage(each.document) && uses(each.document, id))?.document;
      const path = (!(holder && isMedia(document)) && held(id)?.page.path) || (holder && pathOf(holder));
      if (!path) throw new Error(`${id} is not on a page this save has, so there is no page file to keep it in`);
      byPath.set(path, [...(byPath.get(path) ?? []), change]);
    }
    const conflicts = [];
    for (const [path, list] of byPath) {
      const page = pages.find((each) => each.path === path);
      const opened = page?.oids.waiting ?? page?.oids.live;
      const withPage = list.some(({ document }) => isPage(document));
      for (const { document, openedAt } of list) {
        const known = isPage(document) || (held(document['@id']) && !(isMedia(document) && withPage));
        if (page && known && openedAt !== opened) conflicts.push(document['@id']);
      }
    }
    if (conflicts.length) return { conflicts, writes: [], saved: new Map(), names: [] };

    const writes = [];
    const saved = new Map();
    const owners = pages[0]?.owners ?? new Map();
    try {
      for (const [path, list] of byPath) {
        const id = list.find(({ document }) => isPage(document))?.document['@id'];
        const page = pages.find((each) => each.path === path) ?? { path, id, owners, text: '', drafts: {}, oids: {} };
        const base = page.drafts.waiting ?? page.text;
        const before = new Map(base ? documentsOf(page, base).documents.map((document) => [document['@id'], document]) : []);
        const rows = new Map(before);
        for (const { document } of list) rows.set(document['@id'], document);
        for (const used of idsIn([...rows.values()])) {
          const image = rows.has(used) ? undefined : await imageOf(used, documents, current);
          if (image) rows.set(used, image);
        }
        const document = [...rows.values()].find(isPage);
        const text = base
          ? patchMarkdown(base, document, rows, contextOf(page, base))
          : pageFileFromDocuments(document, rows, { slug: slugOf(path) });
        let result = text;
        if (page.drafts.waiting === undefined && (!page.text || !published(page.text))) {
          result = draftPage(text);
          if (result !== page.text) writes.push({ path, text: result });
        } else if (text === page.text) {
          if (page.drafts.waiting !== undefined) writes.push({ path: draftPath(path), text: null });
        } else {
          const [draft] = saveDraft(page, text);
          result = draft.text;
          if (result !== page.drafts.waiting) writes.push(draft);
        }
        const problem = buildProblem(result, kindOf(path));
        if (problem) throw new Error(`${document['@id']} ${problem}`);
        const held = await keptOf(page, result, list, before, rows, current);
        list.forEach(({ document: sent }, index) => saved.set(sent['@id'], held[index]));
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

  /** The saved documents as the page file `text` holds them. Throws when it doesn't hold all of one. */
  const keptOf = async (page, text, list, before, rows, current) => {
    const { documents, fields } = documentsOf(page, text, await oidOf(text));
    const kept = new Map(documents.map((document) => [document['@id'], document]));
    const imageAt = new Map(documents.filter(isMedia).map((image) => [image.contentUrl, image['@id']]));
    const added = [...rows.values()].filter((row) => isMedia(row) && !before.has(row['@id']) && imageAt.has(row.contentUrl));
    const ids = new Map(added.map((image) => [image['@id'], imageAt.get(image.contentUrl)]));
    return list.map(({ document }) => {
      const sent = withIds(document, ids);
      const found = kept.get(sent['@id']);
      const extra = found && Object.keys(found).find((field) => !(field in sent) && !FROM_THE_FILE.includes(field));
      if (extra) throw new Error(`The page file of ${document['@id']} keeps its ${extra}`);
      const says = (value) => (field) =>
        FROM_THE_FILE.includes(field) ||
        holds(value?.[field], isPage(sent) && field === 'text' ? sent.text.trim() || undefined : sent[field]) ||
        ((isPage(sent) ? fields : isMedia(sent) ? ALT : []).includes(field) && value?.[field] === undefined && isEmpty(sent[field]));
      const elsewhere = isMedia(sent) && !Object.keys(sent).every(says(before.get(sent['@id'])));
      const copies = elsewhere ? current.filter((each) => each.page.path !== page.path && each.document['@id'] === sent['@id']) : [];
      if (![found, ...copies.map((each) => each.document)].every((value) => value && Object.keys(sent).every(says(value))))
        throw new Error(`A page file can't keep all of ${document['@id']}`);
      return found;
    });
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
      const paged = (await pagesOf()).flatMap((page) => {
        const { [WAITING]: waiting, ...named } = page.drafts;
        const file = published(page.text) ? 'live' : isDraftPage(page.text) ? 'draft' : 'change';
        const states = [
          ['draft', waiting ?? page.text],
          [file, page.text],
          ...(waiting && timeOf(waiting) ? [['change', waiting]] : []),
          ...Object.values(named).map((text) => ['change', text]),
        ];
        return states.flatMap(([state, text]) =>
          text ? documentsOf(page, text, '').documents.map((document) => ({ state, document })) : [],
        );
      });
      return [...paged, ...(await data.versions())].filter(({ document }) => {
        const json = JSON.stringify(document);
        return needles.some((needle) => json.includes(needle));
      });
    },

    async unkept(documents) {
      const pages = await pagesOf();
      const current = view({ kind: 'account' }, pages);
      const held = new Map(current.map(({ document }) => [document['@id'], document]));
      const { problem, rest } = await data.unkept(documents, held);
      if (problem || !rest.length) return problem;
      const added = rest.filter((document) => isPage(document) && !held.has(document['@id']));
      const paths = await files.list();
      const lives = pages.flatMap(({ path, text }) => (text ? [path] : []));
      for (const document of added) {
        const id = document['@id'];
        if (pages.some((page) => page.id === id)) throw new Error(`The page file of ${id} can't be read`);
        if (!NEW_PAGE_ADDRESS.test(document.url)) return `The address of ${id} can't be the name of a new page file`;
        const path = livePathOf(document);
        const taken =
          paths.some((each) => [path, draftPath(path)].includes(buildName(each))) ||
          paths.some((each) => pageOf(each, lives)?.path !== pageOf(each, [...lives, path])?.path);
        if (taken) return `The address of ${id} is the name of another page's file`;
      }
      try {
        const opened = (id) => current.find(({ document }) => document['@id'] === id)?.document.dateModified ?? null;
        await pageSave(
          pages,
          current,
          rest.map((document) => ({ document, openedAt: opened(document['@id']) })),
          documents,
        );
      } catch (error) {
        return error.message;
      }
      return undefined;
    },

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
      const paged = await pageSave(
        pages,
        current,
        rest,
        changes.map(({ document }) => document),
      );
      if (app && paged.writes.some(({ text }) => text && byteLength(text) > APP_FILE_BYTES))
        throw new Error(`A page file of an app's save would be over ${APP_FILE_BYTES} bytes`);
      const conflicts = [...kept.conflicts, ...paged.conflicts];
      if (conflicts.length) return { conflicts };
      const names = [...new Set([...kept.names, ...paged.names])];
      await commit(`Save ${names.join(', ')}`, [...kept.writes, ...paged.writes]);
      const saved = new Map([...kept.saved.map((document) => [document['@id'], document]), ...paged.saved]);
      return { saved: changes.map(({ document }) => saved.get(document['@id'])) };
    },

    /**
     * The editor's door until the 0.21 page editor works on documents: it sends a page's Markdown, or the footer or colors file, in one
     * commit. A page is written as its page file (`pageFilesOf`), a data file as it was sent, and its waiting version is dropped. `oid` is git's id of the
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
      const written = await pageFilesOf(writes, files);
      const done = written.length ? await files.commit(message, written) : undefined;
      const saved = await Promise.all(written.filter(({ text }) => text !== null).map(async ({ path, text }) => [path, await oidOf(text)]));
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

    async unpublish(reader, id, { redirect } = {}) {
      if (redirect) throw unsupported('a page to send visitors to');
      const page = find(reader, await pagesOf(), id)?.page;
      if (page?.id !== id || !published(page.text)) throw new Error(`${id} is not a published page`);
      const changes = unpublishChanges(page);
      await commit(`Unpublish ${slugOf(page.path)}`, changes);
      return documentsOf(page, changes[0].text, await oidOf(changes[0].text)).documents;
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
      const found = [...(await files.removed())].find(([path, text]) => [writtenId(text), pageIdOf(path)].includes(id));
      if (!found) throw new Error(`${id} has no archived file to bring back`);
      const [path, text] = found;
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
            data: text ? documentsOf(found.page, text, await oidOf(text)).documents[0] : null,
          };
        }),
      );
    },

    async publications() {
      throw unsupported('a publish history (git keeps the commits)');
    },

    async usage() {
      throw unsupported('a space report (git has no limit the backend shows)');
    },
  };
}
