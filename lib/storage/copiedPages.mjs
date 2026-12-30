import { unescape } from '../blocks.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { idMaker, writtenId } from './markdownImport.mjs';
import { entryIdsOf, PAGE_BLOCK, SECTION_LINE } from './pageFileBlocks.mjs';
import { readPages, withPageId, writtenIds } from './pageFileIds.mjs';

/** @typedef {{ kind: 'first' | 'copy' | 'unclear', since: number, before: string[], origin: string, cameBack: boolean }} Held
 * How a page came to hold an ID. before: the files that had it just before; origin: the page and the commit that had it first; cameBack:
 * the page was without it for a while. */

/** The history of the pages can't be read any further now, so the rest waits for the next repair. */
export class HistoryLimit extends Error {}

const isLive = (path) => !path.startsWith(`${DRAFTS}/`);

/**
 * How a page's file came to hold an ID, read back through the repository's commits: a page that was renamed, published, or restored had
 * it all along, and one that got it while another page already had it is a copy. Each step gives the file that had it and when.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'changesOf' | 'pagesAt'>} files @param {() => boolean} mayRead
 */
function timeline(files, mayRead) {
  const read = (call) => {
    if (!mayRead()) throw new HistoryLimit();
    return call();
  };
  const histories = new Map();
  const changeAt = async (path, from, place) => {
    const key = `${from ?? ''}:${path}`;
    if (!histories.has(key)) histories.set(key, { found: [], next: files.changesOf(path, from) });
    const { found, next } = histories.get(key);
    while (found.length <= place) {
      const { value, done } = await read(() => next.next());
      if (done) return found[place];
      found.push({ ...value, ids: new Set(writtenIds(value.text ?? '')) });
    }
    return found[place];
  };

  const commits = new Map();
  const holdersAt = async (commit, id) => {
    if (!commits.has(commit)) {
      const texts = await read(() => files.pagesAt(commit));
      const lives = [...texts.keys()].filter(isLive);
      const pages = [...texts].map(([path, text]) => ({
        path,
        page: pageOf(path, lives)?.path ?? path,
        ids: new Set(writtenIds(text)),
        commit,
      }));
      commits.set(commit, pages);
    }
    return commits.get(commit).filter(({ ids }) => ids.has(id));
  };

  return async function* heldBy(path, id) {
    let from;
    let cameBack = false;
    for (;;) {
      let place = 0;
      let start;
      let change = await changeAt(path, from, place);
      while (change?.ids.has(id)) {
        start = change;
        yield { path, time: Date.parse(change.savedAt), cameBack };
        change = await changeAt(path, from, (place += 1));
      }
      if (!start) return { kind: 'unclear', since: 0, before: [], origin: path, cameBack };

      const before = [];
      for (const parent of start.parents) before.push(...(await holdersAt(parent, id)));
      const now = await holdersAt(start.id, id);
      const own = now.find((holder) => holder.path === path)?.page;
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
        ({ path, commit: from } = was);
        continue;
      }

      while (change && !change.ids.has(id)) change = await changeAt(path, from, (place += 1));
      if (change) {
        from = change.id;
        cameBack = true;
        continue;
      }
      const kind = file.left.length || page.left.length ? 'unclear' : before.length ? 'copy' : 'first';
      return {
        kind,
        since: Date.parse(start.savedAt),
        before: before.map((holder) => holder.path),
        origin: `${start.id}:${own}`,
        cameBack,
      };
    }
  };
}

/**
 * The page that keeps an ID several pages hold, or the pages a person has to choose between. The newest commit is read first, so a page
 * that got the ID from another one is out before the other one's whole history is read, unless the other one was gone after that: either can
 * be the one that goes on.
 *
 * @param {Map<string, string>} places the file of each page that holds the ID @param {(path: string) => AsyncGenerator<{ path: string, time: number, cameBack: boolean }, Held>} heldBy
 */
