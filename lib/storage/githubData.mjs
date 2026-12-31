import { isDeepStrictEqual } from 'node:util';
import { byteLength } from '../autosave.mjs';
import { blockIdsOf, isBlockRow } from '../blocks.mjs';
import { isPromotion } from '../promotions.mjs';
import { colorFileText, SCHEME_ID, schemeFields } from './colorFiles.mjs';
import { cookieListDocument } from './cookieList.mjs';
import { fieldsIn } from './cookieListFiles.mjs';
import { footerFileText } from './footerFile.mjs';
import { blocksFromMarkdown, idMaker } from './markdownImport.mjs';
import { oidOf } from './pageFiles.mjs';
import {
  COOKIES,
  documentFolder,
  draftOf,
  FOOTER,
  HEADERS,
  isDataFilePath,
  isDocumentPath,
  isJsonIn,
  isPromotionPath,
  liveOf,
  MENUS,
  promotionPath,
  SAFE_ID,
  SITE,
} from './pagePaths.mjs';
import { comesAlong, holdsPrivate, idsIn, MEDIA_TYPES, PAGE_TYPES, PRIVATE_FIELDS, PRIVATE_TYPES } from './storage.mjs';

const FOLDERS = { WPHeader: HEADERS, SiteNavigationElement: MENUS };
const DERIVED = ['dateModified', 'activeColorScheme'];
/** The name a new file can have, and the `@id` a new document. */
export const NEW_FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
export const APP_FILE_BYTES = 500_000;
const APP_FILES = 500;
export const DATA_TYPES = new Set([...Object.keys(FOLDERS), 'WPFooter', 'ColorScheme', 'WebSite']);

/** @param {Record<string, any>} document */
export const isPage = (document) => PAGE_TYPES.has(document['@type']);
const jsonText = (value) => `${JSON.stringify(value, null, 2)}\n`;
const published = (document) => ({ ...document, creativeWorkStatus: 'Published' });
const unstamped = ({ dateModified: _, ...document }) => document;
/** @param {Record<string, any>[]} documents */
export const byId = (documents) => new Map(documents.map((document) => [document['@id'], document]));
const publishedNow = (document) => ({
  ...published(document),
  ...(isPromotion(document) ? { publication: { '@type': 'PublicationEvent', startDate: new Date().toISOString() } } : {}),
});
const siteRow = (header) => published({ '@type': 'WebSite', '@id': 'site', ...(header ? { header } : {}) });

const refersOut = (value, known) =>
  value !== null &&
  typeof value === 'object' &&
  ((typeof value['@id'] === 'string' && !value['@type'] && !known(value['@id'])) ||
    Object.entries(value).some(([field, each]) => field !== 'source' && refersOut(each, known)));

const isOtherJson = (text) => {
  try {
    return !('@graph' in JSON.parse(text));
  } catch {
    return false;
  }
};

const recordPath = ({ '@id': id, '@type': type }) => {
  const own = !PAGE_TYPES.has(type) && !comesAlong(type);
  const folder = own && !PRIVATE_TYPES.has(type) && !Object.hasOwn(PRIVATE_FIELDS, type) && documentFolder(type);
  return folder ? `${folder}${id}.json` : undefined;
};

const footerDocuments = (source) => {
  const media = new Map();
  const made = blocksFromMarkdown(source, { slug: 'footer.json', newId: idMaker(new Set()), media });
  if (made.problems.length || made.lost.length) throw new Error([...made.problems, ...made.lost].join('\n'));
  return [published({ '@type': 'WPFooter', '@id': 'footer', text: made.text }), ...made.blocks, ...media.values()];
};

const formatsOf = (colors) => ({
  [FOOTER]: {
    id: 'footer',
    read: (text) => footerDocuments(JSON.parse(text).text),
    write: ([footer, ...rest]) => footerFileText(footer, byId(rest)),
  },
  [colors]: {
    id: SCHEME_ID,
    read: (text) => {
      const value = JSON.parse(text);
      if (!value.light || !value.dark) throw new Error('The colors are not complete');
      return [published({ '@type': 'ColorScheme', '@id': SCHEME_ID, name: 'Site colors', ...schemeFields(value) })];
    },
    write: ([scheme]) => colorFileText(scheme),
  },
  [SITE]: {
    id: 'site',
    read: (text) => [siteRow(JSON.parse(text).header)],
    write: ([{ header }]) => jsonText(header ? { header } : {}),
  },
});

