import { draftPath, isVersionId, WAITING } from './versions.mjs';

export const MAX_BYTES = 1024 * 1024;
export const IDLE_MS = 24 * 60 * 60 * 1000;
export const EXPIRE_MS = 30 * 24 * 60 * 60 * 1000;
export const PREFIX = 'autosave';

/** Whether a page file's path is allowed: a markdown file in src/content/, no `..`. @param {unknown} path */
export function isPagePath(path) {
  if (typeof path !== 'string' || path.length > 500 || path.includes('\\') || path.split('/').includes('..')) return false;
  try {
    draftPath(path);
    return true;
  } catch {
    return false;
  }
}

/** Whether a path is a list's definition (`<folder>/<id>/_list.json`, lib/ownListDraft.mjs): the waiting version of a list the owner is making is kept
 * under it. Kept and given back like a page's, but never moved to git by the Worker (the editor commits it with the final `Save`). @param {unknown} path */
export function isListDraftPath(path) {
  if (typeof path !== 'string' || path.length > 500 || path.includes('\\') || path.split('/').includes('..')) return false;
  return /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)+\/[A-Za-z0-9_-]+\/_list\.json$/.test(path);
}

/** Whether the Worker keeps an autosave for this path: a page file or a list's definition. @param {unknown} path */
export const isAutosavePath = (path) => isPagePath(path) || isListDraftPath(path);

/** The key of an autosave in R2 under a site's own prefix (`<owner>/<repo>`): `<site>/autosave/<page path>/<version id>`.
 * Throws for a path or an id that is not allowed. @param {string} site @param {string} path @param {string} [id] */
export function autosaveKey(site, path, id = WAITING) {
  if (!isAutosavePath(path)) throw new Error(`Not a page file: ${path}`);
  if (!isVersionId(id)) throw new Error(`Not a version id: ${id}`);
  return `${site}/${PREFIX}/${path}/${id}`;
}

/** The page file and version id of a key made by `autosaveKey`, or null. @param {string} site @param {string} key */
export function parseKey(site, key) {
  const start = `${site}/${PREFIX}/`;
  if (!key.startsWith(start)) return null;
  const rest = key.slice(start.length);
  const slash = rest.lastIndexOf('/');
  const path = rest.slice(0, slash);
  const id = rest.slice(slash + 1);
  return slash > 0 && isAutosavePath(path) && isVersionId(id) ? { path, id } : null;
}

/** The size of a text in bytes. @param {string} text */
export const byteLength = (text) => new TextEncoder().encode(text).length;

/** What the Worker does with an autosave that was saved at `savedAt`: keep it, move it to git (idle), or delete it (expired, and not moved).
 * @param {number} savedAt @param {number} now @param {boolean} canFlush whether the Worker can save to git @returns {'keep' | 'flush' | 'delete'} */
export function sweepAction(savedAt, now, canFlush) {
  const age = now - savedAt;
  if (age >= EXPIRE_MS) return 'delete';
  return age >= IDLE_MS && canFlush ? 'flush' : 'keep';
}
