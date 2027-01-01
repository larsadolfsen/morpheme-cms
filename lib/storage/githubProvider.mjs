import { isDeepStrictEqual } from 'node:util';
import { slug } from 'github-slugger';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { parseDocument } from 'yaml';
import { byteLength } from '../autosave.mjs';
import { blockIdsOf, isBlockRow } from '../blocks.mjs';
import { splitFrontmatter } from '../frontmatter.mjs';
import { renamedPreview } from '../previewAddress.mjs';
import {
  clean,
  draftPage,
  draftPath,
  isDraftPage,
  migrateScheduled,
  pageOf,
  publish as publishChanges,
  schedule as schedulePage,
  unpublish as unpublishChanges,
  published,
  saveDraft,
  timeOf,
  WAITING,
} from '../versions.mjs';
import { differsOnlyInIds } from './copiedPages.mjs';
import { COOKIE_LIST } from './cookieList.mjs';
import { APP_FILE_BYTES, byId, DATA_TYPES, githubData, isPage, NEW_FILE_NAME } from './githubData.mjs';
import { draftOf, FOOTER, isPageFilePath, livePathOf, promotionPath } from './pagePaths.mjs';
import { BUILD_YAML, fileBlock, pageFileFromDocuments, PatchRefused } from './markdownExport.mjs';
import { buildProblem, documentsFromMarkdown, idMaker, withoutBlankEnds, writtenId } from './markdownImport.mjs';
import { patchMarkdown } from './markdownPatch.mjs';
import { oidOf } from './pageFiles.mjs';
import { kindOf, pageFilesOf, pageIdOf, readPages, slugOf, withKeptIds, writtenIds } from './pageFileIds.mjs';
import { idsIn, MEDIA_TYPES, selected, withIds } from './storage.mjs';

const idsAsked = ({ match, rules } = {}) =>
  match === 'any' && rules?.length && rules.every(({ field, comparison }) => field === '"@id"' && comparison === 'equals')
    ? rules.map(({ value }) => value)
    : undefined;
const isMedia = (document) => MEDIA_TYPES.includes(document['@type']);
/** The pages whose files hold an ID that another page's file holds too. @param {{ path: string, ids: string[], owners: Map<string, string> }[]} pages */
const pathsWithSharedIds = (pages) =>
  new Set(pages.flatMap(({ path, ids, owners }) => ids.flatMap((id) => (owners.get(id) === path ? [] : [path, owners.get(id)]))));
const NEW_PAGE_ADDRESS = /^\/(?:(?!index\/)[a-z0-9][a-z0-9_-]{0,99}\/){1,4}$/;
/** The start of a page file with TOML front matter, which the site's build reads and the CMS doesn't. */
const OTHER_FRONT_MATTER = /^\uFEFF?\s*\+\+\+/;
/** The old addresses in a file of redirects: a map from each to its new one, the map of an imported site, or the host's rules, one to a line. */
const oldAddresses = (/** @type {string} */ path, /** @type {string} */ text) => {
  if (!path.endsWith('.json')) return text.split('\n').map((rule) => rule.trim().split(/\s+/)[0]);
  const map = JSON.parse(text || '{}');
  return Object.keys(map.paths ?? map);
};
/** The name the site's build knows a file by. @param {string} path */
const buildName = (path) =>
  path
    .slice(0, -'.md'.length)
    .split('/')
    .map((part) => slug(part))
    .join('/')
    .replace(/\/index$/, '');

