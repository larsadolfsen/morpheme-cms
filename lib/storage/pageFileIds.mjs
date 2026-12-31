import { randomUUID } from 'node:crypto';
import { stringify } from 'yaml';
import { splitFrontmatter } from '../frontmatter.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { BUILD_YAML, fileBlocksOf } from './markdownExport.mjs';
import { documentsFromMarkdown, ID_LINE, idMaker, writtenId } from './markdownImport.mjs';
import {
  blockDiv,
  blockSection,
  entryIdsOf,
  isObject,
  isReference,
  ownLines,
  PAGE_BLOCK,
  SECTION_LINE,
  sectionBlock,
  storedBlock,
  withEntryIds,
} from './pageFileBlocks.mjs';
import { isPageFilePath } from './pagePaths.mjs';
import { idsIn } from './storage.mjs';

export const kindOf = (path) => (/(^|\/)src\/(content|drafts)\/blog\//.test(path) ? 'post' : 'page');
export const slugOf = (path) =>
  path.slice(path.indexOf(kindOf(path) === 'post' ? '/blog/' : '/pages/') + (kindOf(path) === 'post' ? 6 : 7), -'.md'.length);

/** The IDs a page file holds: its own and its blocks'. @param {string} text @returns {string[]} */
export const writtenIds = (text) =>
  [writtenId(text), ...[...text.matchAll(SECTION_LINE)].map((match) => match[1])].filter((id) => id !== undefined);

/**
 * Which page each written ID belongs to. When the files of two pages hold the same one, a page with a file of its own has it before
 * one that is only a waiting version, and then the page with the shortest path, because a copied file has the longer name.
 *
 * @param {{ path: string, ids: string[], waits?: boolean }[]} pages waits: the page is only a waiting version
 * @returns {Map<string, string>} the page's path by ID
 */
export function idOwners(pages) {
  const owners = new Map();
  const inOrder = (a, b) => Number(!!a.waits) - Number(!!b.waits) || a.path.length - b.path.length || (a.path < b.path ? -1 : 1);
  for (const { path, ids } of [...pages].sort(inOrder)) for (const id of ids) if (!owners.has(id)) owners.set(id, path);
  return owners;
}

/** The `@id` of a page or post: the one its files hold when it's this page's, else one made from the file's name.
 * @param {string} path @param {(string | undefined)[]} [written] @param {Map<string, string>} [owners] */
export const pageIdOf = (path, written = [], owners = new Map()) =>
  written.find((id) => id && owners.get(id) === path) ?? idMaker(new Set(), owners)(`${kindOf(path)}:${slugOf(path)}`);

/**
 * The pages and posts of a repository, each with its file's text and its waiting versions' by name.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read'>} files
 * @returns {Promise<{ pages: { path: string, text: string, drafts: Record<string, string>, ids: string[], id: string }[], owners: Map<string, string> }>}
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
  const versions = ({ text, drafts }) => [text, ...Object.values(drafts)];
  const list = [...pages.values()].map((page) => ({ ...page, ids: versions(page).flatMap(writtenIds) }));
  const owners = idOwners(list.map(({ path, ids, text }) => ({ path, ids, waits: !text })));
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
  const entries = once(entryIdsOf);
  match((each, was) => each['@id'] === was['@id']);
  const saysTheSame = (each, was) => !each['@id'] && content(each) === content(was);
  const pointsTo = once((value) => [...idsIn(value)].filter((id) => id !== value['@id'] && !entries(value).includes(id)));
  const shares = (read) => (each, was) => !each['@id'] && read(each).some((id) => read(was).includes(id));
  const sharesAnEntry = shares(entries);
  match((each, was) => saysTheSame(each, was) && sharesAnEntry(each, was));
  match(saysTheSame);
  match(sharesAnEntry);
  const sameType = (each, was) => !each['@id'] && typeOf(each) === typeOf(was);
  if (now.some((each) => each?.['@id'])) match((each, was) => sameType(each, was) && now.indexOf(each) === before.indexOf(was));
  else {
    match((each, was) => sameType(each, was) && shares(pointsTo)(each, was));
    match(sameType);
  }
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
 * The blocks in a page's Markdown from the editor, each with the ID it had in `before` or a new one. One without a stored form yet is
 * left out. One the editor didn't change is as it was stored, with what the editor has no field for. An editor's block with an ID that
 * no block of the page has is a copy: it gets an ID made from the one sent, the same on every save. A page file has no place for the
 * ID of a block that shares its line with text, so there a copy is like any other new block.
 *
 * @param {string} text
 * @param {{ id: string, before?: Record<string, any>[], base?: Record<string, any>[], taken?: Iterable<string>, inFile?: boolean }} context before: the
 * blocks of the page's versions, as its files hold them; base: those of the version the text replaces, which come first; taken: IDs no
 * new block gets; inFile: whether a page file holds the text
 * @returns {{ block: Record<string, any>, start: number, end: number }[]}
 */
export function blocksWithIds(text, { id, before = [], base = [], taken = [], inFile = false }) {
  const known = idsIn(before);
  const stored = new Map([...before, ...base].map((block) => [block['@id'], block]));
  const copyId = idMaker(new Set([id, ...taken].filter((each) => !stored.has(each))));
  const copies = new Map();
  const times = new Map();
  const sent = [];
  for (const match of text.matchAll(PAGE_BLOCK)) {
    let block;
    try {
      block = match[1] ? { ...sectionBlock(match[2]), '@id': match[1] } : storedBlock(match[3], match[4]);
    } catch {
      continue;
    }
    if (!block) continue;
    const { '@id': own, ...rest } = block;
    if (!stored.has(own)) block = rest;
    const hasPlace = !inFile || ownLines(text, match.index, match[0].length);
    if (own && !match[1] && !stored.has(own) && hasPlace) {
      times.set(own, (times.get(own) ?? 0) + 1);
      copies.set(block, copyId(`${id}:${own}:${times.get(own)}`));
    }
    sent.push({ block, start: match.index, end: match.index + match[0].length });
  }
  const blocks = sent.map(({ block }) => block);
  const copyIds = new Set(copies.values());
  const others = keepIds(
    knownIds(
      blocks.filter((block) => !copies.has(block)),
      new Set(known),
    ),
    before.filter((block) => !copyIds.has(block['@id'])),
  );
  const kept = blocks.map((each) => {
    const own = copies.get(each);
    const block = own
      ? {
          ...entriesKept(
            withEntryIds(each, () => undefined),
            stored.get(own),
          ),
          '@id': own,
        }
      : others.shift();
    const was = stored.get(block['@id']);
    return was && blockDiv(block) === blockDiv(was) ? was : block;
  });
  const make = idMaker(new Set([...taken, id, ...known, ...copyIds]));
  const owned = withOwnIds(kept, new Set([id]), make);
  return sent.map((place, index) => ({ ...place, block: owned[index] }));
}

/**
 * A page's Markdown from the editor as the page file that holds it: the page's ID in the front matter, and each block as a
 * `:::block{#id}` section. A block that shares its line with text stays a `data-block` div.
 *
 * @param {string} text @param {string} id @param {ReturnType<typeof blocksWithIds>} blocks @returns {string}
 */
export function pageFileOf(text, id, blocks) {
  let file = '';
  let last = 0;
  for (const { block, start, end } of blocks) {
    const { '@id': own, ...rest } = block;
    const written = ownLines(text, start, end - start) ? blockSection(own, rest) : (blockDiv(rest) ?? text.slice(start, end));
    file += text.slice(last, start) + written;
    last = end;
  }
  return withPageId(file + text.slice(last), id);
}

const blocksOf = (path, text) => {
  const media = new Map();
  try {
    const { documents } = documentsFromMarkdown(text, { kind: kindOf(path), slug: slugOf(path), newId: idMaker(new Set()), media });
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
 * from its versions, or from the file it is renamed from: one the same changes delete, also when that file got IDs of its own after
 * someone opened it. A new page gets new IDs, unless it brings a page ID no other page has, like a deleted file that is put back.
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
  const every = await readPages(files);
  const taken = new Set(every.owners.keys());

  const pages = [...new Set(sent.filter(({ text }) => text !== null).map(({ path }) => pageAt(path)))];
  const added = pages.filter((page) => !versionsOf(page).length);
  const gone = sent.filter(({ path, text }) => text === null && pageAt(path) === path && !pages.includes(path)).map(({ path }) => path);
  const broughtTo = (page) => sent.flatMap(({ path, text }) => (text && pageAt(path) === page && writtenId(text) ? [text] : []));
  const originOf = (page) => {
    if (!added.includes(page)) return page;
    const ids = broughtTo(page).map(writtenId);
    const same = gone.find((path) => versionsOf(path).some((text) => ids.includes(writtenId(text))));
    return same ?? (added.length === 1 && gone.length === 1 && ids.every((id) => taken.has(id)) ? gone[0] : undefined);
  };
  const held = new Map();
  for (const page of pages) {
    const origin = originOf(page);
    let versions = origin ? versionsOf(origin) : [];
    let id = versions.map(writtenId).find(Boolean);
    if (!id && origin) id = every.pages.find(({ path }) => path === origin)?.id;
    if (!id) {
      const [brought] = broughtTo(page);
      const own = brought && !taken.has(writtenId(brought));
      id = own ? writtenId(brought) : idMaker(new Set(taken))(randomUUID());
      if (own) versions = [brought];
    }
    const before = versions.flatMap((text) => blocksOf(origin ?? page, text));
    held.set(page, { id, before: origin ? before : before.filter((block) => !taken.has(block['@id'])) });
  }
  const publishes = (page) => sent.some(({ path, text }) => text === null && path !== page && pageAt(path) === page);
  const baseOf = (path) => {
    const now = texts.get(path);
    return typeof now === 'string' && !publishes(path) ? blocksOf(path, now) : [];
  };
  return changes.map((change) => {
    const { path, text } = change;
    if (text === null || !isPageFilePath(path)) return change;
    const own = held.get(pageAt(path));
    return { ...change, text: pageFileOf(text, own.id, blocksWithIds(text, { ...own, base: baseOf(path), taken, inFile: true })) };
  });
}
