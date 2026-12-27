import { isConsentCategory } from './cookieCategories.mjs';

/** @typedef {import('./appManifest.mjs').AppManifest} AppManifest
 * @typedef {import('./appManifest.mjs').AppCookieDecl} AppCookieDecl
 * @typedef {import('./cookieCategories.mjs').ConsentCategory} ConsentCategory
 * @typedef {{ page?: unknown, screens?: unknown, tabs?: unknown, notifications?: unknown,
 *   settings?: { changedTo?: unknown }, kinds?: Record<string, { draw?: unknown }> }} AppDefinitionCode
 *   The parts of an app's definition that are code, from its editor.ts.
 * @typedef {{ name?: string, provider?: string, purpose: string, duration?: string, category?: string }} AppCookieLine
 * @typedef {{ label: string, publisher: string, license: string, thirdParty: { name: string, license: string, url: string }[],
 *   icon: string, hint: string, version: string, description?: string, category?: string, keywords?: string[],
 *   releaseNotes?: Record<string, string>, screenshots?: { label: string, shows: string, values?: Record<string, unknown> }[],
 *   settings?: { fields: unknown[], values: Record<string, unknown>, example?: Record<string, unknown>, changedTo?: unknown },
 *   lists?: unknown[], kinds?: Record<string, Record<string, unknown>>, cookieList?: AppCookieLine[],
 *   texts?: Record<string, unknown>,
 *   page?: unknown, screens?: unknown, tabs?: unknown, notifications?: unknown, mediaProviders?: { id: string, label: string, icon: string }[] }} AppDefinitionData
 *   An app's definition without React parts: the code parts are there as `editor` gave them, the icons are names. */

/** @template {{ secret?: unknown }} F @param {F[]} [fields] @returns {F[]} */
export const formFields = (fields = []) => fields.filter((field) => field.secret !== true);

/** @template {{ secret?: unknown }} F @param {F[]} [fields] @returns {F[]} */
export const secretFields = (fields = []) => fields.filter((field) => field.secret === true);

/** @param {string} name @param {{ auth: string } | undefined} mcp */
export const isMcpToken = (name, mcp) => name === 'token' && mcp?.auth === 'token';

/** The categories the cookie banner asks about for every cookie an app lists: each once, in the order the app lists its
 * cookies. A necessary cookie is set without asking, so it adds none.
 * @param {{ category?: string }[]} [cookies] @returns {ConsentCategory[]} */
export function consentCategoriesOf(cookies = []) {
  return [...new Set(cookies.map((c) => c.category).filter(isConsentCategory))];
}

/** The definition of a contract 4 app, from its app.json (data), the code parts of its editor.ts and its texts.json.
 * @param {AppManifest} manifest
 * @param {Partial<AppDefinitionCode> | undefined} editor
 * @param {Record<string, unknown> | undefined} texts
 * @returns {AppDefinitionData} */
export function definitionOf(manifest, editor, texts) {
  const {
    name,
    description,
    morpheme,
    applicationCategory,
    screenshot,
    csp,
    reads,
    hooks,
    afterBuild,
    cookies,
    settings,
    kinds,
    thirdParty,
    mediaProviders,
    ...data
  } = manifest;
  /** @type {AppDefinitionData} */
  const definition = { ...data, label: name, hint: description, thirdParty: thirdParty ?? [] };
  if (applicationCategory) definition.category = applicationCategory;
  if (screenshot) definition.screenshots = screenshot.map(({ contentUrl, caption, ...shot }) => ({ ...shot, label: caption }));

  if (settings) {
    const changedTo = editor?.settings?.changedTo;
    definition.settings = changedTo === undefined ? { ...settings } : { ...settings, changedTo };
  }
  if (kinds) {
    definition.kinds = Object.fromEntries(
      Object.entries(kinds).map(([list, kind]) => {
        const draw = editor?.kinds?.[list]?.draw;
        return [list, draw === undefined ? { ...kind } : { ...kind, draw }];
      }),
    );
  }
  if (mediaProviders?.length) definition.mediaProviders = mediaProviders.map(({ id, label, icon }) => ({ id, label, icon }));
  if (cookies?.length) {
    definition.cookieList = cookies.map(({ name, provider, purpose, duration, category }) => ({
      name,
      provider,
      purpose,
      duration,
      category,
    }));
  }

  for (const key of /** @type {const} */ (['page', 'screens', 'tabs', 'slots', 'notifications'])) {
    if (editor?.[key] !== undefined) definition[key] = editor[key];
  }
  if (texts !== undefined) definition.texts = texts;
  return definition;
}
