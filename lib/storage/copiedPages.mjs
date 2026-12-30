import { unescape } from '../blocks.mjs';
import { DRAFTS, draftPath, pageOf } from '../versions.mjs';
import { idMaker, writtenId } from './markdownImport.mjs';
import { entryIdsOf, PAGE_BLOCK, SECTION_LINE } from './pageFileBlocks.mjs';
import { readPages, withPageId, writtenIds } from './pageFileIds.mjs';

/** @typedef {{ page: string, kind: 'first' | 'copy' | 'unclear', since: number }} Held kind: how the page came to hold an ID */

/**
 * How a page's file came to hold an ID, read from the repository's commits: a page that was renamed, published, or restored had it
 * all along, and one that got it while another page already had it is a copy.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'changesOf' | 'pagesAt'>} files
 */
function timeline(files) {
  const read = new Map();
  const changeAt = async (path, from, place) => {
    const key = `${from ?? ''}:${path}`;
    if (!read.has(key)) read.set(key, { found: [], next: files.changesOf(path, from) });
    const { found, next } = read.get(key);
    while (found.length <= place) {
      const { value, done } = await next.next();
      if (done) return found[place];
      found.push({ ...value, ids: new Set(writtenIds(value.text ?? '')) });
    }
    return found[place];
  };

  const commits = new Map();
  const pagesAt = async (commit) => {
    const texts = await files.pagesAt(commit);
    const lives = [...texts.keys()].filter((path) => !path.startsWith(`${DRAFTS}/`));
    return [...texts].map(([path, text]) => ({ path, page: pageOf(path, lives)?.path ?? path, ids: new Set(writtenIds(text)) }));
  };
  const holdersAt = async (commit, id) => {
    if (!commits.has(commit)) commits.set(commit, pagesAt(commit));
    return (await commits.get(commit)).filter(({ ids }) => ids.has(id));
  };

  return async function heldBy(page, path, id, from) {
    let place = 0;
    let start;
    let change = await changeAt(path, from, place);
    while (change?.ids.has(id)) {
      start = change;
      change = await changeAt(path, from, (place += 1));
    }
    if (!start) return { page, kind: 'unclear', since: 0 };
    const goOn = (at, commit) => heldBy(page, at, id, commit);

    const before = [];
    for (const parent of start.parents) for (const holder of await holdersAt(parent, id)) before.push({ ...holder, commit: parent });
    const now = await holdersAt(start.id, id);
    const own = now.find((holder) => holder.path === path)?.page;
    const version = before.find((holder) => holder.path === path) ?? before.find((holder) => holder.page === own);
    if (version) return goOn(version.path, version.commit);

    const pagesOf = (holders) => [...new Set(holders.map((holder) => holder.page))];
    const left = pagesOf(before).filter((each) => !pagesOf(now).includes(each));
    const came = pagesOf(now).filter((each) => !pagesOf(before).includes(each));
    if (left.length === 1 && came.length === 1) {
      const moved = before.find((holder) => holder.page === left[0]);
      return goOn(moved.path, moved.commit);
    }

    while (change && !change.ids.has(id)) change = await changeAt(path, from, (place += 1));
    if (change) return goOn(path, change.id);

    const kind = left.length ? 'unclear' : before.length ? 'copy' : 'first';
    return { page, kind, since: Date.parse(start.savedAt) };
  };
}

/** The page that keeps an ID several pages hold, or the pages a person has to choose between. @param {Held[]} held */
function originalOf(held) {
  const own = held.filter(({ kind }) => kind !== 'copy');
  const [first, second] = (own.length ? own : held).sort((a, b) => a.since - b.since || (a.page < b.page ? -1 : 1));
  const isClear = !own.some(({ kind }) => kind === 'unclear') && first.since !== second?.since;
  return !second || isClear ? { original: first.page } : { choices: (own.length ? own : held).map(({ page }) => page).sort() };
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
  const blocks = new Map([...copied].filter((id) => id !== page).map((id) => [id, newId(id)]));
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
 * the pages of each ID the commits can't tell about: they keep it until a person has named the original.
 *
 * @param {Pick<import('./githubProvider.mjs').PageFiles, 'list' | 'read' | 'changesOf' | 'pagesAt' | 'commit'>} files
 * @param {{ original?: string }} [answer] original: the path of the page a person named
 * @returns {Promise<{ repaired: string[], unclear: string[][] }>} repaired: the paths of the files that changed
 */
export async function repairCopies(files, { original } = {}) {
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

  const heldBy = timeline(files);
  const copied = new Map(pages.map(({ path }) => [path, new Set()]));
  const unclear = new Map();
  for (const [id, places] of holders) {
    if (places.size < 2) continue;
    const held = await Promise.all([...places].map(([page, path]) => heldBy(page, path, id)));
    const found = originalOf(held);
    const keeps = found.original ?? found.choices.find((page) => page === original);
    if (keeps) for (const page of places.keys()) if (page !== keeps) copied.get(page).add(id);
    if (!keeps) unclear.set(found.choices.join('\n'), found.choices);
  }

  const make = idMaker(new Set(holders.keys()));
  const changes = versions.flatMap(({ page, path, text, ids }) => {
    if (!copied.get(page).size && new Set(ids).size === ids.length) return [];
    const repaired = withNewIds(text, copied.get(page), (key) => make(`${page}:${key}`));
    return repaired === text ? [] : [{ path, text: repaired }];
  });
  if (changes.length) await files.commit('Give copied pages IDs of their own', changes);
  return { repaired: changes.map(({ path }) => path), unclear: [...unclear.values()] };
}
