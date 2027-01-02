import { apartFrom, fromTheEdge, indentOf } from './pageText.mjs';

/**
 * @typedef {{ source: string, gap: string, level: number, isList?: boolean, marker?: boolean, label?: boolean, isChanged?: boolean }} Part a top-level part of a text, what stands before it, its heading level or 0, and whether it is a list, a section's marker, its label, or a block that isn't what it was
 * @typedef {Part & { words: Set<string>, after?: string }} Placed a part, its words, and the part it followed
 * @typedef {{ name?: string, text?: string, image?: Record<string, any>, datePublished?: string }} Edits
 * @typedef {'mine' | 'theirs'} Side
 */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const sourcesOf = (parts) => parts.map(({ source }) => source);
const changesOf = (parts) => parts.map(({ source, isChanged }) => (isChanged ? { source } : source));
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

/** The entries of a list, by their IDs, or null when it isn't a list of entries. */
const entriesOf = (list) => {
  const entries = Array.isArray(list) ? new Map(list.map((each) => [each?.['@id'], each])) : null;
  return entries && !entries.has(undefined) && entries.size === list.length ? entries : null;
};

/** The entries of three versions of one list together, in the order of the one who moved some. */
function mergeEntries(was, own, other, wins) {
  const merged = new Map();
  for (const id of new Set([...own.keys(), ...other.keys()])) {
    const [before, mine, theirs] = [was, own, other].map((entries) => {
      const { position: _place, ...entry } = entries.get(id) ?? {};
      return entries.has(id) ? entry : undefined;
    });
    const entry = mergeBlock(before, mine, theirs, wins);
    if (entry) merged.set(id, 'position' in (own.get(id) ?? other.get(id)) ? { ...entry, position: 0 } : entry);
  }
  const orders = [was, own, other].map((entries) => [...entries.keys()].filter((id) => own.has(id) && other.has(id) && was.has(id)));
  const isMineFirst = (changedBy(...orders) ?? wins) === 'mine';
  const [first, second] = (isMineFirst ? [own, other] : [other, own]).map((entries) => [...entries.keys()].filter((id) => merged.has(id)));
  second.forEach((id, at) => {
    if (!first.includes(id)) first.splice(first.indexOf(second[at - 1]) + 1, 0, id);
  });
  return first.map((id, at) => {
    const entry = merged.get(id);
    return 'position' in entry ? { ...entry, position: at + 1 } : entry;
  });
}

/** What two people made of one block, field by field and entry by entry. What they both changed is as `wins` has it.
 * @param {any} before @param {any} mine @param {any} theirs @param {Side} wins @returns {any} */
export function mergeBlock(before, mine, theirs, wins) {
  const versions = /** @type {const} */ ([before, mine, theirs]);
  const side = changedBy(...versions);
  if (side) return side === 'mine' ? mine : theirs;
  const [was, own, other] = versions.map(entriesOf);
  if (was && own && other) return mergeEntries(was, own, other, wins);
  const isOne = ['@id', 'contentUrl'].every((key) => versions.every((each) => each?.[key] === before?.[key]));
  if (!isOne || !versions.every(isObject)) return wins === 'mine' ? mine : theirs;
  const keys = [...new Set([...Object.keys(theirs), ...Object.keys(mine)])];
  const fields = keys.map((key) => [key, mergeBlock(before[key], mine[key], theirs[key], wins)]);
  return Object.fromEntries(fields.filter(([, value]) => value !== undefined));
}

/**
 * What a person typed together with what someone else saved of the same page meanwhile. `choose` is asked only about a part they both
 * changed, and answers whose to keep, or null to merge nothing.
 *
 * @param {{ before: Edits, mine: Edits, theirs: Edits }} versions
 * @param {(text: string, side?: Side) => Part[]} partsOf
 * @param {(field: keyof Edits, mine: any, theirs: any) => Promise<Side | null>} choose
 * @returns {Promise<Edits | null>}
 */
export async function mergeEdits({ before, mine, theirs }, partsOf, choose) {
  const sideOf = async (field, was, own, other) => changedBy(was, own, other) ?? (await choose(field, own, other));
  const placed = [before, mine, theirs].map(({ text = '' }, version) => {
    const parts = partsOf(text, /** @type {const} */ ([undefined, 'mine', 'theirs'])[version]);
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
    const changed = changedBy(...versions.map(changesOf));
    const side = changed ?? (await choose('text', sourcesOf(versions[1]), sourcesOf(versions[2])));
    if (!side) return null;
    if (!changed && versions[0].some(({ level }) => level === 1)) title = side;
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
