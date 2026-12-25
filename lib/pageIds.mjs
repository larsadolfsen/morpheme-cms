import { blockDiv, BLOCK_NAME, unescape } from './blocks.mjs';
import { readFields, splitFrontmatter } from './frontmatter.mjs';
import { SAFE_ID } from './storage/pagePaths.mjs';

export const BLOCK_DIV = new RegExp(`<div data-block="(${BLOCK_NAME})"(?: data-props="([^"]*)")?\\s*></div>`, 'g');

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const randomId = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), (n, i) => ALPHABET[n % (i ? 36 : 26)]).join('');

/** A block's props from its `data-props`, or `null` when they aren't JSON. @param {string | undefined} json */
export const propsIn = (json) => {
  try {
    return json ? JSON.parse(unescape(json)) : {};
  } catch {
    return null;
  }
};

/**
 * The ids a page file has written: its page's `id`, then each block's `@id` in order, `undefined` where one is missing.
 *
 * @param {string} source
 * @returns {{ page: string | undefined, blocks: (string | undefined)[] }}
 */
export function writtenIds(source) {
  const { yaml, body } = splitFrontmatter(source);
  const { id } = readFields(yaml);
  return { page: id == null ? undefined : String(id), blocks: [...body.matchAll(BLOCK_DIV)].map((match) => propsIn(match[2])?.['@id']) };
}

/**
 * What is wrong with the ids of the page files of a site, as sentences: every page and block has its own, written in its file.
 *
 * @param {{ path: string, text: string }[]} files
 * @returns {string[]}
 */
export function idProblems(files) {
  const seen = new Map();
  const problems = [];
  for (const { path, text } of files) {
    const { page, blocks } = writtenIds(text);
    if (!page) problems.push(`${path}: the page has no "id" in its front matter`);
    if (blocks.some((id) => !id)) problems.push(`${path}: a block has no "@id"`);
    for (const id of [page, ...blocks].filter(Boolean)) {
      if (!SAFE_ID.test(id)) problems.push(`${path}: "${id}" can't be an id`);
      else if (seen.has(id)) problems.push(`${path}: the id "${id}" is also in ${seen.get(id)}`);
      else seen.set(id, path);
    }
  }
  return problems;
}

const keyOf = (type, { '@id': _id, ...props }) => JSON.stringify([type, props]);

/**
 * `source`, a page file, with a random id wherever its page or a block has none, or has one that is taken.
 *
 * @param {string} source
 * @param {{ taken?: Iterable<string | undefined>, before?: string }} [context] taken: the ids of other files;
 *   before: the file as it was last saved, whose page id stays, and whose blocks give their ids to the same blocks without one
 * @returns {string}
 */
export function stampIds(source, { taken = [], before = '' } = {}) {
  const used = new Set(taken);
  const claim = (id) => typeof id === 'string' && SAFE_ID.test(id) && !used.has(id) && !!used.add(id);
  const take = (...wanted) => {
    let id = wanted.find(claim);
    while (!id) id = [randomId()].find(claim);
    return id;
  };

  const known = new Map();
  for (const [, type, json] of before.matchAll(BLOCK_DIV)) {
    const props = propsIn(json);
    if (props?.['@id']) known.set(keyOf(type, props), [...(known.get(keyOf(type, props)) ?? []), props['@id']]);
  }

  const written = writtenIds(source);
  const pageId = take(writtenIds(before).page, written.page);
  const kept = written.blocks.map(claim);
  let place = 0;
  const stamped = source.replace(BLOCK_DIV, (div, type, json) => {
    const props = propsIn(json);
    if (kept[place++] || !props) return div;
    const { '@id': _id, ...rest } = props;
    return blockDiv(type, { '@id': take(...(known.get(keyOf(type, props)) ?? [])), ...rest });
  });

  if (pageId === written.page) return stamped;
  const fence = stamped.match(/^---\r?\n/);
  if (!fence) return `---\nid: ${pageId}\n---\n\n${stamped}`;
  const rest = stamped.slice(fence[0].length);
  const front = splitFrontmatter(stamped).yaml;
  const without = front.replace(/^id:.*(\r?\n|$)/m, '');
  return `${fence[0]}id: ${pageId}${fence[0].slice(3)}${without}${rest.slice(front.length)}`;
}
