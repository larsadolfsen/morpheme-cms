/** @typedef {import('./appManifest.mjs').AppManifest} AppManifest
 * @typedef {import('./appManifest.mjs').AppCookieDecl} AppCookieDecl */

/** The cookies an app sets with its settings as they are: those with a `when` only while that setting has a value.
 * @param {AppManifest} manifest @param {Record<string, unknown>} values @returns {AppCookieDecl[]} */
export function cookiesFor(manifest, values) {
  const filled = (/** @type {unknown} */ v) =>
    !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && v.length === 0));
  return (manifest.cookies ?? []).filter((c) => !c.when || filled(values?.[c.when.setting]));
}

/** The cookies the files of an app list: those in its app.json, or in the cookies.json of an older app.
 * @param {{ path: string, content: string | Uint8Array }[]} files @returns {Omit<AppCookieDecl, 'when'>[]} */
export function cookiesInFiles(files) {
  const read = (/** @type {string} */ path) => {
    const content = files.find((f) => f.path === path)?.content;
    try {
      return content && JSON.parse(typeof content === 'string' ? content : new TextDecoder().decode(content));
    } catch {
      return undefined;
    }
  };
  const list = read('app.json')?.cookies ?? read('cookies.json');
  return Array.isArray(list) ? list : [];
}
