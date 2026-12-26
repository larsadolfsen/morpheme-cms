import { randomUUID } from 'node:crypto';
import { stringify } from 'yaml';
import { splitFrontmatter } from '../frontmatter.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { fileBlocksOf } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker, writtenId } from './markdownImport.mjs';
import { blockSection, ownLines, PAGE_BLOCK, SECTION_LINE, sectionBlock, storedBlock } from './pageFileBlocks.mjs';
import { isPageFilePath } from './pagePaths.mjs';

export const kindOf = (path) => (path.includes('/blog/') ? 'post' : 'page');
export const slugOf = (path) =>
  path.slice(path.indexOf(kindOf(path) === 'post' ? '/blog/' : '/pages/') + (kindOf(path) === 'post' ? 6 : 7), -'.md'.length);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isReference = (value) => Object.keys(value).length === 1 && '@id' in value;

/** The IDs a page file holds: its own and its blocks'. @param {string} text @returns {string[]} */
export const writtenIds = (text) =>
  [writtenId(text), ...[...text.matchAll(SECTION_LINE)].map((match) => match[1])].filter((id) => id !== undefined);

/**
 * Which page each written ID belongs to. When the files of two pages hold the same one, the page with the shortest file name has it,
 * because a copied file has the longer name.
 *
 * @param {{ path: string, ids: string[] }[]} pages @returns {Map<string, string>} the page's path by ID
 */
export function idOwners(pages) {
  const owners = new Map();
  for (const { path, ids } of [...pages].sort((a, b) => a.path.length - b.path.length || (a.path < b.path ? -1 : 1)))
    for (const id of ids) if (!owners.has(id)) owners.set(id, path);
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
 * @returns {Promise<{ pages: { path: string, text: string, drafts: Record<string, string>, id: string }[], owners: Map<string, string> }>}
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
  const owners = idOwners(list.map((page) => ({ path: page.path, ids: versions(page).flatMap(writtenIds) })));
  return { pages: list.map((page) => ({ ...page, id: pageIdOf(page.path, versions(page).map(writtenId), owners) })), owners };
}

/** A page file with `id` as its page's ID. @param {string} text @param {string} id */
export function withPageId(text, id) {
  const line = `id: ${stringify(id).trim()}`;
  const { yaml, body } = splitFrontmatter(text);
  if (body === text) return `---\n${line}\n---\n\n${text}`;
  if (/^id:/m.test(yaml)) return text.replace(/^id:.*$/m, () => line);
  return text.replace(/^---(\r?\n)/, (open, end) => `${open}${line}${end}`);
}

const idsIn = (value) => {
  if (Array.isArray(value)) return value.flatMap(idsIn);
  if (!isObject(value)) return [];
  return [...(value['@id'] ? [value['@id']] : []), ...Object.values(value).flatMap(idsIn)];
};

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
  const entries = once((value) => idsIn(value).filter((id) => id !== value['@id']));
  match((each, was) => each['@id'] === was['@id']);
  match((each, was) => !each['@id'] && content(each) === content(was));
  match((each, was) => !each['@id'] && entries(each).some((id) => entries(was).includes(id)));
  if (!now.some((each) => each?.['@id'])) match((each, was) => typeOf(each) === typeOf(was));
  return now.map((each) => (isObject(each) ? { ...entriesKept(each, found.get(each)), ...idOf(each, found.get(each)) } : each));
}

const idOf = (each, was) => (each['@id'] || was ? { '@id': each['@id'] ?? was['@id'] } : {});

const entriesKept = (value, was) =>
  Object.fromEntries(
    Object.entries(value).map(([key, each]) => {
      const before = isObject(was) ? was[key] : undefined;
      if (Array.isArray(each)) return [key, keepIds(each, Array.isArray(before) ? before : [])];
      return [key, isObject(each) ? entriesKept(each, before) : each];
    }),
  );

/** `value` with an ID on each object in an array, and no ID twice. References to a document stay. */
function withOwnIds(value, seen, make) {
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, each]) => [key, withOwnIds(each, seen, make)]));
  if (!Array.isArray(value)) return value;
  return value.map((each) => {
    if (!isObject(each) || isReference(each)) return each;
    const id = each['@id'] && !seen.has(each['@id']) ? each['@id'] : make(randomUUID());
    seen.add(id);
    return { ...withOwnIds(each, seen, make), '@id': id };
  });
}

