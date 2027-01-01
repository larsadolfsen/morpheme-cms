import { apartFrom } from './pageText.mjs';

/**
 * @typedef {{ source: string, gap: string, level: number, isList?: boolean, marker?: boolean, label?: boolean }} Part a top-level part of a text, what stands before it, its heading level or 0, and whether it is a list, a section's marker or its label
 * @typedef {Part & { words: Set<string>, after?: string }} Placed a part, its words, and the part it followed
 * @typedef {{ name?: string, text?: string, image?: Record<string, any>, datePublished?: string }} Edits
 * @typedef {'mine' | 'theirs'} Side
 */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sourcesOf = (parts) => parts.map(({ source }) => source);
const wordsOf = ({ source }) => new Set(source.toLowerCase().match(/[\p{L}\p{N}]+/gu));
const isSame = (a, b) => a.source === b.source;
const isBlock = ({ source }) => source.startsWith('::block{');
/** Whether one part is likely the other, changed: both the title, or more than half of their words in common. */
const isLike = (a, b) => {
  if (isBlock(a) || isBlock(b)) return false;
  if (a.level === 1 && b.level === 1) return true;
  return [...a.words].filter((word) => b.words.has(word)).length * 4 > a.words.size + b.words.size;
};

/** Where each part of `from` stands in `to`, in order, or -1.
 * @param {Placed[]} from @param {Placed[]} to @param {(a: Placed, b: Placed) => boolean} fits @returns {number[]} */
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

/** As many texts as before are the same ones, changed. A block is never paired with another part. */
const inTurn = (/** @type {Part[]} */ was, /** @type {Part[]} */ now) => {
  const texts = was.filter((part) => !isBlock(part));
  const places = now.map((_, i) => i).filter((i) => !isBlock(now[i]));
  return was.map((part) => (isBlock(part) || texts.length !== places.length ? -1 : places[texts.indexOf(part)]));
};

/** What became of each part of `from` in `to`: the part as it is now, or null when it is gone, and where the parts that moved and the new
 * ones stand: before each part and at the end.
 * @param {Placed[]} from @param {Placed[]} to */
function changesIn(from, to) {
  const places = /** @type {number[]} */ (Array(from.length).fill(-1));
  const moved = new Set();
  const isFree = (place) => !places.includes(place);
  const pairBetween = (/** @type {(was: Placed[], now: Placed[]) => number[]} */ pair) => {
    let was = [];
    let next = 0;
    for (let at = 0; at <= from.length; at++) {
      if (moved.has(at)) continue;
      if (places[at] === -1) {
        was.push(at);
        continue;
      }
      const end = places[at] ?? to.length;
      const now = to.map((_, place) => place).filter((place) => place >= next && place < end && isFree(place));
      const found = pair(
        was.map((each) => from[each]),
        now.map((each) => to[each]),
      );
      was.forEach((each, i) => (places[each] = now[found[i]] ?? -1));
      was = [];
      next = end + 1;
    }
  };
  for (const fits of [isSame, isLike]) {
    pairBetween((was, now) => placesIn(was, now, fits));
    from.forEach((part, at) => {
      if (places[at] >= 0) return;
      places[at] = to.findIndex((each, place) => isFree(place) && fits(part, each));
      if (places[at] >= 0) moved.add(at);
    });
  }
  pairBetween(inTurn);
  const added = Array.from({ length: from.length + 1 }, () => /** @type {{ part: Placed, at: number }[]} */ ([]));
  let before = 0;
  to.forEach((part, place) => {
    const at = places.indexOf(place);
    if (at < 0 || moved.has(at)) added[before].push({ part, at });
    else before = at + 1;
  });
  return { now: places.map((place) => to[place] ?? null), moved, added };
}

/** What stands before the first new section, and the rest. */
const cutAtSection = (placed) => {
  const at = placed.findIndex(({ part }) => part.level || part.marker || part.label);
  return at < 0 ? [placed, []] : [placed.slice(0, at), placed.slice(at)];
};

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
    return parts.map((part, at) => ({ ...part, words: wordsOf(part), after: parts[at - 1]?.source }));
  });
  const [was, own, other] = [placed[0], changesIn(placed[0], placed[1]), changesIn(placed[0], placed[2])];
  let title;
  const kept = [];
  for (let at = 0; at < was.length; at++) {
    const versions = [was[at], own.now[at], other.now[at]].map((part) => (part ? [part] : []));
    const sources = versions.map(sourcesOf);
    const side = await sideOf('text', ...sources);
    if (!side) return null;
    if (!changedBy(...sources) && was[at].level === 1) title = side;
    kept.push(versions[side === 'mine' ? 1 : 2]);
  }
  let text = '';
  let last;
  const add = (part) => {
    const source = last?.isList && part.isList ? apartFrom([last.source], part.source) : part.source;
    text += `${!last ? '' : part.after === last.was ? part.gap : '\n\n'}${source}`;
    last = { was: part.source, source, isList: part.isList };
  };
  const addAll = (placed) => placed.forEach(({ part, at }) => (at < 0 ? [part] : kept[at]).forEach(add));
  for (let at = 0; at <= was.length; at++) {
    const theirOwn = [...other.added[at]];
    const mineOnly = own.added[at].filter((each) => {
      if (each.at >= 0) return !other.moved.has(each.at);
      const twin = theirOwn.findIndex(({ part, at }) => at < 0 && isSame(part, each.part));
      return twin < 0 || !theirOwn.splice(twin, 1);
    });
    const sides = [other.added[at], mineOnly].map(cutAtSection);
    for (const half of [0, 1]) sides.forEach((halves) => addAll(halves[half]));
    if (at < was.length && !own.moved.has(at) && !other.moved.has(at)) kept[at].forEach(add);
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
