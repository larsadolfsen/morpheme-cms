import { unescape } from '../blocks.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { idMaker, writtenId } from './markdownImport.mjs';
import { entryIdsOf, PAGE_BLOCK, SECTION_LINE } from './pageFileBlocks.mjs';
import { readPages, withPageId, writtenIds } from './pageFileIds.mjs';

/** @typedef {{ kind: 'first' | 'copy' | 'unclear', wasLive: boolean, before?: string[], start?: { path: string, commit: string }, origin?: string, along?: string[] }} Held
 * How a page came to hold an ID. wasLive: it has had it in its live file; before: the files that had it just before; start: where it got
 * it; origin: the page and the commit that had it first; along: the other IDs that came with it, when a new page file copied them all. */

/** @typedef {{ path: string, from?: string, place: number }} At a change in a file's history: the place counts back from a commit, or the latest */
/** @typedef {{ at: At, change: { id: string, ids: Set<string> }, time: number, cameBack: boolean }} Step */

/** @typedef {{ page: string, isOut: boolean, sources: Holder[], held: Held | null }} Holder isOut: it's a copy whatever the others are; sources: the
 * pages it got the ID from */

/** What `changesOf` and `pagesAt` throw when the history can't be read any further now, so the rest waits for the next repair. */
export class HistoryLimit extends Error {}

const isLive = (path) => !path.startsWith(`${DRAFTS}/`);

/**
 * How a page's file came to hold an ID, read back through the repository's commits: a page that was renamed, published, or restored had
 * it all along, and one that got it while another page already had it is a copy. Each step gives the file that had it and when.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'changesOf' | 'pagesAt'>} files
 * @returns {{ walksOf(paths: string[], id: string): AsyncGenerator<Step, Held>[], isBefore(one: { path: string, commit: string }, other: { path: string, commit: string }): Promise<boolean> }}
 * walksOf: one for each path; isBefore: whether a change is in the history of another, whatever the clocks said
 */
