import { randomUUID } from 'node:crypto';
import { stringify } from 'yaml';
import { splitFrontmatter } from '../frontmatter.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { BUILD_YAML, fileBlocksOf } from './markdownExport.mjs';
import { documentsFromMarkdown, ID_LINE, idMaker, isObject, isReference, withEntryIds, writtenId } from './markdownImport.mjs';
import { blockDiv, blockSection, ownLines, PAGE_BLOCK, SECTION_LINE, sectionBlock, storedBlock } from './pageFileBlocks.mjs';
import { isPageFilePath } from './pagePaths.mjs';
import { idsIn } from './storage.mjs';

export const kindOf = (path) => (/(^|\/)src\/(content|drafts)\/blog\//.test(path) ? 'post' : 'page');
export const slugOf = (path) =>
  path.slice(path.indexOf(kindOf(path) === 'post' ? '/blog/' : '/pages/') + (kindOf(path) === 'post' ? 6 : 7), -'.md'.length);

/** The IDs a page file holds: its own and its blocks'. @param {string} text @returns {string[]} */
export const writtenIds = (text) =>
  [writtenId(text), ...[...text.matchAll(SECTION_LINE)].map((match) => match[1])].filter((id) => id !== undefined);

/** The pages that hold each ID. A page with a file of its own comes before one that is only a waiting version, and one with an `id`
 * line before a copy without it, so only the first ones are kept. */
function holdersOf(pages) {
  const holders = new Map();
  const rank = ({ waits, named }) => (waits ? 2 : 0) + (named ? 0 : 1);
  for (const page of [...pages].sort((a, b) => rank(a) - rank(b)))
    for (const id of new Set(page.ids)) {
      const held = holders.get(id) ?? [];
      if (!held.length || rank(held[0]) === rank(page)) holders.set(id, [...held, page]);
    }
  return holders;
}

/**
 * Which page each written ID belongs to: the original, never a copy. No page has an ID when nothing says which file is the copy.
 *
 * @param {{ path: string, ids: string[], waits?: boolean, named?: boolean }[]} pages waits: the page is only a waiting version; named: a
 * file of it has an `id` line
 * @returns {Map<string, string | null>} the page's path by ID, or null when two pages could be the original
 */
export const idOwners = (pages) => new Map([...holdersOf(pages)].map(([id, held]) => [id, held.length === 1 ? held[0].path : null]));

/** What to change in page files that hold the same ID, as sentences. @param {{ path: string, text: string }[]} files */
export function sharedIdProblems(files) {
  const pages = files.map(({ path, text }) => ({
    path,
    page: writtenId(text),
    ids: writtenIds(text),
    named: writtenId(text) !== undefined,
  }));
  const newId = idMaker(new Set(pages.flatMap(({ ids }) => ids)));
  const fresh = () => newId(randomUUID());
  const shared = [...holdersOf(pages)].filter(([, held]) => held.length > 1);
  const copies = shared.filter(([id, held]) => held.every(({ page }) => page === id));
  const isCopied = (held) => copies.some(([, pair]) => held.every((page) => pair.includes(page)));
  return [
    ...copies.map(
      ([id, held]) =>
        `${held.map(({ path }) => path).join(' and ')} have the same ID, ${id}. Delete the "id" line in the copy, and it gets an ID of its own on its first save.`,
    ),
    ...shared
      .filter(([, held]) => !isCopied(held))
      .map(
        ([id, held]) =>
          `${held.map(({ path }) => path).join(' and ')} hold the same ID, ${id}. Change it in the copy, for example to ${fresh()}.`,
      ),
    ...pages.flatMap(({ path, ids }) =>
      [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))].map(
        (id) => `${path} holds the ID ${id} twice. Change it in the copy, for example to ${fresh()}.`,
      ),
    ),
  ];
}

/** The `@id` of a page or post: the one its files hold when it's this page's, else one made from the file's name.
 * @param {string} path @param {(string | undefined)[]} [written] @param {Map<string, string | null>} [owners] */
export const pageIdOf = (path, written = [], owners = new Map()) =>
  written.find((id) => id && owners.get(id) === path) ?? idMaker(new Set(), owners)(`${kindOf(path)}:${slugOf(path)}`);

/**
 * The pages and posts of a repository, each with its file's text and its waiting versions' by name.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read'>} files
 * @returns {Promise<{ pages: { path: string, text: string, drafts: Record<string, string>, id: string }[], owners: Map<string, string | null> }>}
 */
export async function readPages(files) {
  const paths = (await files.list()).filter(isPageFilePath);
  const texts = await files.read(paths);
  const lives = paths.filter((path) => !path.startsWith(`${DRAFTS}/`));
  const pages = new Map(lives.map((path) => [path, { path, text: texts.get(path) ?? '', drafts: {} }]));
  for (const path of paths) {
    const found = pageOf(path, lives);
    if (!found) continue;
    if (!pages.has(found.path)) pages.set(found.path, { path: found.path, text: '', drafts: {} });
    pages.get(found.path).drafts[found.id] = texts.get(path) ?? '';
  }
  const list = [...pages.values()];
  const versions = ({ text, drafts }) => [text, ...Object.values(drafts)];
  const owners = idOwners(
    list.map((page) => ({
      path: page.path,
      ids: versions(page).flatMap(writtenIds),
      waits: !page.text,
      named: versions(page).some((text) => writtenId(text) !== undefined),
    })),
  );
  return { pages: list.map((page) => ({ ...page, id: pageIdOf(page.path, versions(page).map(writtenId), owners) })), owners };
}

