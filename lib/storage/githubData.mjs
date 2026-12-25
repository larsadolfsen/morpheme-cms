import { blobId } from '../git.mjs';
import { colorsOfScheme, SCHEME_ID, schemeFields } from './colorFiles.mjs';
import { footerFileText } from './footerFile.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { draftOf, FOOTER, HEADERS, isDataFilePath, liveOf, MENUS, SITE } from './pagePaths.mjs';
import { blockIdsOf, idsIn } from './storage.mjs';

const FOLDERS = { WPHeader: HEADERS, SiteNavigationElement: MENUS };
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

const oidOf = (text) => blobId(new TextEncoder().encode(text));
const jsonText = (value) => `${JSON.stringify(value, null, 2)}\n`;
const published = (document) => ({ ...document, creativeWorkStatus: 'Published' });
const unstamped = ({ dateModified: _, ...document }) => document;
const byId = (documents) => new Map(documents.map((document) => [document['@id'], document]));
const siteRow = (header) => published({ '@type': 'WebSite', '@id': 'site', ...(header ? { header } : {}) });

const footerDocuments = (text) => {
  const ids = idMaker(new Set());
  const media = new Map();
  const made = documentsFromMarkdown(`---\n\n---\n${text}`, {
    kind: 'page',
    slug: 'footer.json',
    newId: (key) => (key === 'page:footer.json' ? 'footer' : ids(key)),
    media,
  });
  if (made.problems.length || made.lost.length) throw new Error([...made.problems, ...made.lost].join('\n'));
  const [page, ...blocks] = made.documents;
  return [published({ '@type': 'WPFooter', '@id': 'footer', text: page.text ?? '' }), ...blocks, ...media.values()];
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
    write: ([scheme]) => jsonText(colorsOfScheme(scheme)),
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

const SITE_FIELDS = ['@type', '@id', 'header', 'activeColorScheme', 'creativeWorkStatus', 'dateModified'];

/**
 * The documents a site on GitHub keeps in its data files: its headers, menus, footer, colors and the header it uses by default.
 * A file's waiting version is under `src/drafts`, and `publish` makes it the file. An archived document stays in its file with
 * that status. A document's `dateModified` is its file's git id.
 *
 * @param {import('./githubProvider.mjs').PageFiles} files
 * @param {string} colors the path of the site's colors file
 */
export function githubData(files, colors) {
  const formats = formatsOf(colors);
  const formatOf = (path) => formats[path] ?? graph(path);

  const readDocuments = (path, text) => {
    try {
      const documents = formatOf(path).read(text);
      const own = documents.some((each) => each['@id'] === formatOf(path).id);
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

  const load = async () => {
    const paths = (await files.list()).filter((path) => isDataFilePath(path, colors));
    const texts = await files.read(paths);
    const entries = new Map();
    for (const path of paths) {
      const text = texts.get(path);
      if (typeof text !== 'string') continue;
      const live = liveOf(path);
      const entry = entries.get(live) ?? { path: live };
      entry[path === live ? 'live' : 'waiting'] = { oid: await oidOf(text), documents: readDocuments(live, text) };
      entries.set(live, entry);
    }
    return entries;
  };

  const rowsOf = async (reader, entries) => {
    const own = reader.kind !== 'visitor';
    const rows = [...entries.values()].flatMap((entry) => {
      const version = own && entry.waiting?.documents ? entry.waiting : entry.live;
      return (version?.documents ?? [])
        .filter((document) => own || document.creativeWorkStatus !== 'Archived')
        .map((document) => ({ entry, document: { ...document, dateModified: version.oid } }));
    });
    let site = rows.find(({ document }) => document['@id'] === 'site');
    if (!site) rows.push((site = { entry: { path: SITE }, document: { ...siteRow(), dateModified: await oidOf('') } }));
    if (rows.some(({ entry }) => entry.path === colors)) site.document.activeColorScheme = { '@id': SCHEME_ID };
    return rows;
  };

  const find = async (id) => {
    const entries = await load();
    const row = (await rowsOf({ kind: 'account' }, entries)).find(({ document }) => document['@id'] === id);
    return row && (entries.get(row.entry.path) ?? row.entry);
  };

  const ownPath = (document) => {
    if (document['@type'] === 'WPFooter') return FOOTER;
    if (document['@type'] === 'ColorScheme') return colors;
    if (document['@type'] === 'WebSite') return SITE;
    const folder = FOLDERS[document['@type']];
    return folder && `${folder}${document['@id']}.json`;
  };

  const claim = (changes, rows, onPages) => {
    const held = new Map(rows.map(({ entry, document }) => [document['@id'], entry.path]));
    const changed = byId(changes.map(({ document }) => document));
    const paths = new Map();
    for (const [id, document] of changed) {
      const path = ownPath(document) ?? (document['@type'] === 'ImageObject' && onPages.has(id) ? undefined : held.get(id));
      if (path) paths.set(id, path);
    }
    for (const [id, path] of paths) {
      const document = changed.get(id);
      const images = [...idsIn(document)].filter((each) => changed.get(each)?.['@type'] === 'ImageObject' && !onPages.has(each));
      for (const placed of [...blockIdsOf(document), ...images]) {
        if (changed.has(placed) && !paths.has(placed) && !ownPath(changed.get(placed))) paths.set(placed, path);
      }
    }
    return paths;
  };

  const withBlocks = (id, documents) => {
    const rows = byId(documents);
    const ids = new Set([id]);
    for (const each of ids) for (const block of blockIdsOf(rows.get(each) ?? {})) ids.add(block);
    return ids;
  };

  const changeVersions = (entry, id, change) => {
    if (formats[entry.path]) throw new Error(`The GitHub provider does not archive or delete what ${entry.path} holds`);
    const writes = ['live', 'waiting'].flatMap((version) => {
      const documents = entry[version]?.documents;
      if (!documents) return [];
      const ids = withBlocks(id, documents);
      const rows = byId(documents.flatMap((each) => (ids.has(each['@id']) ? change(each) : [each])));
      const path = version === 'live' ? entry.path : draftOf(entry.path);
      return [{ path, text: rows.has(formatOf(entry.path).id) ? textOf(entry.path, rows) : null }];
    });
    return writes;
  };

  return {
    async documents(reader) {
      return (await rowsOf(reader, await load())).map(({ document }) => document);
    },

    find,

    /**
     * What a save writes of these changes, without writing it: the waiting version of each file it changes, the documents as
     * they are then, and the ids it took. A conflict writes nothing.
     *
     * @param {{ document: Record<string, any>, openedAt?: string | null, publishAt?: string }[]} changes
     * @param {Map<string, Record<string, any>>} onPages the documents the page files hold, by `@id`
     */
    async save(changes, onPages) {
      const entries = await load();
      const rows = await rowsOf({ kind: 'account' }, entries);
      const paths = claim(changes, rows, onPages);
      const current = byId(rows.map(({ document }) => document));
      const mine = changes.filter(({ document }) => paths.has(document['@id']));
      const conflicts = mine
        .filter(({ document, openedAt }) => current.has(document['@id']) && current.get(document['@id']).dateModified !== openedAt)
        .map(({ document }) => document['@id']);
      if (conflicts.length) return { claimed: paths, conflicts, writes: [], saved: [] };

      const writes = [];
      const saved = [];
      for (const path of new Set(paths.values())) {
        const list = mine.filter(({ document }) => paths.get(document['@id']) === path);
        if (list.some((each) => each.publishAt)) throw new Error(`The GitHub provider does not schedule what ${path} holds`);
        if (list.some(({ document }) => !SAFE_ID.test(document['@id']))) throw new Error(`An id of ${path} can't be a file name`);
        if (path === SITE && list.some(({ document }) => Object.keys(document).some((field) => !SITE_FIELDS.includes(field))))
          throw new Error(`${path} keeps only the site's default header`);
        const entry = entries.get(path);
        const version = entry?.waiting ?? entry?.live;
        if (version && !version.documents) throw new Error(`${path} can't be read, so it was not saved`);
        const next = byId(version?.documents ?? []);
        for (const { document } of list) next.set(document['@id'], unstamped(document));
        for (const id of idsIn([...next.values()])) {
          const image = current.get(id) ?? onPages.get(id);
          if (!next.has(id) && image?.['@type'] === 'ImageObject') next.set(id, unstamped(image));
        }
        const text = textOf(path, next);
        const kept = byId(readDocuments(path, text) ?? []);
        const lost = list.find(({ document }) => !kept.has(document['@id']));
        if (lost) throw new Error(`${path} can't keep the id ${lost.document['@id']}`);
        const before = version ? textOf(path, byId(version.documents)) : path === SITE ? textOf(path, byId([siteRow()])) : null;
        let modified = version?.oid ?? (await oidOf(''));
        if (text !== before) {
          const reverted = entry?.live?.documents && text === textOf(path, byId(entry.live.documents));
          writes.push({ path: draftOf(path), text: reverted ? null : text });
          modified = reverted ? entry.live.oid : await oidOf(text);
        }
        saved.push(...list.map(({ document }) => ({ ...document, dateModified: modified })));
      }
      return { claimed: paths, writes, saved };
    },

    async publish(entry) {
      const version = entry.waiting ?? entry.live;
      if (!version) return { writes: [], documents: [] };
      if (!version.documents) throw new Error(`${entry.path} can't be read, so it was not published`);
      const placed = withBlocks(formatOf(entry.path).id, version.documents);
      const documents = version.documents.map((document) => (placed.has(document['@id']) ? published(document) : document));
      const text = textOf(entry.path, byId(documents));
      const live = entry.live?.documents && textOf(entry.path, byId(entry.live.documents));
      const writes = [];
      if (text !== live) writes.push({ path: entry.path, text });
      if (entry.waiting) writes.push({ path: draftOf(entry.path), text: null });
      return { writes, documents };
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
      const path = entry.live ? entry.path : draftOf(entry.path);
      return Promise.all(
        (await files.history(path)).map(async ({ id: version, savedAt, savedBy }) => {
          const text = await files.versionText(path, version);
          const data = text ? (readDocuments(entry.path, text)?.find((each) => each['@id'] === id) ?? null) : null;
          return { id: version, savedAt, savedBy, publishAt: null, data };
        }),
      );
    },
  };
}