/** The name and the address the site's build gives a page file. @param {{ path: string, text: string }} page */
const builtAs = ({ path, text }) => {
  const front = text.match(/(?:^\uFEFF?|^\s*\n)---([\s\S]*?\n)(?:---|\+\+\+)/)?.[1] ?? '';
  const { path: address, slug: own } = parseDocument(front, BUILD_YAML).toJS() ?? {};
  const name = own ? String(own) : buildName(path).replace(/^src\/content\/(pages|blog)\//, '');
  const page = kindOf(path) === 'page';
  return { kind: kindOf(path), name, address: page ? renamedPreview(String(address || `/${name}/`)) : `/${name}/` };
};

const FROM_THE_FILE = ['creativeWorkStatus', 'dateModified'];
const EMPTY_ALT = { description: '', decorative: false };
const ALT = Object.keys(EMPTY_ALT);
const isEmpty = (value) => value === '' || value === false || value?.length === 0;
const isObject = (value) => value !== null && typeof value === 'object';

const markdown = unified().use(remarkParse).use(remarkGfm);

/** The images of a page file the build looks for beside the file, or can't read the address of. @param {string} text */
const imagesBeside = (text) => {
  const nodes = [markdown.parse(splitFrontmatter(text).body)];
  for (const node of nodes) nodes.push(...(node.children ?? []));
  const labels = new Set(nodes.filter(({ type }) => type === 'imageReference').map(({ identifier }) => identifier));
  return nodes
    .filter(({ type, identifier }) => type === 'image' || (type === 'definition' && labels.has(identifier)))
    .map(({ url }) => url)
    .filter((url) => {
      try {
        const address = decodeURI(url);
        return address !== '' && !address.startsWith('/') && !URL.canParse(address);
      } catch {
        return true;
      }
    });
};

/** Whether `kept` holds all of `sent`: the file gives an entry without an `@id` one of its own. */
const holds = (kept, sent) =>
  isDeepStrictEqual(kept, sent) ||
  (isObject(kept) &&
    isObject(sent) &&
    Array.isArray(kept) === Array.isArray(sent) &&
    (!Array.isArray(sent) || kept.length === sent.length) &&
    Object.entries(sent).every(([key, value]) => value === undefined || holds(kept[key], value)));

/** A page whose image has the alt text it is shown with, which a file keeps beside the image and not in its record.
 * @param {Record<string, any>} page @param {Record<string, any>} [record] */
const withAlt = (page, record) =>
  page.image
    ? {
        ...page,
        image: { ...page.image, ...Object.fromEntries(ALT.map((field) => [field, (page.image[field] ?? record?.[field]) || undefined])) },
      }
    : page;

/** A page whose image has its own alt text only where `record` has another: two files that show one image can each have their own.
 * @param {Record<string, any>} page as its own file has it @param {Record<string, any>} [own] the file's record of the image @param {Record<string, any>} [record] */
const besideRecord = (page, own, record) => {
  if (!page.image || own === record) return page;
  const { image } = withAlt(page, own);
  const differs = ALT.filter((field) => (image[field] ?? '') !== (record?.[field] || ''));
  return { ...page, image: { ...page.image, ...Object.fromEntries(differs.map((field) => [field, image[field] ?? EMPTY_ALT[field]])) } };
};

const unsupported = (what) => new Error(`The GitHub provider does not do ${what}: it does not work on page files either`);

/**
 * @typedef {{ list(): Promise<string[]>, read(paths: string[]): Promise<Map<string, string>>,
 *   commit(message: string, changes: { path: string, text: string | null }[]): Promise<string | void>,
 *   history(path: string): Promise<{ id: string, savedAt: string, savedBy: string }[]>,
 *   versionText(path: string, id: string): Promise<string | null>,
 *   removed(): Promise<Map<string, string>>,
 *   changesOf(paths: string[], from?: string): AsyncGenerator<{ id: string, savedAt: string, parents: string[], text: string | null }>[],
 *   pagesAt(commits: string[]): Promise<Map<string, string>[]>,
 *   textOf(oid: string): Promise<string | null>,
 *   repairCopies(): Promise<{ repaired: string[], unclear: string[][] }> }} PageFiles
 * The repository as the provider sees it: the page and post files and their waiting versions, one commit for a set of changes, a
 * file's history, and the page files that were deleted with the text each had. `list` gives every `.md` path under `src/content/{pages,blog}` and `src/drafts`,
 * and the data files that hold documents (`githubData.mjs`). `changesOf` gives for each file the commits that changed it, newest first, back from
 * a commit or the latest, each with the text it left, or `null` where it removed the file. `pagesAt` gives the page files as each commit left
 * them, `textOf` a file by git's id, and `repairCopies` gives copied pages IDs of their own (`copiedPages.mjs`).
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
    repairCopies: () => files.repairCopies(),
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
 * @param {{ colors?: string, redirects?: string[], reserved?: string[], folders?: string[] }} [options] colors: the path of the site's colors
 *   file. redirects: the paths of the files with its old addresses. reserved and folders: the addresses no new page of an app takes, and the
 *   ones it takes none below
 */
export function githubProvider(files, { colors, redirects = [], reserved = [], folders = [] } = {}) {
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

  const view = (reader, pages) => {
    const shown = pages.flatMap((page) => {
      const own = reader.kind !== 'visitor';
      const text = own ? (page.drafts.waiting ?? page.text) : published(page.text) ? page.text : '';
      if (!text) return [];
      const { documents, broken } = documentsOf(page, text, own ? (page.oids.waiting ?? page.oids.live) : page.oids.live);
      if (broken) return [];
      const [first] = documents;
      if (!own && first.creativeWorkStatus !== 'Published') return [];
      const inFile = byId(documents);
      return documents.map((document) => ({ document, page, image: inFile.get(document.image?.['@id']) }));
    });
    const records = byId(shown.map(({ document }) => document));
    return shown.map(({ document, page, image }) => ({
      document: isPage(document) ? besideRecord(document, image, records.get(image?.['@id'])) : document,
      page,
    }));
  };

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

  /** What the `changes` of a save of `documents` write to page files, without writing it. `waiting`: the files it may not write. */
  const pageSave = async (pages, current, changes, documents, waiting = new Set()) => {
    const sent = byId(changes.map(({ document }) => document));
    const held = (id) => current.find(({ document }) => document['@id'] === id);
    const uses = (page, id) => blockIdsOf(page).includes(id) || idsIn([page, ...blockIdsOf(page).map((block) => sent.get(block))]).has(id);
    const pathOf = (document) => held(document['@id'])?.page.path ?? livePathOf(document);
    const byPath = new Map();
    for (const change of changes) {
      const { document } = change;
      const id = document['@id'];
      const holder = isPage(document) ? document : changes.find((each) => isPage(each.document) && uses(each.document, id))?.document;
      const own = held(id)?.page.path;
      const path = holder && (isMedia(document) || !own) ? pathOf(holder) : own;
      if (!path) throw new PatchRefused(`${id} is not on a page this save has, so there is no page file to keep it in`);
      if (waiting.has(path))
        throw new PatchRefused(
          `The page file of ${id} shares an ID with another page's file until a person names the original in the editor`,
        );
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
    const known = byId([...current.map(({ document }) => document), ...documents]);
    let stored;
    for (const [path, list] of byPath) {
      const id = list.find(({ document }) => isPage(document))?.document['@id'];
      const page = pages.find((each) => each.path === path) ?? { path, id, owners, text: '', drafts: {}, oids: {} };
      const base = page.drafts.waiting ?? page.text;
      const before = byId(base ? documentsOf(page, base).documents : []);
      const rows = new Map(before);
      const newId = idMaker(idsIn([...before.values(), ...list.map(({ document }) => document)]));
      for (const { document } of list) {
        const isBlock = !isPage(document) && !isMedia(document);
        rows.set(document['@id'], isBlock ? withKeptIds(document, [...before.values()], newId) : document);
      }
      for (const used of idsIn([...rows.values()])) {
        if (rows.has(used)) continue;
        const image = known.get(used) ?? (stored ??= byId(await data.documents({ kind: 'account' }))).get(used);
        if (image && isMedia(image)) rows.set(used, image);
      }
      if (id) {
        const sent = rows.get(id);
        const image = sent.image?.['@id'];
        const was = before.get(id);
        const isKept = image && was?.image?.['@id'] === image && !list.some(({ document }) => document['@id'] === image);
        rows.set(id, withAlt(sent, isKept ? withAlt(was, before.get(image)).image : (known.get(image) ?? rows.get(image))));
      }
      const document = [...rows.values()].find(isPage);
      const isHeld = (each) => isBlockRow(held(each)?.document) || (owners.has(each) && !pages.some((other) => other.id === each));
      const elsewhere = blockIdsOf(document).find((each) => !rows.has(each) && isHeld(each));
      if (elsewhere) throw new PatchRefused(`${document['@id']} places the block ${elsewhere}, which another page or version has`);
      const wasPlaced = blockIdsOf([...before.values()].find(isPage) ?? {});
      const unplaced = blockIdsOf(document).filter((each) => !rows.has(each) && !wasPlaced.includes(each));
      const gone = unplaced.length ? [...(await files.removed()).values()].flatMap(writtenIds) : [];
      const archived = unplaced.find((each) => gone.includes(each));
      if (archived) throw new PatchRefused(`${document['@id']} places the block ${archived}, which an archived page has`);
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
        const [draft] = saveDraft(page, page.drafts.waiting === undefined ? clean(text) : text);
        result = draft.text;
        if (result !== page.drafts.waiting) writes.push(draft);
      }
      const problem = buildProblem(result, kindOf(path));
      if (problem) throw new PatchRefused(`${document['@id']} ${problem}`);
      const beside = imagesBeside(page.text);
      const missing = imagesBeside(result).find((url) => !beside.includes(url));
      if (missing !== undefined) throw new PatchRefused(`${document['@id']} shows the image ${missing}, which has no address on the site`);
      for (const [id, kept] of await keptOf(page, result, list, before, rows, current, known)) saved.set(id, kept);
    }
    return {
      conflicts,
      writes: [...new Map(writes.map((write) => [write.path, write])).values()],
      saved,
      names: [...byPath.keys()].map(slugOf),
    };
  };

  /** The saved documents as the page file `text` holds them. Throws when it doesn't hold all of one. */
  const keptOf = async (page, text, list, before, rows, current, known) => {
    const { documents, fields } = documentsOf(page, text, await oidOf(text));
    const kept = byId(documents);
    const imageAt = new Map(documents.filter(isMedia).map((image) => [image.contentUrl, image['@id']]));
    const added = [...rows.values()].filter((row) => isMedia(row) && !before.has(row['@id']) && imageAt.has(row.contentUrl));
    const ids = new Map(added.map((image) => [image['@id'], imageAt.get(image.contentUrl)]));
    return list.map(({ document }) => {
      const sent = withIds(isPage(document) ? rows.get(document['@id']) : document, ids);
      if (isPage(sent) && sent.text !== undefined) sent.text = withoutBlankEnds(sent.text) || undefined;
      const found = kept.get(sent['@id']);
      const ownImage = kept.get(found?.image?.['@id']);
      const written = found && isPage(sent) ? withAlt(found, ownImage) : found;
      const extra = found && Object.keys(found).find((field) => !(field in sent) && !FROM_THE_FILE.includes(field));
      if (extra) throw new PatchRefused(`The page file of ${document['@id']} keeps its ${extra}`);
      const mayBeEmpty = isPage(sent) ? fields : isMedia(sent) ? ALT : [];
      const keeps = (value) =>
        value &&
        Object.entries(sent).every(
          ([field, each]) =>
            FROM_THE_FILE.includes(field) ||
            holds(value[field], each) ||
            (mayBeEmpty.includes(field) && value[field] === undefined && isEmpty(each)),
        );
      const isCopy = (each) => each.page.path !== page.path && each.document['@id'] === sent['@id'];
      const copies = isMedia(sent) && !keeps(before.get(sent['@id'])) ? current.filter(isCopy) : [];
      const isWritten = found && isBlockRow(document) && holds(fileBlock(found, kept), fileBlock(document, rows));
      if (!isWritten && ![written, ...copies.map((each) => each.document)].every(keeps))
        throw new PatchRefused(`A page file can't keep all of ${document['@id']}`);
      return [document['@id'], found && isPage(found) ? besideRecord(found, ownImage, known.get(ownImage?.['@id']) ?? ownImage) : found];
    });
  };

  return {
    async get(reader, { id, url }) {
      if (id === COOKIE_LIST) return data.cookieList();
      const found = await everything(reader, { ids: id ? [id] : undefined });
      return found.find((document) => (id ? document['@id'] === id : document.url === url)) ?? null;
    },

    async list(reader, { type, filter, sort, limit, query } = {}) {
      const naming = query?.toLowerCase().startsWith('"header":') ? /^["']?header["']?\s*:/m : undefined;
      const found = await everything(reader, { type, ids: idsAsked(filter), naming });
      if (type === 'ItemList') found.push(await data.cookieList());
      return selected(
        found.filter((document) => !type || document['@type'] === type),
        { filter, sort, limit, query },
      );
    },

    async versions(needles) {
      const paged = (await pagesOf()).flatMap((page) => {
        const { [WAITING]: waiting, ...named } = page.drafts;
        const read = (text) => (text ? documentsOf(page, text, '').documents : []);
        const as = (state, documents) => documents.map((document) => ({ state, document }));
        const file = read(page.text);
        const saved = waiting === undefined ? file : read(waiting);
        return [
          ...as('draft', saved),
          ...as(published(page.text) ? 'live' : isDraftPage(page.text) ? 'draft' : 'change', file),
          ...(waiting && timeOf(waiting) ? as('change', saved) : []),
          ...Object.values(named).flatMap((text) => as('change', read(text))),
        ];
      });
      return [...paged, ...(await data.versions())].filter(({ document }) => {
        const json = JSON.stringify(document);
        return needles.some((needle) => json.includes(needle));
      });
    },

    async unkept(documents) {
      const pages = await pagesOf();
      const current = view({ kind: 'account' }, pages);
      const held = byId(current.map(({ document }) => document));
      const { problem, rest, ids } = await data.unkept(documents, held);
      if (problem) return problem;
      const known = new Set([...held.keys(), ...ids]);
      const fresh = documents.filter((document) => !known.has(document['@id']));
      const names = new Set([...known].map((id) => id.toLowerCase()));
      for (const { '@id': id } of fresh) {
        if (!NEW_FILE_NAME.test(id)) return `${id} can't be the id of a new document`;
        if (names.has(id.toLowerCase())) return `Another document has the id ${id}, but for its case`;
        names.add(id.toLowerCase());
      }
      const removed = fresh.length ? [...(await files.removed())].map(([path, text]) => ({ path, text, drafts: {} })) : [];
      const gone = new Set(removed.flatMap(({ path, text }) => [pageIdOf(path), ...writtenIds(text)]).map((id) => id.toLowerCase()));
      for (const { text, drafts } of pages)
        for (const id of [text, ...Object.values(drafts)].flatMap(writtenIds)) gone.delete(id.toLowerCase());
      const archived = fresh.find(({ '@id': id }) => gone.has(id.toLowerCase()));
      if (archived) return `${archived['@id']} is the id of an archived document`;
      if (!rest.length) return undefined;
      const added = fresh.filter(isPage);
      const other = added.length && pages.find(({ text }) => OTHER_FRONT_MATTER.test(text));
      if (other) throw new Error(`The front matter of ${other.path} can't be read`);
      const paths = added.length ? await files.list() : [];
      const old = added.length ? [...(await files.read(redirects))].flatMap(([path, text]) => oldAddresses(path, text ?? '')) : [];
      const lives = pages.flatMap(({ path, text }) => (text ? [path] : []));
      const built = added.length
        ? [...pages, ...removed].flatMap(({ path, text, drafts }) =>
            [text, ...Object.values(drafts)].map((each) => builtAs({ path, text: each })),
          )
        : [];
      for (const document of added) {
        const id = document['@id'];
        if (pages.some((page) => page.id === id)) throw new Error(`The page file of ${id} can't be read`);
        if (reserved.includes(document.url) || folders.some((folder) => document.url.startsWith(folder)))
          return `The site keeps the address of ${id} for itself`;
        if (old.includes(document.url)) return `The address of ${id} is an old one that redirects`;
        if (!NEW_PAGE_ADDRESS.test(document.url)) return `The address of ${id} can't be the name of a new page file`;
        const path = livePathOf(document);
        const own = builtAs({ path, text: '' });
        const taken =
          built.some(({ kind, name, address }) => address === document.url || (kind === own.kind && name === own.name)) ||
          paths.some((each) => [path, draftPath(path)].map(buildName).includes(buildName(each))) ||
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
          pathsWithSharedIds(pages),
        );
      } catch (error) {
        if (error instanceof PatchRefused) return error.message;
        throw error;
      }
      return undefined;
    },

    async urls() {
      return view({ kind: 'account' }, await pagesOf()).flatMap(({ document }) => (isPage(document) ? [document.url] : []));
    },

    async save(reader, changes, { changeSet, media = [] } = {}) {
      if (changeSet) throw unsupported('change sets');
      const app = reader.kind === 'app';
      let pages = [];
      let current = [];
      let kept = await data.save(changes, undefined, app);
      const needsPages = ({ document }) => document['@type'] === 'ImageObject' || !kept.claimed.has(document['@id']);
      if (!kept || changes.some(needsPages)) {
        pages = await pagesOf();
        current = view(reader, pages);
        kept = await data.save(changes, byId(current.map(({ document }) => document)), app);
      }
      const rest = changes.filter(({ document }) => !kept.claimed.has(document['@id']));
      const paged = await pageSave(pages, current, rest, [...changes.map(({ document }) => document), ...media]);
      if (app && paged.writes.some(({ text }) => text && byteLength(text) > APP_FILE_BYTES))
        throw new Error(`A page file of an app's save would be over ${APP_FILE_BYTES} bytes`);
      const conflicts = [...kept.conflicts, ...paged.conflicts];
      if (conflicts.length) return { conflicts };
      const names = [...new Set([...kept.names, ...paged.names])];
      await commit(`Save ${names.join(', ')}`, [...kept.writes, ...paged.writes]);
      const saved = new Map([...byId(kept.saved), ...paged.saved]);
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
      await files.repairCopies();
      const paths = changes.map(({ path }) => path);
      const texts = await files.read([...paths, ...paths.filter(isData).map(draftOf)]);
      const conflicts = [];
      const writes = [];
      for (const { path, text, oid } of changes) {
        const now = typeof texts.get(path) === 'string' ? await oidOf(texts.get(path)) : null;
        const isRepaired = now && oid && now !== oid && isPageFilePath(path) && differsOnlyInIds(await files.textOf(oid), texts.get(path));
        if (now !== oid && !isRepaired) conflicts.push({ path, code: oid ? 'changed' : 'exists' });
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
      const held = await data.find(id);
      const live = held?.live?.documents?.find((document) => document['@id'] === id);
      if (live && live.creativeWorkStatus !== 'Archived' && held.path === promotionPath(id)) {
        const { writes, documents } = await data.unpublish(held);
        await commit(`Unpublish ${id}`, writes);
        return documents;
      }
      const page = find(reader, await pagesOf(), id)?.page;
      if (page?.id !== id || !published(page.text)) throw new Error(`${id} is not a published page or promotion`);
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

    async schedule(reader, id, { publishTime, unpublishTime, redirect }, documents = []) {
      if (unpublishTime || redirect) throw unsupported('a time to unpublish');
      if (documents.length) throw unsupported('a save together with a time');
      const page = find(reader, await pagesOf(), id)?.page;
      if (page?.id !== id) throw new Error('This is kept in a file on GitHub, so it can’t have a time.');
      if (publishTime !== undefined) {
        const changes = [...migrateScheduled(page).slice(0, 1), ...schedulePage(page, publishTime)];
        await commit(`Schedule ${slugOf(page.path)}`, changes);
      }
      return { id, publishTime: publishTime ?? null, unpublishTime: null, redirect: null };
    },

    async redirectsFor() {
      return null;
    },

    /** The page files that hold a time to publish. */
    async scheduled() {
      return (await pagesOf()).flatMap(({ id, text, drafts }) => {
        const publishTime = timeOf(drafts.waiting ?? text);
        return publishTime ? [{ id, publishTime }] : [];
      });
    },

    async publications() {
      throw unsupported('a publish history (git keeps the commits)');
    },

    async usage() {
      throw unsupported('a space report (git has no limit the backend shows)');
    },
  };
}