/** A page file with `id` as its page's ID. @param {string} text @param {string} id */
export function withPageId(text, id) {
  const line = `id: ${stringify(id, BUILD_YAML).trim()}`;
  const { yaml, body } = splitFrontmatter(text);
  if (body === text) return `---\n${line}\n---\n\n${text}`;
  if (ID_LINE.test(yaml)) return text.replace(ID_LINE, () => line);
  return text.replace(/^---(\r?\n)/, (open, end) => `${open}${line}${end}`);
}

/** What a block or entry says, whatever its ID and place. */
const contentOf = (value) =>
  JSON.stringify(value, (key, each) => {
    if (key === 'position') return undefined;
    if (!isObject(each) || isReference(each)) return each;
    const { '@id': _id, ...rest } = each;
    return Object.fromEntries(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1)));
  });

const typeOf = (value) => value.blockType ?? value.componentType ?? value['@type'];

/** Objects with the ID each had in `before`: the one that says the same, else one with an entry in common, else the next of its type. */
function keepIds(now, before) {
  let free = before.filter((was) => isObject(was) && was['@id']);
  const found = new Map();
  const match = (test) => {
    for (const each of now) {
      if (!isObject(each) || found.has(each)) continue;
      const was = free.find((one) => test(each, one));
      if (!was) continue;
      found.set(each, was);
      free = free.filter((one) => one['@id'] !== was['@id']);
    }
  };
  const once = (read) => {
    const held = new Map();
    return (value) => held.get(value) ?? held.set(value, read(value)).get(value);
  };
  const content = once(contentOf);
  const entries = once((value) => [...idsIn(value)].filter((id) => id !== value['@id']));
  match((each, was) => each['@id'] === was['@id']);
  match((each, was) => !each['@id'] && content(each) === content(was));
  match((each, was) => !each['@id'] && entries(each).some((id) => entries(was).includes(id)));
  const sameType = (each, was) => !each['@id'] && typeOf(each) === typeOf(was);
  if (now.some((each) => each?.['@id'])) match((each, was) => sameType(each, was) && now.indexOf(each) === before.indexOf(was));
  else match(sameType);
  return now.map((each) => {
    if (!isObject(each)) return each;
    const was = found.get(each);
    const id = each['@id'] ?? was?.['@id'];
    return { ...entriesKept(each, was), ...(id ? { '@id': id } : {}) };
  });
}

const entriesKept = (value, was) =>
  Object.fromEntries(
    Object.entries(value).map(([key, each]) => {
      const before = isObject(was) ? was[key] : undefined;
      if (Array.isArray(each)) return [key, keepIds(each, Array.isArray(before) ? before : [])];
      return [key, isObject(each) ? entriesKept(each, before) : each];
    }),
  );

/** `value` with an ID on each object in an array, and no ID twice. */
const withOwnIds = (value, seen, make) =>
  withEntryIds(value, (written) => {
    const id = written && !seen.has(written) ? written : make(randomUUID());
    seen.add(id);
    return id;
  });

/** The document `block` with an ID on each entry: the one it was sent with, the one the same entry has in `before`, or a new one.
 * @param {Record<string, any>} block @param {Record<string, any>[]} before @param {(key: string) => string} make */
export const withKeptIds = (block, before, make) => withEntryIds(keepIds([block], before)[0], (id) => id ?? make(randomUUID()));

/** `value` where each object in an array has its ID only when it's in `known`, and each ID once: a copy brings the IDs of what it
 * copies. */
const knownIds = (value, known) => withEntryIds(value, (id) => (known.delete(id) ? id : undefined));

/**
 * A page's Markdown from the editor as the page file that holds it: the page's ID in the front matter, and each block as a
 * `:::block{#id}` section, with the ID it had in `before` or a new one. A block that has no stored form yet, or that shares its line
 * with text, stays as it was sent. A block the editor didn't change stays as it was stored, with what the editor has no field for.
 *
 * @param {string} text
 * @param {{ id: string, before?: Record<string, any>[], base?: Record<string, any>[] }} context before: the blocks of the page's
 * versions, as its files hold them; base: those of the version the text replaces, which come first
 * @returns {string}
 */
