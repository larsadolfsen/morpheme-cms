import { apartFrom } from './pageText.mjs';

/**
 * @typedef {{ source: string, gap: string, level: number, isList?: boolean }} Part a top-level part of a text, what stands before it, its heading level or 0, and whether it is a list
 * @typedef {Part & { after?: string }} Placed a part, and the one it followed
 * @typedef {{ name?: string, text?: string, image?: Record<string, any>, datePublished?: string }} Edits
 * @typedef {'mine' | 'theirs'} Side
 */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sourcesOf = (parts) => parts.map(({ source }) => source);
const wordsOf = ({ source }) => new Set(source.toLowerCase().match(/[\p{L}\p{N}]+/gu));
const isSame = (a, b) => a.source === b.source;
/** Whether one part is likely the other, changed: both the title, or more than half of their words in common. */
const isLike = (a, b) => {
  if (a.level === 1 && b.level === 1) return true;
  const [words, others] = [wordsOf(a), wordsOf(b)];
  return [...words].filter((word) => others.has(word)).length * 4 > words.size + others.size;
};

/** Where each part of `from` stands in `to`, in order, or -1.
 * @param {Part[]} from @param {Part[]} to @param {(a: Part, b: Part) => boolean} fits @returns {number[]} */
function placesIn(from, to, fits) {
  const longest = Array.from({ length: from.length + 1 }, () => Array(to.length + 1).fill(0));
  for (let i = from.length - 1; i >= 0; i--)
    for (let j = to.length - 1; j >= 0; j--)
      longest[i][j] = Math.max(longest[i + 1][j], longest[i][j + 1], fits(from[i], to[j]) ? longest[i + 1][j + 1] + 1 : 0);
  let j = 0;
  return from.map((part, i) => {
    while (j < to.length && longest[i][j + 1] === longest[i][j]) j++;
    return j < to.length && longest[i + 1][j] < longest[i][j] ? j++ : -1;
  });
}

/** What became of each part of `from` in `to`: the part as it is now, or null when it is gone, and what was added before each of them
 * and at the end. Between two parts nobody changed, as many parts as before are the same ones, changed.
 * @param {Placed[]} from @param {Placed[]} to */
function changesIn(from, to) {
  const places = placesIn(from, to, isSame);
  let start = 0;
  let next = 0;
  for (let at = 0; at <= from.length; at++) {
    const place = at < from.length ? places[at] : to.length;
    if (place < 0) continue;
    const [was, now] = [from.slice(start, at), to.slice(next, place)];
    const found = was.length === now.length ? now.map((_, i) => i) : placesIn(was, now, isLike);
    found.forEach((to, i) => (places[start + i] = to < 0 ? -1 : next + to));
    start = at + 1;
    next = place + 1;
  }
  const added = Array.from({ length: from.length + 1 }, () => /** @type {Placed[]} */ ([]));
  let before = 0;
  to.forEach((part, at) => {
    const was = places.indexOf(at);
    if (was < 0) added[before].push(part);
    else before = was + 1;
  });
  return { now: places.map((place) => to[place] ?? null), added };
}

/** Who changed something: the one who did, or null when both did, each in their own way. @returns {Side | null} */
const changedBy = (before, mine, theirs) => (same(mine, before) || same(mine, theirs) ? 'theirs' : same(theirs, before) ? 'mine' : null);

/**
 * What a person typed together with what someone else saved of the same page meanwhile. `choose` is asked only about a part they both
 * changed, and answers whose to keep, or null to merge nothing.
 *
 * @param {{ before: Edits, mine: Edits, theirs: Edits }} versions
 * @param {(text: string) => Part[]} partsOf
 * @param {(field: keyof Edits, mine: any, theirs: any) => Promise<Side | null>} choose
 * @returns {Promise<Edits | null>}
 */
export async function mergeEdits({ before, mine, theirs }, partsOf, choose) {
  const sideOf = async (field, was, own, other) => changedBy(was, own, other) ?? (await choose(field, own, other));
  const placed = [before, mine, theirs].map(({ text = '' }) => {
    const parts = partsOf(text);
    return parts.map((part, at) => ({ ...part, after: parts[at - 1]?.source }));
  });
  const [was, own, other] = [placed[0], changesIn(placed[0], placed[1]), changesIn(placed[0], placed[2])];
  const moved = other.added.flat().filter((part) => was.some((each) => isSame(each, part)));
  let text = '';
  let last;
  let title;
  const add = (part) => {
    const source = last?.isList && part.isList ? apartFrom([last.source], part.source) : part.source;
    text += `${!last ? '' : part.after === last.was ? part.gap : '\n\n'}${source}`;
    last = { was: part.source, source, isList: part.isList };
  };
  for (let at = 0; at <= was.length; at++) {
    const added = other.added[at];
    added.forEach(add);
    own.added[at].filter((part) => ![...added, ...moved].some((each) => isSame(each, part))).forEach(add);
    if (at === was.length) break;
    const versions = [was[at], own.now[at], other.now[at]].map((part) => (part ? [part] : []));
    const sources = versions.map(sourcesOf);
    const side = await sideOf('text', ...sources);
    if (!side) return null;
    if (!changedBy(...sources) && was[at].level === 1) title = side;
    versions[side === 'mine' ? 1 : 2].forEach(add);
  }
  const end = theirs.text ?? '';
  const merged = { ...theirs, text: text && text + end.slice(end.trimEnd().length) };
  for (const field of /** @type {const} */ (['name', 'image', 'datePublished'])) {
    const versions = [before[field], mine[field], theirs[field]];
    const side = field === 'name' && title && !changedBy(...versions) ? title : await sideOf(field, ...versions);
    if (!side) return null;
    merged[field] = side === 'mine' ? mine[field] : theirs[field];
  }
  return merged;
}