function timeline(files) {
  let stopped;
  const read = async (call) => {
    if (stopped) throw stopped;
    try {
      return await call();
    } catch (error) {
      stopped = error;
      throw error;
    }
  };
  const ids = new Map();
  const idsOf = (text) => ids.get(text) ?? ids.set(text, new Set(writtenIds(text))).get(text);
  const histories = new Map();
  const keyOf = (path, from) => `${from ?? ''}:${path}`;
  const open = (paths, from) => {
    const missing = paths.filter((path) => !histories.has(keyOf(path, from)));
    if (missing.length) files.changesOf(missing, from).forEach((next, i) => histories.set(keyOf(missing[i], from), { found: [], next }));
  };
  const changeAt = async ({ path, from, place }) => {
    open([path], from);
    const { found, next } = histories.get(keyOf(path, from));
    while (found.length <= place) {
      const { value, done } = await read(() => next.next());
      if (done) return found[place];
      found.push({ ...value, ids: idsOf(value.text ?? '') });
    }
    return found[place];
  };

  const lastWhere = async (at, isIt) => {
    for (let change; (change = await changeAt(at)); at = { ...at, place: at.place + 1 }) if (isIt(change)) return at;
    return undefined;
  };

  const commits = new Map();
  const load = async (some) => {
    const missing = some.filter((commit) => !commits.has(commit));
    if (!missing.length) return;
    (await read(() => files.pagesAt(missing))).forEach((texts, i) => {
      const lives = [...texts.keys()].filter(isLive);
      const pages = [...texts].map(([path, text]) => ({
        path,
        page: pageOf(path, lives)?.path ?? path,
        ids: idsOf(text),
        commit: missing[i],
      }));
      commits.set(missing[i], pages);
    });
  };
  const holdersAt = (commit, id) => commits.get(commit).filter(({ ids }) => ids.has(id));

  const otherVersion = (path) => pageOf(path, [])?.path ?? draftPath(path);
  const beforeStart = async (at, start, isIt) => {
    const isEarlier = (change) => change.id !== start.id && isIt(change);
    return (await lastWhere(at, isEarlier)) ?? lastWhere({ path: otherVersion(at.path), from: start.id, place: 0 }, isEarlier);
  };
  const earlierOf = async (id, at, start) => {
    const page = writtenId(start.text);
    if (!page || page === id) return beforeStart(at, start, ({ ids }) => ids.has(id));
    for await (const step of heldBy(page, at)) if (step.change.id !== start.id && step.change.ids.has(id)) return step.at;
    return undefined;
  };
  const cameAlong = async (id, at, start) => {
    if (writtenId(start.text) !== id || (await beforeStart(at, start, () => true))) return [];
    return [...start.ids].filter((other) => start.parents.some((parent) => holdersAt(parent, other).length));
  };

  async function* heldBy(id, at) {
    let cameBack = false;
    for (;;) {
      let start;
      for (let change; (change = await changeAt(at))?.ids.has(id); at = { ...at, place: at.place + 1 }) {
        start = change;
        yield { at, change, time: Date.parse(change.savedAt), cameBack };
      }
      const { path } = at;
      if (start) await load([start.id, ...start.parents]);
      const now = start ? holdersAt(start.id, id) : [];
      const own = now.find((holder) => holder.path === path)?.page;
      if (!own) return { kind: 'unclear', wasLive: true };

      const before = start.parents.flatMap((parent) => holdersAt(parent, id));
      const moveOf = (key) => {
        const keysOf = (holders) => new Set(holders.map(key).filter(Boolean));
        const left = [...keysOf(before)].filter((each) => !keysOf(now).has(each));
        const came = [...keysOf(now)].filter((each) => !keysOf(before).has(each));
        return { left, was: left.length === 1 && came.length === 1 ? before.find((holder) => key(holder) === left[0]) : undefined };
      };
      const file = moveOf((holder) => isLive(path) && isLive(holder.path) && holder.path);
      const page = moveOf((holder) => holder.page);
      const was = before.find((holder) => holder.path === path) ?? before.find((holder) => holder.page === own) ?? file.was ?? page.was;
      if (was) {
        at = { path: was.path, from: was.commit, place: 0 };
        continue;
      }

      const first = { ...at, place: at.place - 1 };
      const earlier = await earlierOf(id, first, start);
      if (earlier) {
        at = earlier;
        cameBack = true;
        continue;
      }
      const kind = file.left.length || page.left.length ? 'unclear' : before.length ? 'copy' : 'first';
      return {
        kind,
        before: before.map((holder) => holder.path),
        start: { path, commit: start.id },
        origin: `${start.id}:${own}`,
        wasLive: isLive(path) || !!(await lastWhere({ path: isLive(own) ? own : otherVersion(path), place: 0 }, ({ ids }) => ids.has(id))),
        along: kind === 'copy' ? await cameAlong(id, first, start) : [],
      };
    }
  }

  return {
    walksOf(paths, id) {
      open(paths);
      return paths.map((path) => heldBy(id, { path, place: 0 }));
    },
    isBefore: async (one, other) =>
      one.commit !== other.commit && !!(await lastWhere({ path: one.path, from: other.commit, place: 0 }, ({ id }) => id === one.commit)),
  };
}

/**
 * The page that keeps an ID several pages hold, or the pages a person has to choose between. The
 * newest commit is read first, so a page that got the ID from another one is out before the other one's whole history is read. Two pages
 * it got the ID from don't rule it out, because either can be the one that goes on: one that was gone after that, and one that has only
 * unpublished changes left of a page that was live.
 *
 * @param {string} id @param {Map<string, string>} places the file of each page that holds the ID @param {ReturnType<typeof timeline>} time
 * @returns {Promise<{ holders: Holder[], original?: string, choices?: string[], isCut?: boolean }>} isCut: the history can't be read any further now
 */
