import { apartFrom, fromTheEdge, indentOf } from './pageText.mjs';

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
const isLead = ({ marker, label }) => Boolean(marker || label);
const isMostly = (a, b) => [...a].filter((word) => b.has(word)).length * 4 > a.size + b.size;
const isLike = (a, b) => {
  if (isBlock(a) || isBlock(b)) return false;
  if (a.level === 1 && b.level === 1) return true;
  return isMostly(a.words, b.words);
};

/** How many of the parts from `start` on are pieces of `whole`, which was split into them or joined from them: none, or two or more.
 * @param {Placed} whole @param {Placed[]} parts @param {number} start @param {(at: number) => boolean} isOpen */
function piecesOf(whole, parts, start, isOpen) {
  const left = new Set(whole.words);
  const found = new Set();
  let end = start;
  for (; end < parts.length && isOpen(end) && !isBlock(parts[end]) && !isLead(parts[end]); end++) {
    const words = [...parts[end].words];
    if (words.filter((word) => left.has(word)).length * 2 <= words.length) break;
    words.forEach((word) => (left.delete(word), found.add(word)));
  }
  return !isBlock(whole) && !isLead(whole) && end - start > 1 && isMostly(found, whole.words) ? end - start : 0;
}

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

const inTurn = (/** @type {Part[]} */ was, /** @type {Part[]} */ now) => {
  const texts = was.filter((part) => !isBlock(part));
  const places = now.map((_, i) => i).filter((i) => !isBlock(now[i]));
  return was.map((part) => {
    const place = texts.length === places.length ? places[texts.indexOf(part)] : undefined;
    return place !== undefined && isLead(part) === isLead(now[place]) ? place : -1;
  });
};

/**
 * What became of each part of `from` in `to`: the parts it is `now`, and what was added to lead it, like a section's marker. A `joined`
 * part is in the part before it. The parts that moved and the new ones are `added` before each part and at the end.
 * @param {Placed[]} from @param {Placed[]} to
 */
function changesIn(from, to) {
  const places = /** @type {number[]} */ (Array(from.length).fill(-1));
  const lengths = Array(from.length).fill(1);
  const moved = new Set();
  const joined = new Set();
  const isFree = (place) => !places.some((first, at) => first >= 0 && place >= first && place < first + lengths[at]);
  const pairBetween = (/** @type {(was: number[], now: number[]) => void} */ pair) => {
    let was = [];
    let next = 0;
    for (let at = 0; at <= from.length; at++) {
      if (moved.has(at)) continue;
      if (places[at] === -1) {
        was.push(at);
        continue;
      }
      const end = places[at] ?? to.length;
      pair(
        was,
        to.map((_, place) => place).filter((place) => place >= next && place < end && isFree(place)),
      );
      was = [];
      next = end + 1;
    }
  };
  const pairWith = (/** @type {(was: Placed[], now: Placed[]) => number[]} */ find) =>
    pairBetween((was, now) =>
      find(
        was.map((at) => from[at]),
        now.map((place) => to[place]),
      ).forEach((found, i) => (places[was[i]] = now[found] ?? -1)),
    );
  const pairPieces = () =>
    pairBetween((was, now) => {
      let next = 0;
      for (const at of was)
        for (let i = next; i < now.length && places[at] === -1; i++) {
          const split = piecesOf(from[at], to, now[i], isFree);
          const parts = split ? 1 : piecesOf(to[now[i]], from, at, (each) => places[each] === -1);
          if (!parts) continue;
          places.fill(now[i], at, at + parts);
          lengths[at] = split || 1;
          for (let each = at + 1; each < at + parts; each++) joined.add(each);
          next = i + lengths[at];
        }
    });
  for (const fits of [isSame, isLike]) {
    if (fits === isLike) pairPieces();
    pairWith((was, now) => placesIn(was, now, fits));
    from.forEach((part, at) => {
      if (places[at] >= 0) return;
      places[at] = to.findIndex((each, place) => isFree(place) && fits(part, each));
      if (places[at] >= 0) moved.add(at);
    });
  }
  pairWith(inTurn);
  const added = Array.from({ length: from.length + 1 }, () => /** @type {{ part: Placed, at: number }[]} */ ([]));
  const leads = from.map(() => /** @type {Placed[]} */ ([]));
  let before = 0;
  to.forEach((part, place) => {
    const at = places.lastIndexOf(place);
    if (at >= 0 && !moved.has(at)) before = at + 1;
    else if (at >= 0) added[before].push({ part, at });
    else if (isFree(place)) {
      let next = place;
      while (next < to.length && isFree(next) && isLead(to[next])) next++;
      const led = next > place ? places.indexOf(next) : -1;
      if (led >= 0) leads[led].push(part);
      else added[before].push({ part, at });
    }
  });
  const now = places.map((place, at) => (place < 0 || joined.has(at) ? [] : to.slice(place, place + lengths[at])));
  return { now, moved, joined, added, leads };
}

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
  const isGone = (from, to) => [own, other].some(({ now }) => !now.slice(from, to).flat().length);
  let title;
  const kept = [];
  for (let at = 0; at < was.length; at++) {
    let end = at + 1;
    while (own.joined.has(end) || other.joined.has(end) || (isLead(was[end - 1]) && end < was.length && isGone(at, end + 1))) end++;
    const withLeads = ({ now, leads }) => now.slice(at, end).flatMap((parts, i) => [...leads[at + i].splice(0), ...parts]);
    const versions = [
      was.slice(at, end),
      ...[own, other].map((version) => (isGone(at, end) ? withLeads(version) : version.now.slice(at, end).flat())),
    ];
    const sources = versions.map(sourcesOf);
    const side = await sideOf('text', ...sources);
    if (!side) return null;
    if (!changedBy(...sources) && versions[0].some(({ level }) => level === 1)) title = side;
    kept[at] = versions[side === 'mine' ? 1 : 2];
    while (at + 1 < end) kept[++at] = [];
  }
  let text = '';
  let last;
  const add = (part) => {
    const follows = last && part.after === last.was;
    const takesIn = last?.isList && !follows;
    const own = takesIn ? fromTheEdge(part) : part.source;
    const source = last?.isList && part.isList ? apartFrom([last.source], own) : own;
    text += `${follows ? part.gap : `${last ? '\n\n' : ''}${takesIn ? '' : indentOf(part)}`}${source}`;
    last = { was: part.source, source, isList: part.isList };
  };
  const addKept = (at) => {
    const theirLeads = other.leads[at];
    const ownLeads = own.leads[at].filter((part) => !theirLeads.some((each) => isSame(each, part)));
    [...theirLeads, ...ownLeads, ...kept[at]].forEach(add);
  };
  const addAll = (placed) => placed.forEach(({ part, at }) => (at < 0 ? add(part) : addKept(at)));
  for (let at = 0; at <= was.length; at++) {
    const theirOwn = [...other.added[at]];
    const mineOnly = own.added[at].filter((each) => {
      if (each.at >= 0) return !other.moved.has(each.at);
      const twin = theirOwn.findIndex(({ part, at }) => at < 0 && isSame(part, each.part));
      return twin < 0 || !theirOwn.splice(twin, 1);
    });
    const sides = [other.added[at], mineOnly].map(cutAtSection);
    for (const half of [0, 1]) sides.forEach((halves) => addAll(halves[half]));
    if (at < was.length && !own.moved.has(at) && !other.moved.has(at)) addKept(at);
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
