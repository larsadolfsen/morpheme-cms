import { categoryOf } from './cookieCategories.mjs';

/** @typedef {import('./appManifest.mjs').AppManifest} AppManifest
 * @typedef {import('./appManifest.mjs').AppCookieDecl} AppCookieDecl */

/** The cookies an app sets with its settings as they are: those with a `when` only while that setting has a value.
 * @param {AppManifest} manifest @param {Record<string, unknown>} values @returns {AppCookieDecl[]} */
export function cookiesFor(manifest, values) {
  const filled = (/** @type {unknown} */ v) =>
    !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && v.length === 0));
  return (manifest.cookies ?? []).filter((c) => !c.when || filled(values?.[c.when.setting]));
}

/** The cookies in the app.json among the files of an app.
 * @param {{ path: string, content: string | Uint8Array }[]} files @returns {Omit<AppCookieDecl, 'when'>[]} */
export function cookiesInFiles(files) {
  const content = files.find((f) => f.path === 'app.json')?.content;
  try {
    const { cookies } = JSON.parse(typeof content === 'string' ? content : new TextDecoder().decode(content));
    return Array.isArray(cookies) ? cookies : [];
  } catch {
    return [];
  }
}

/** @typedef {{ name?: string, provider?: string }} CookieName
 * @typedef {CookieName & { purpose?: string, duration?: string, category?: string }} CookieFacts */

/** What the cookie list needs when an app lists `cookies`, none when it's removed. A cookie the app lets go of goes to another
 * installed app that lists it, and one the app already has in the list gets what the app now says about it.
 * @template {CookieFacts} Cookie @template {{ entry: CookieFacts & { app?: string } }} Item
 * @param {string} app @param {Cookie[]} cookies @param {Item[]} list @param {{ id: string, cookies: CookieName[] }[]} others
 * @returns {{ removed: Item[], moved: { item: Item, app: string }[], updated: { item: Item, cookie: Cookie }[], added: Cookie[] }} */
export function cookieListPlan(app, cookies, list, others) {
  const same = (/** @type {CookieName} */ a, /** @type {CookieName} */ b) => a.name === b.name && (a.provider ?? '') === (b.provider ?? '');
  const isIn = (/** @type {CookieName[]} */ all, /** @type {CookieName} */ c) => all.some((o) => same(o, c));
  const differs = (/** @type {CookieFacts} */ a, /** @type {CookieFacts} */ b) =>
    (a.purpose ?? '') !== (b.purpose ?? '') || (a.duration ?? '') !== (b.duration ?? '') || categoryOf(a) !== categoryOf(b);
  const entries = list.map(({ entry }) => entry);
  const released = list.filter(({ entry }) => entry.app === app && !isIn(cookies, entry));
  const next = released.map((item) => ({ item, app: others.find((o) => isIn(o.cookies, item.entry))?.id }));
  return {
    removed: next.filter((n) => !n.app).map((n) => n.item),
    moved: next.flatMap((n) => (n.app ? [{ item: n.item, app: n.app }] : [])),
    updated: list.flatMap((item) => {
      const cookie = item.entry.app === app && cookies.find((c) => same(c, item.entry));
      return cookie && differs(item.entry, cookie) ? [{ item, cookie }] : [];
    }),
    added: cookies.filter((c) => !isIn(entries, c)),
  };
}