async function originalOf(places, heldBy) {
  const holders = [...places].map(([page, path]) => ({
    page,
    waits: !isLive(path),
    path,
    time: Infinity,
    cameBack: false,
    steps: heldBy(path),
    held: null,
  }));
  const left = new Set(holders);
  while (left.size > 1) {
    const [next] = [...left].filter(({ held }) => !held).sort((a, b) => b.time - a.time);
    if (!next) break;
    const { value, done } = await next.steps.next();
    if (!done) {
      Object.assign(next, value);
      continue;
    }
    const sources = value.kind === 'copy' ? [...left].filter((other) => other !== next && value.before.includes(other.path)) : [];
    if (sources.some(({ cameBack }) => !cameBack)) left.delete(next);
    else next.held = sources.length ? { ...value, kind: 'unclear' } : value;
  }
  if (left.size === 1) return { original: [...left][0].page };

  const own = [...left].filter(({ held }) => held.kind !== 'copy');
  const all = own.length ? own : [...left];
  const since = Math.min(...all.map(({ held }) => held.since));
  const rank = ({ held, waits }) => Number(held.cameBack) * 2 + Number(waits);
  const [first, second] = all.filter(({ held }) => held.since === since).sort((a, b) => rank(a) - rank(b));
  const isSamePage = all.every(({ held }) => held.since !== since || held.origin === first.held.origin);
  const isClear = !own.some(({ held }) => held.kind === 'unclear') && (!second || (isSamePage && rank(first) < rank(second)));
  return isClear ? { original: first.page } : { choices: all.map(({ page }) => page).sort() };
}

const ID_VALUE = /((?:"|&quot;)@id(?:"|&quot;)\s*:\s*(?:"|&quot;))([^"&]+)/g;

const entryIds = (json) => {
  try {
    return entryIdsOf(JSON.parse(json));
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
  const isCopy = page !== undefined && copied.has(page);
  const times = new Map([[page, 1]]);
  const blocks = new Map([...copied].map((id) => [id, newId(id)]));
  const withIds = (json, ids) => json.replace(ID_VALUE, (written, open, id) => (ids.has(id) ? open + ids.get(id) : written));
  const file = text.replace(PAGE_BLOCK, (written, id, json, _type, props) => {
    const time = (times.get(id) ?? 0) + 1;
    if (id) times.set(id, time);
    const own = id && time > 1 ? newId(`${id}#${time}`) : blocks.get(id);
    const place = id ? own : isCopy && newId(page);
    const entries = place ? entryIds(json ?? unescape(props ?? '')) : [];
    const ids = new Map([...blocks, ...entries.map((entry) => [entry, newId(`${place}:${entry}`)])]);
    if (!id) return withIds(written, ids);
    const open = written.slice(0, written.indexOf('\n'));
    return (own ? open.replace(`{#${id}}`, () => `{#${own}}`) : open) + withIds(written.slice(open.length), ids);
  });
  return isCopy ? withPageId(file, newId(page)) : file;
}

const withoutIds = (text) => {
  const own = writtenIds(text);
  const file = text.replace(PAGE_BLOCK, (written, _id, json, _type, props) => {
    const entries = entryIds(json ?? unescape(props ?? ''));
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
 * the pages of each ID the commits can't tell about: they keep it until a person has named the original. `isDone` is false when
 * `mayReadHistory` stopped it: the IDs it could settle are repaired, and the next repair takes the others.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read' | 'changesOf' | 'pagesAt' | 'commit'>} files
 * @param {{ original?: string, mayReadHistory?: () => boolean }} [options] original: the path of the page a person named
 * @returns {Promise<{ repaired: string[], unclear: string[][], isDone: boolean }>} repaired: the paths of the files that changed
 */
export async function repairCopies(files, { original, mayReadHistory = () => true } = {}) {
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

  const heldBy = timeline(files, mayReadHistory);
  const copied = new Map(pages.map(({ path }) => [path, new Set()]));
  const unclear = new Map();
  let isDone = true;
  for (const [id, places] of holders) {
    if (places.size < 2) continue;
    try {
      const found = await originalOf(places, (path) => heldBy(path, id));
      const keeps = found.original ?? found.choices.find((page) => page === original);
      if (keeps) for (const page of places.keys()) if (page !== keeps) copied.get(page).add(id);
      if (!keeps) unclear.set(found.choices.join('\n'), found.choices);
    } catch (error) {
      if (!(error instanceof HistoryLimit)) throw error;
      isDone = false;
    }
  }

  const make = idMaker(new Set(holders.keys()));
  const changes = versions.flatMap(({ page, path, text, ids }) => {
    if (!copied.get(page).size && new Set(ids).size === ids.length) return [];
    const repaired = withNewIds(text, copied.get(page), (key) => make(`${page}:${key}`));
    return repaired === text ? [] : [{ path, text: repaired }];
  });
  if (changes.length) await files.commit('Give copied pages IDs of their own', changes);
  return { repaired: changes.map(({ path }) => path), unclear: [...unclear.values()], isDone };
}