async function originalOf(id, places, { walksOf, isBefore }) {
  const walks = walksOf([...places.values()], id);
  const holders = [...places].map(([page, path], i) => ({
    page,
    waits: !isLive(path),
    path,
    time: Infinity,
    cameBack: false,
    steps: walks[i],
    sources: [],
    held: null,
    isOut: false,
  }));
  const pagesOf = (some) => some.map(({ page }) => page).sort();
  let left = holders;
  try {
    while (left.length > 1) {
      const [next] = left.filter(({ held }) => !held).sort((a, b) => b.time - a.time);
      if (!next) break;
      const { value, done } = await next.steps.next();
      if (!done) {
        Object.assign(next, { path: value.at.path, time: value.time, cameBack: value.cameBack });
        continue;
      }
      if (value.kind === 'copy') next.sources = left.filter((other) => other !== next && value.before.includes(other.path));
      next.held = value;
      next.isOut = next.sources.some(({ cameBack, waits }) => !cameBack && !waits);
      if (!next.isOut && next.sources.some(({ cameBack }) => cameBack)) value.kind = 'unclear';
      left = left.filter(({ isOut }) => !isOut);
    }
    if (left.length === 1) return { holders, original: left[0].page };

    for (const { held, sources } of left) if (sources.some((source) => source.held.wasLive)) held.kind = 'unclear';
    const own = left.filter(({ held }) => held.kind !== 'copy');
    const all = own.length ? own : left;
    if (all.some(({ held }) => held.kind === 'unclear')) return { holders, choices: pagesOf(all.length > 1 ? all : left) };

    const starts = [...new Map(all.map(({ held }) => [held.origin, held])).values()];
    let first = starts[0];
    for (const other of starts.slice(1)) if (await isBefore(other.start, first.start)) first = other;
    for (const other of starts)
      if (other !== first && !(await isBefore(first.start, other.start))) return { holders, choices: pagesOf(all) };
    const last = all.filter(({ held }) => held.origin === first.origin);
    const stayed = last.filter(({ cameBack, waits }) => !waits && !cameBack);
    const [one, ...others] = last.length > 1 ? stayed : last;
    return { holders, ...(one && !others.length ? { original: one.page } : { choices: pagesOf(all) }) };
  } catch (error) {
    if (!(error instanceof HistoryLimit)) throw error;
    return { holders, choices: pagesOf(left), isCut: true };
  }
}

const ID_VALUE = /((?:"|&quot;)@id(?:"|&quot;)\s*:\s*(?:"|&quot;))([^"&]+)/g;

const entryIds = (json, props = '') => {
  try {
    return entryIdsOf(JSON.parse(json ?? unescape(props)));
  } catch {
    return [];
  }
};

/**
 * A page file with a new ID for each one in `copied`, and for each block after the first with the same ID. The entries of such a block
 * get new ones too. Nothing else in the file changes.
 *
 * @param {string} text @param {Set<string>} copied @param {(key: string) => string} newId
 */
function withNewIds(text, copied, newId) {
  const page = writtenId(text);
  const times = new Map([[page, 1]]);
  const newIds = new Map([...copied].map((id) => [id, newId(id)]));
  const withIds = (json, ids) => json.replace(ID_VALUE, (written, open, id) => (ids.has(id) ? open + ids.get(id) : written));
  const file = text.replace(PAGE_BLOCK, (written, id, json, _type, props) => {
    const time = (times.get(id) ?? 0) + 1;
    if (id) times.set(id, time);
    const own = id && time > 1 ? newId(`${id}#${time}`) : newIds.get(id);
    const place = id ? own : newIds.get(page);
    const entries = place ? entryIds(json, props) : [];
    const ids = new Map([...newIds, ...entries.map((entry) => [entry, newId(`${place}:${entry}`)])]);
    if (!id) return withIds(written, ids);
    const open = written.slice(0, written.indexOf('\n'));
    return (own ? open.replace(`{#${id}}`, () => `{#${own}}`) : open) + withIds(written.slice(open.length), ids);
  });
  return newIds.has(page) ? withPageId(file, newIds.get(page)) : file;
}

const withoutIds = (text) => {
  const own = writtenIds(text);
  const file = text.replace(PAGE_BLOCK, (written, _id, json, _type, props) => {
    const entries = entryIds(json, props);
    const blank = (_written, open, id) => open + (entries.includes(id) ? '' : own.includes(id) ? `#${own.indexOf(id)}` : id);
    return written.replace(SECTION_LINE, ':::block\n').replace(ID_VALUE, blank);
  });
  return withPageId(file, 'page');
};

