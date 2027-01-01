/**
 * @typedef {{ source: string, gap: string, level: number }} Part a top-level part of a text, what stands before it, and its heading level or 0
 * @typedef {{ name?: string, text?: string, image?: Record<string, any>, datePublished?: string }} Edits
 * @typedef {'mine' | 'theirs'} Side
 */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sourcesOf = (parts) => parts.map(({ source }) => source);

/** Where each part of `from` stands in `to`, in order, or -1. @param {string[]} from @param {string[]} to */
function placesIn(from, to) {
  const longest = Array.from({ length: from.length + 1 }, () => Array(to.length + 1).fill(0));
  for (let i = from.length - 1; i >= 0; i--)
    for (let j = to.length - 1; j >= 0; j--)
      longest[i][j] = from[i] === to[j] ? longest[i + 1][j + 1] + 1 : Math.max(longest[i + 1][j], longest[i][j + 1]);
  let j = 0;
  return from.map((part, i) => {
    while (j < to.length && part !== to[j] && longest[i][j + 1] >= longest[i + 1][j]) j++;
    return part === to[j] ? j++ : -1;
  });
}

/** Who changed something: the one who did, or null when both did, each in their own way. @returns {Side | null} */
const changedBy = (before, mine, theirs) => (same(mine, before) || same(mine, theirs) ? 'theirs' : same(theirs, before) ? 'mine' : null);

/** The parts of a text in runs: as they were, as the first made them and as the other did. A run is what stands between two parts both
 * kept, or one part when nothing was added, removed or moved there.
 * @param {Part[][]} versions @returns {Part[][][]} */
function runsOf(versions) {
  const [before, ...changed] = versions.map(sourcesOf);
  const places = changed.map((sources) => placesIn(before, sources));
  const runs = [];
  let from = [0, 0, 0];
  const upTo = (to) => {
    const run = versions.map((parts, at) => parts.slice(from[at], to[at]));
    const was = sourcesOf(run[0]);
    const inPlace = run.every(
      (parts) => parts.length === was.length && parts.every(({ source }, at) => [-1, at].includes(was.indexOf(source))),
    );
    if (inPlace) was.forEach((_, at) => runs.push(run.map((parts) => [parts[at]])));
    else runs.push(run);
    from = to;
  };
  before.forEach((_, at) => {
    const here = [at, ...places.map((place) => place[at])];
    if (here.includes(-1)) return;
    upTo(here);
    upTo(here.map((place) => place + 1));
  });
  upTo(versions.map(({ length }) => length));
  return runs;
}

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
  const texts = [before, mine, theirs].map(({ text = '' }) => {
    const parts = partsOf(text);
    return parts.map((part, at) => ({ ...part, after: parts[at - 1]?.source }));
  });
  let text = '';
  let last;
  let title;
  for (const run of runsOf(texts)) {
    const sources = run.map(sourcesOf);
    const side = await sideOf('text', ...sources);
    if (!side) return null;
    if (!changedBy(...sources) && run.flat().some(({ level }) => level === 1)) title = side;
    for (const { source, gap, after } of side === 'mine' ? run[1] : run[2]) {
      text += `${last === undefined ? '' : after === last ? gap : '\n\n'}${source}`;
      last = source;
    }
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