/** `value` where only the IDs in `known` are left, each once: a copy brings the IDs of what it copies. */
function knownIds(value, known) {
  if (Array.isArray(value)) return value.map((each) => knownIds(each, known));
  if (!isObject(value) || isReference(value)) return value;
  const { '@id': id, ...rest } = value;
  const own = known.delete(id) ? { '@id': id } : {};
  return { ...own, ...Object.fromEntries(Object.entries(rest).map(([key, each]) => [key, knownIds(each, known)])) };
}

/**
 * A page's Markdown from the editor as the page file that holds it: the page's ID in the front matter, and each block as a
 * `:::block{#id}` section, with the ID it had in `before` or a new one. A block that has no stored form yet, or that shares its line
 * with text, stays as it was sent.
 *
 * @param {string} text
 * @param {{ id: string, before?: Record<string, any>[] }} context before: the blocks of the page's versions, as its files hold them
 * @returns {string}
 */
export function pageFileOf(text, { id, before = [] }) {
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
  const kept = keepIds(knownIds(blocks, new Set(known)), before);
  const taken = new Set([id, ...known]);
  const sections = withOwnIds(kept, new Set([id]), idMaker(taken)).map(({ '@id': own, ...block }) => blockSection(own, block));
  return withPageId(parts.map((part, index) => part + sections[index]).join('') + text.slice(last), id);
}

const blocksOf = (path, text) => {
  const media = new Map();
  const { documents } = documentsFromMarkdown(text, { kind: kindOf(path), slug: slugOf(path), newId: idMaker(new Set()), media });
  return fileBlocksOf(documents, media);
};

const livesOf = (path) => {
  if (!path.startsWith(`${DRAFTS}/`)) return [path];
  const own = `src/content/${path.slice(DRAFTS.length + 1)}`;
  return [own, `${own.slice(0, own.lastIndexOf('/'))}.md`].filter(isPageFilePath);
};

/**
 * An editor's changes to a repository, with each page's Markdown as the page file that holds it. A page keeps its ID and its blocks'
 * from its versions, or from the file it is renamed from: one the same changes delete. A new page gets a new ID, unless it brings one
 * no other page has.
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
  const pageAt = (path) => {
    const [own, parent] = livesOf(path);
    return parent && !isThere(own) && isThere(parent) ? parent : own;
  };
  const versionsOf = (page) => {
    const own = [page, draftPath(page), ...sent.map(({ path }) => path).filter((path) => pageAt(path) === page)];
    return [...new Set(own)].flatMap((path) => (typeof texts.get(path) === 'string' ? [texts.get(path)] : []));
  };
  let everyPage;
  const owners = async () => (await (everyPage ??= readPages(files))).owners;

  const pages = [...new Set(sent.filter(({ text }) => text !== null).map(({ path }) => pageAt(path)))];
  const added = pages.filter((page) => !versionsOf(page).length);
  const gone = sent.filter(({ path, text }) => text === null && pageAt(path) === path && !pages.includes(path)).map(({ path }) => path);
  const originOf = (page) => {
    if (!added.includes(page)) return page;
    const brought = sent.filter(({ path, text }) => text !== null && pageAt(path) === page).map(({ text }) => writtenId(text));
    const same = gone.find((path) =>
      versionsOf(path)
        .map(writtenId)
        .some((id) => id && brought.includes(id)),
    );
    return same ?? (added.length === 1 && gone.length === 1 && !brought.some(Boolean) ? gone[0] : undefined);
  };
  const held = new Map();
  for (const page of pages) {
    const origin = originOf(page);
    const versions = origin ? versionsOf(origin) : [];
    let id = versions.map(writtenId).find(Boolean);
    if (!id && origin) id = pageIdOf(origin, [], await owners());
    if (!id) {
      const brought = sent
        .filter(({ path, text }) => text && pageAt(path) === page)
        .map(({ text }) => writtenId(text))
        .find(Boolean);
      id = brought && !(await owners()).has(brought) ? brought : idMaker(new Set())(randomUUID());
    }
    held.set(page, { id, before: versions.flatMap((text) => blocksOf(origin, text)) });
  }
  return changes.map((change) =>
    change.text !== null && isPageFilePath(change.path)
      ? { ...change, text: pageFileOf(change.text, held.get(pageAt(change.path))) }
      : change,
  );
}