/** Whether two versions of a page file differ in nothing but the IDs of the page, its blocks and their entries, as they do when a copy
 * got its own after someone opened it. @param {string} opened @param {string} now */
export const differsOnlyInIds = (opened, now) =>
  typeof opened === 'string' && typeof now === 'string' && withoutIds(opened) === withoutIds(now);

/**
 * Gives a copied page file and its blocks IDs of their own, in one commit, so that no two pages hold the same ID and no page holds a
 * block's twice. The page that held an ID first keeps it, and the copy gets new ones, the same however often this runs. `unclear` has
 * the pages of each ID the commits can't tell about: they keep it until a person has named the original. When a `HistoryLimit`
 * stops it, the copies it was sure of are repaired, and `isDone` is false: the next repair takes the others. When it was sure of none,
 * the pages it stopped at are in `unclear`. While the same pages share an ID, `known` has the answer.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read' | 'changesOf' | 'pagesAt' | 'commit'>} files
 * @param {{ original?: string, choices?: string[], known?: { shared: string, unclear: string[][] } }} [options]
 * original: the path of the page a person named among the `choices`; known: what an earlier repair answered that changed nothing
 * @returns {Promise<{ repaired: string[], shared: string, unclear: string[][], isDone: boolean }>} repaired: the paths of
 * the files that changed; shared: the pages that share each ID
 */
export async function repairCopies(files, { original, choices, known } = {}) {
  const { pages } = await readPages(files);
  const versions = pages.flatMap((page) =>
    [[page.path, page.text], ...Object.entries(page.drafts).map(([id, text]) => [draftPath(page.path, id), text])]
      .filter(([, text]) => text)
      .map(([path, text]) => ({ page: page.path, path, text, ids: writtenIds(text) })),
  );
  const holders = new Map();
  for (const version of versions)
    for (const id of version.ids) {
      if (!holders.has(id)) holders.set(id, new Map());
      if (!holders.get(id).has(version.page)) holders.get(id).set(version.page, version.path);
    }

  const isRepeated = ({ ids }) => new Set(ids).size < ids.length;
  if ([...holders.values()].every(({ size }) => size === 1) && !versions.some(isRepeated))
    return { repaired: [], shared: '[]', unclear: [], isDone: true };

  const time = timeline(files);
  const copied = new Map(pages.map(({ path }) => [path, new Set()]));
  const shared = JSON.stringify([...holders].filter(([, places]) => places.size > 1).map(([id, places]) => [id, ...places.values()]));
  const isKnown = !original && shared === known?.shared;
  const unclear = new Map(isKnown ? known.unclear.map((choices) => [choices.join('\n'), choices]) : []);
  let cut;
  for (const id of isKnown ? [] : new Set([...versions.flatMap(({ text }) => writtenId(text) ?? []), ...holders.keys()])) {
    const places = new Map([...holders.get(id)].filter(([page]) => !copied.get(page).has(id)));
    if (places.size < 2) continue;
    const found = await originalOf(id, places, time);
    const isAnswered = found.choices?.includes(original) && found.choices.join('\n') === choices.join('\n');
    const keeps = found.original ?? (isAnswered ? original : undefined);
    for (const { page, isOut, sources, held } of found.holders) {
      if (keeps ? page === keeps : !isOut) continue;
      copied.get(page).add(id);
      for (const other of held?.along ?? [])
        if (sources.some((source) => holders.get(other)?.has(source.page))) copied.get(page).add(other);
    }
    if (keeps) continue;
    if (found.isCut) cut ??= found.choices;
    else unclear.set(found.choices.join('\n'), found.choices);
  }

  const make = idMaker(new Set(holders.keys()));
  const changes = versions.flatMap((version) => {
    const { page, path, text } = version;
    if (!copied.get(page).size && !isRepeated(version)) return [];
    const repaired = withNewIds(text, copied.get(page), (key) => make(`${page}:${key}`));
    return repaired === text ? [] : [{ path, text: repaired }];
  });
  if (changes.length) await files.commit('Give copied pages IDs of their own', changes);
  else if (cut) unclear.set(cut.join('\n'), cut);
  return { repaired: changes.map(({ path }) => path), shared, unclear: [...unclear.values()], isDone: !cut };
}