const graph = (path) => ({
  id: path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
  read: (text) => JSON.parse(text)['@graph'],
  write: (documents) => jsonText({ '@graph': documents }),
});

/**
 * The documents a site on GitHub keeps in its data files: its headers, menus, promotions, footer, colors, cookie list, the header it uses by default,
 * and a file for each document apps save of another type (`documentFolder`). A file's waiting version is under `src/drafts`, and `publish` makes it the file. An archived document stays in its file with
 * that status. A document's `dateModified` is its file's git id.
 *
 * @param {import('./githubProvider.mjs').PageFiles} files
 * @param {string} colors the path of the site's colors file
 */
export function githubData(files, colors) {
  const formats = formatsOf(colors);
  const formatOf = (path) => formats[path] ?? graph(path);
  const isRecord = (path) => !formats[path] && isDocumentPath(path);

  const readDocuments = (path, text) => {
    try {
      const documents = formatOf(path).read(text);
      const main = documents.find((each) => each['@id'] === formatOf(path).id);
      const own = main && (!isRecord(path) || path.startsWith(documentFolder(main['@type'])));
      return own && documents.every((each) => SAFE_ID.test(each['@id']) && each['@type']) ? documents : null;
    } catch {
      return null;
    }
  };

  const textOf = (path, rows) => {
    const { id, write } = formatOf(path);
    const own = rows.get(id);
    if (!own) throw new Error(`${path} keeps only the document ${id}, its blocks and images`);
    return write([own, ...[...rows.values()].filter((each) => each !== own)]);
  };

  const textAt = (path, documents) => documents && textOf(path, byId(documents));

  const load = async (type) => {
    const records = !DATA_TYPES.has(type);
    const paths = (await files.list()).filter((path) => isDataFilePath(path, colors) || (records && isDocumentPath(path)));
    const texts = await files.read(paths);
    const entries = new Map();
    for (const path of paths) {
      const text = texts.get(path);
      if (typeof text !== 'string') continue;
      const live = liveOf(path);
      const entry = entries.get(live) ?? { path: live };
      const documents = readDocuments(live, text);
      entry[path === live ? 'live' : 'waiting'] = { oid: await oidOf(text), documents, other: !documents && isOtherJson(text) };
      entries.set(live, entry);
    }
    return entries;
  };

  const rowsOf = async (reader, entries) => {
    const own = reader.kind !== 'visitor';
    const rows = [...entries.values()].flatMap((entry) => {
      const version = own && entry.waiting?.documents ? entry.waiting : entry.live;
      const documents = version?.documents ?? [];
      if (
        !own &&
        isRecord(entry.path) &&
        documents.some((each) => each['@id'] === formatOf(entry.path).id && each.creativeWorkStatus === 'Draft')
      )
        return [];
      return documents
        .filter((document) => own || document.creativeWorkStatus !== 'Archived')
        .map((document) => ({ entry, document: { ...document, dateModified: version.oid } }));
    });
    let site = rows.find(({ document }) => document['@id'] === 'site');
    if (!site)
      rows.push((site = { entry: entries.get(SITE) ?? { path: SITE }, document: { ...siteRow(), dateModified: await oidOf('') } }));
    if (rows.some(({ entry }) => entry.path === colors)) site.document.activeColorScheme = { '@id': SCHEME_ID };
    return rows;
  };

  const find = async (id) => {
    const rows = await rowsOf({ kind: 'account' }, await load());
    return rows.find(({ document }) => document['@id'] === id && document['@type'] !== 'ImageObject')?.entry;
  };

  const ownPath = (document) => {
    if (document['@type'] === 'WPFooter') return FOOTER;
    if (document['@type'] === 'ColorScheme') return colors;
    if (document['@type'] === 'WebSite') return SITE;
    if (isPromotion(document)) return promotionPath(document['@id']);
    const folder = Object.hasOwn(FOLDERS, document['@type']) && FOLDERS[document['@type']];
    return folder ? `${folder}${document['@id']}.json` : undefined;
  };

  const heldPaths = (rows) => {
    const records = rows.filter(({ entry }) => isRecord(entry.path));
    const own = rows.filter(({ entry }) => !isRecord(entry.path));
    return new Map([...records, ...own].map(({ entry, document }) => [document['@id'], entry.path]));
  };

  const claim = (changes, rows, onPages, app) => {
    const held = heldPaths(rows);
    const changed = byId(changes.map(({ document }) => document));
    const paths = new Map();
    const placedIds = new Set(app ? changes.flatMap(({ document }) => blockIdsOf(document)) : []);
    for (const [id, document] of changed) {
      const path =
        ownPath(document) ??
        (document['@type'] === 'ImageObject' && onPages.has(id) ? undefined : held.get(id)) ??
        (app && !placedIds.has(id) ? recordPath(document) : undefined);
      if (path) paths.set(id, path);
    }
    for (const [id, path] of paths) {
      const document = changed.get(id);
      const media = [...idsIn(document)].filter((each) => MEDIA_TYPES.includes(changed.get(each)?.['@type']) && !onPages.has(each));
      for (const placed of [...blockIdsOf(document), ...media]) {
        if (changed.has(placed) && !paths.has(placed) && !ownPath(changed.get(placed))) paths.set(placed, path);
      }
    }
    return paths;
  };

  const misplaced = (documents, rows, onPages, paths) => {
    const held = heldPaths(rows);
    const known = byId([...onPages.values(), ...rows.map(({ document }) => document), ...documents]);
    const fileOf = (id) => (onPages.has(id) ? undefined : (paths.get(id) ?? held.get(id)));
    for (const document of documents) {
      const { '@id': id } = document;
      const isHeld = onPages.has(id) || held.has(id);
      if (isHeld && isPromotion(document) !== (held.get(id) === promotionPath(id)))
        return `${id} can't become a promotion or stop being one`;
      const isApart = (block) =>
        isBlockRow(known.get(block)) && fileOf(block) !== fileOf(id) && (isPromotion(document) || isPromotionPath(fileOf(block)));
      if (blockIdsOf(document).some(isApart)) return `${id} places a block that another file holds`;
    }
    return undefined;
  };

  const withBlocks = (id, documents) => {
    const rows = byId(documents);
    const ids = new Set([id]);
    for (const each of ids) for (const block of blockIdsOf(rows.get(each) ?? {})) ids.add(block);
    return ids;
  };

  const changeVersions = (entry, id, change) => {
    if (formats[entry.path]) throw new Error(`The GitHub provider does not archive or delete what ${entry.path} holds`);
    return ['live', 'waiting'].flatMap((version) => {
      const documents = entry[version]?.documents;
      if (!documents) return [];
      const ids = withBlocks(id, documents);
      const rows = byId(documents.flatMap((each) => (ids.has(each['@id']) ? change(each) : [each])));
      const path = version === 'live' ? entry.path : draftOf(entry.path);
      return [{ path, text: rows.has(formatOf(entry.path).id) ? textOf(entry.path, rows) : null }];
    });
  };

  return {
    async documents(reader, type) {
      return (await rowsOf(reader, await load(type))).map(({ document }) => document);
    },

    async cookieList() {
      const texts = await files.read((await files.list()).filter((path) => isJsonIn(path, COOKIES)));
      const document = cookieListDocument(
        Object.fromEntries([...texts].map(([path, text]) => [path, fieldsIn(text)]).filter(([, fields]) => fields)),
      );
      return { ...document, dateModified: await oidOf(JSON.stringify(document)) };
    },

    find,

    async versions() {
      const entries = await load();
      const live = [];
      for (const entry of entries.values()) {
        for (const version of [entry.live, entry.waiting])
          if (version && !version.documents && !(isRecord(entry.path) && version.other)) throw new Error(`${entry.path} can't be read`);
        live.push(...(entry.live?.documents ?? []).filter((document) => document.creativeWorkStatus !== 'Archived'));
      }
      const saved = await rowsOf({ kind: 'account' }, entries);
      return [...saved.map(({ document }) => ({ state: 'draft', document })), ...live.map((document) => ({ state: 'live', document }))];
    },

    /**
     * Why the data files can't keep what an app would save, or the documents that go to page files instead.
     *
     * @param {Record<string, any>[]} documents
     * @param {Map<string, Record<string, any>>} onPages the documents the page files hold, by `@id`
     * @returns {Promise<{ problem: string } | { rest: Record<string, any>[] }>}
     */
    async unkept(documents, onPages) {
      const refuse = (problem) => ({ problem });
      const secret = documents.find(holdsPrivate);
      if (secret) return refuse(`${secret['@id']} holds private data, which is never saved to a repository: it needs a database`);
      const entries = await load();
      const rows = await rowsOf({ kind: 'account' }, entries);
      const paths = claim(
        documents.map((document) => ({ document })),
        rows,
        onPages,
        true,
      );
      const held = heldPaths(rows);
      const apart = documents.find((document) =>
        blockIdsOf(document).some((id) => (paths.get(id) ?? held.get(id)) !== paths.get(document['@id'])),
      );
      if (apart) return refuse(`${apart['@id']} places a block that another file holds`);
      const targets = [...new Set(paths.values())].filter((path) => !formats[path]);
      const lower = (path) => path.toLowerCase();
      const added = targets.filter((path) => !entries.has(path)).length;
      if (added && entries.size + added > APP_FILES)
        return refuse(`A repository takes no new file from an app past ${APP_FILES} data files`);
      for (const path of targets) {
        const folder = path.slice(0, path.lastIndexOf('/') + 1);
        const name = path.slice(folder.length, -'.json'.length);
        if (!entries.has(path) && !NEW_FILE_NAME.test(name)) return refuse(`${name} can't be the name of a new file`);
        const taken = [...entries.values()].some(
          (entry) =>
            lower(entry.path).startsWith(lower(folder)) &&
            (!entry.path.startsWith(folder) ||
              (entry.path !== path && lower(entry.path) === lower(path)) ||
              [entry.live, entry.waiting].some((version) => version && !version.documents)),
        );
        if (taken) return refuse(`${folder} holds other files, so ${name} can't be saved there`);
      }
      return { rest: documents.filter((document) => !paths.has(document['@id'])), ids: rows.map(({ document }) => document['@id']) };
    },

    /**
     * What a save writes of these changes, without writing it: the waiting version of each file it changes, the documents as
     * they are then, and the ids it took. A conflict writes nothing.
     *
     * @param {{ document: Record<string, any>, openedAt?: string | null }[]} changes
     * @param {Map<string, Record<string, any>>} [onPages] the documents the page files hold, by `@id`; without them the answer is
     *   `null` when the changes can't be saved without reading the page files
     * @param {boolean} [app] whether an app saves, so a new document of another type gets a file of its own
     */
    async save(changes, onPages, app) {
      const promotes = changes.some(({ document }) => isPromotion(document));
      if (promotes && !onPages) return null;
      const paged = onPages ?? new Map();
      if (!promotes && changes.every(({ document }) => paged.has(document['@id']) || isPage(document)))
        return { claimed: new Map(), conflicts: [], writes: [], saved: [], names: [] };
      const entries = await load();
      const rows = await rowsOf({ kind: 'account' }, entries);
      const current = byId(rows.map(({ document }) => document));
      const paths = claim(changes, rows, paged, app);
      const problem = misplaced(
        changes.map(({ document }) => document),
        rows,
        paged,
        paths,
      );
      if (problem) throw new Error(problem);
      const mine = changes.filter(({ document }) => paths.has(document['@id']));
      const conflicts = mine
        .filter(({ document, openedAt }) => current.has(document['@id']) && current.get(document['@id']).dateModified !== openedAt)
        .map(({ document }) => document['@id']);
      if (conflicts.length) return { claimed: paths, conflicts, writes: [], saved: [], names: [] };

      const writes = [];
      const saved = [];
      for (const path of new Set(paths.values())) {
        const list = mine.filter(({ document }) => paths.get(document['@id']) === path);
        if (list.some(({ document }) => !SAFE_ID.test(document['@id']))) throw new Error(`An id of ${path} can't be a file name`);
        const entry = entries.get(path);
        const version = entry?.waiting ?? entry?.live;
        if (version && !version.documents) throw new Error(`${path} can't be read, so it was not saved`);
        const next = byId(version?.documents ?? []);
        for (const { document } of list) next.set(document['@id'], unstamped(document));
        for (const id of idsIn([...next.values()])) {
          const image = current.get(id) ?? paged.get(id);
          if (!next.has(id) && MEDIA_TYPES.includes(image?.['@type'])) next.set(id, unstamped(image));
        }
        if (!onPages && refersOut([...next.values()], (id) => next.has(id) || current.has(id) || paths.has(id))) return null;
        const text = textOf(path, next);
        if (app && byteLength(text) > APP_FILE_BYTES) throw new Error(`${path} would be over ${APP_FILE_BYTES} bytes`);
        const kept = byId(readDocuments(path, text) ?? []);
        const lost = list.find(({ document }) => {
          const held = kept.get(document['@id']);
          return (
            !held ||
            Object.entries(document).some(
              ([field, value]) => value !== undefined && !DERIVED.includes(field) && !isDeepStrictEqual(held[field], value),
            )
          );
        });
        if (lost) throw new Error(`${path} can't keep all of ${lost.document['@id']}`);
        const before = textAt(path, version?.documents ?? (path === SITE ? [siteRow()] : undefined));
        let modified = version?.oid ?? (await oidOf(''));
        if (text !== before) {
          const reverted = text === textAt(path, entry?.live?.documents);
          writes.push({ path: draftOf(path), text: reverted ? null : text });
          modified = reverted ? entry.live.oid : await oidOf(text);
        }
        saved.push(...list.map(({ document }) => ({ ...document, dateModified: modified })));
      }
      const names = writes.map(({ path }) => path.slice(path.lastIndexOf('/') + 1, -'.json'.length));
      return { claimed: paths, conflicts, writes, saved, names };
    },

    async publish(entry) {
      const version = entry.waiting ?? entry.live;
      if (!version) return { writes: [], documents: [] };
      if (!version.documents) throw new Error(`${entry.path} can't be read, so it was not published`);
      const placed = withBlocks(formatOf(entry.path).id, version.documents);
      const documents = version.documents.map((document) => (placed.has(document['@id']) ? publishedNow(document) : document));
      const text = textOf(entry.path, byId(documents));
      const writes = [];
      if (text !== textAt(entry.path, entry.live?.documents)) writes.push({ path: entry.path, text });
      if (entry.waiting) writes.push({ path: draftOf(entry.path), text: null });
      return { writes, documents };
    },

    async unpublish(entry) {
      const { documents } = entry.waiting ?? entry.live;
      if (!documents) throw new Error(`${entry.path} can't be read, so it was not unpublished`);
      const { id } = formatOf(entry.path);
      const placed = new Set([entry.live, entry.waiting].flatMap((version) => [...withBlocks(id, version?.documents ?? [])]));
      const drafts = documents
        .map((document) => (placed.has(document['@id']) ? { ...document, creativeWorkStatus: 'Draft' } : document))
        .sort((a, b) => Number(b['@id'] === id) - Number(a['@id'] === id));
      const text = textOf(entry.path, byId(drafts));
      const dateModified = await oidOf(text);
      return {
        writes: [
          { path: draftOf(entry.path), text },
          { path: entry.path, text: null },
        ],
        documents: drafts.map((document) => ({ ...document, dateModified })),
      };
    },

    archive: (entry, id) => changeVersions(entry, id, (document) => [{ ...document, creativeWorkStatus: 'Archived' }]),

    restore: (entry, id) =>
      changeVersions(entry, id, (document) => [{ ...document, creativeWorkStatus: entry.live ? 'Published' : 'Draft' }]),

    delete: (entry, id) =>
      changeVersions(entry, id, (document) => {
        if (document.creativeWorkStatus !== 'Archived') throw new Error(`${id} is not archived`);
        return [];
      }),

    async history(entry, id) {
      const paths = entry.live ? [entry.path] : [draftOf(entry.path), entry.path];
      const versions = await Promise.all(
        paths.map(async (path) =>
          Promise.all(
            (await files.history(path)).map(async ({ id: version, savedAt, savedBy }) => {
              const text = await files.versionText(path, version);
              const data = text ? readDocuments(entry.path, text)?.find((each) => each['@id'] === id) : undefined;
              return { id: version, savedAt, savedBy, data };
            }),
          ),
        ),
      );
      return versions
        .flat()
        .filter(({ data }) => data)
        .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
    },
  };
}