export function pageFileOf(text, { id, before = [], base = [] }) {
  const blocks = [];
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(PAGE_BLOCK)) {
    let block;
    try {
      block = match[1] ? { ...sectionBlock(match[2]), '@id': match[1] } : storedBlock(match[3], match[4]);
    } catch {
      continue;
    }
    if (!block || !ownLines(text, match.index, match[0].length)) continue;
    parts.push(text.slice(last, match.index));
    blocks.push(block);
    last = match.index + match[0].length;
  }
  const known = idsIn(before);
  const stored = new Map([...before, ...base].map((block) => [block['@id'], block]));
  const kept = keepIds(knownIds(blocks, new Set(known)), before).map((block) => {
    const was = stored.get(block['@id']);
    return was && blockDiv(block) === blockDiv(was) ? was : block;
  });
  const taken = new Set([id, ...known]);
  const sections = withOwnIds(kept, new Set([id]), idMaker(taken)).map(({ '@id': own, ...block }) => blockSection(own, block));
  return withPageId(parts.map((part, index) => part + sections[index]).join('') + text.slice(last), id);
}

const blocksOf = (path, text, owns) => {
  const media = new Map();
  try {
    const { documents } = documentsFromMarkdown(text, { kind: kindOf(path), slug: slugOf(path), newId: idMaker(new Set()), media, owns });
    return fileBlocksOf(documents, media);
  } catch {
    return [];
  }
};

const livesOf = (path) => {
  if (!path.startsWith(`${DRAFTS}/`)) return [path];
  const own = `src/content/${path.slice(DRAFTS.length + 1)}`;
  return [own, `${own.slice(0, own.lastIndexOf('/'))}.md`].filter(isPageFilePath);
};

/**
 * An editor's changes to a repository, with each page's Markdown as the page file that holds it. A page keeps its ID and its blocks'
 * from its versions, or from the file it is renamed from: one the same changes delete. A new page gets new IDs, unless it brings a
 * page ID no other page has, like a deleted file that is put back. A copy gets its own on its first save or when it's first published.
 *
 * @template {{ path: string, text: string | null }} Change
 * @param {Change[]} changes
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read'>} files
 * @returns {Promise<Change[]>}
 */
export async function pageFilesOf(changes, files) {
  const sent = changes.filter(({ path }) => isPageFilePath(path));
  if (!sent.some(({ text }) => text !== null)) return changes;
  const lives = [...new Set(sent.flatMap(({ path }) => livesOf(path)))];
  const paths = [...new Set([...sent.map(({ path }) => path), ...lives.flatMap((path) => [path, draftPath(path)])])];
  const texts = await files.read(paths);
  const isThere = (path) => typeof texts.get(path) === 'string' || sent.some((each) => each.path === path && each.text !== null);
  const there = lives.filter(isThere);
  const pageAt = (path) => pageOf(path, there)?.path ?? path;
  const versionsOf = (page) => {
    const own = [page, draftPath(page), ...sent.map(({ path }) => path).filter((path) => pageAt(path) === page)];
    return [...new Set(own)].flatMap((path) => (typeof texts.get(path) === 'string' ? [texts.get(path)] : []));
  };
  let everyPage;
  const every = () => (everyPage ??= readPages(files));

  const pages = [...new Set(sent.filter(({ text }) => text !== null).map(({ path }) => pageAt(path)))];
  const added = pages.filter((page) => !versionsOf(page).length);
  const gone = sent.filter(({ path, text }) => text === null && pageAt(path) === path && !pages.includes(path)).map(({ path }) => path);
  const broughtTo = (page) => sent.flatMap(({ path, text }) => (text && pageAt(path) === page && writtenId(text) ? [text] : []));
  const originOf = (page) => {
    if (!added.includes(page)) return page;
    const ids = broughtTo(page).map(writtenId);
    const same = gone.find((path) => versionsOf(path).some((text) => ids.includes(writtenId(text))));
    return same ?? (added.length === 1 && gone.length === 1 && !ids.length ? gone[0] : undefined);
  };
  const held = new Map();
  for (const page of pages) {
    const origin = originOf(page);
    let versions = origin ? versionsOf(origin) : [];
    let id = versions.map(writtenId).find(Boolean);
    const isPublishedFirst = typeof texts.get(page) !== 'string' && sent.some(({ path, text }) => path === page && text !== null);
    const owners = id && !isPublishedFirst ? new Map() : (await every()).owners;
    const owns = (written) => (owners.get(written) ?? origin ?? page) === (origin ?? page);
    if (origin && (!id || !owns(id))) id = (await every()).pages.find(({ path }) => path === origin)?.id;
    if (!id) {
      const [brought] = broughtTo(page);
      const own = brought && !owners.has(writtenId(brought));
      id = own ? writtenId(brought) : idMaker(new Set())(randomUUID());
      if (own) versions = [brought];
    }
    held.set(page, { id, owns, before: versions.flatMap((text) => blocksOf(origin ?? page, text, owns)) });
  }
  const publishes = (page) => sent.some(({ path, text }) => text === null && path !== page && pageAt(path) === page);
  const baseOf = (path) => {
    const now = texts.get(path);
    return typeof now === 'string' && !publishes(path) ? blocksOf(path, now, held.get(pageAt(path)).owns) : [];
  };
  return changes.map((change) =>
    change.text !== null && isPageFilePath(change.path)
      ? { ...change, text: pageFileOf(change.text, { ...held.get(pageAt(change.path)), base: baseOf(change.path) }) }
      : change,
  );
}
