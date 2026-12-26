import { ITEM_ID } from './storeEntries.mjs';

/** The id of an app from the path of a file in its folder ("/src/apps/mailchimp/index.ts": "mailchimp",
 * also ".../apps/mailchimp/popups/View.tsx"). @param {string} path */
export const appIdOf = (path) => path.split('/apps/')[1].split('/')[0];

/** A block's name from the path of a file in its folder: the folder for one of Morpheme's, `<app>/<folder>` for an app's. @param {string} path */
export const blockNameOf = (path) => {
  const folder = /** @type {string} */ (path.split('/').at(-2));
  return path.includes('/apps/') ? `${appIdOf(path)}/${folder}` : folder;
};

/** The attribute selector of an app's scope. @param {string} id */
export const scopeAttr = (id) => `[data-mo-app="${id}"]`;

/** The permanent ID of an app, which its settings follow: the folder name of an app from the store, else `identifier` in its app.json.
 * @param {string} folder @param {{ identifier?: unknown } | null | undefined} manifest @returns {string} */
export const identifierOf = (folder, manifest) =>
  !ITEM_ID.test(folder) && typeof manifest?.identifier === 'string' ? manifest.identifier : folder;

/** What is saved per permanent ID, by the folder name of each app instead.
 * @template T @param {Record<string, T>} saved @param {Record<string, { identifier?: unknown }>} manifests by folder @returns {Record<string, T>} */
export function byFolder(saved, manifests) {
  const folders = new Map(Object.entries(manifests).map(([folder, manifest]) => [identifierOf(folder, manifest), folder]));
  return Object.fromEntries(Object.entries(saved).map(([identifier, values]) => [folders.get(identifier) ?? identifier, values]));
}
