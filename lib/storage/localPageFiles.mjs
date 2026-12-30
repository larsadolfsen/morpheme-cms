import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { POSTS, PAGES, isDataFilePath, isPageFilePath } from './pagePaths.mjs';

/** @param {string} root @param {string} folder @returns {Promise<string[]>} */
const walk = async (root, folder) => {
  const entries = await readdir(join(root, folder), { withFileTypes: true }).catch(() => []);
  const found = await Promise.all(
    entries.map((entry) => (entry.isDirectory() ? walk(root, `${folder}${entry.name}/`) : [`${folder}${entry.name}`])),
  );
  return found.flat();
};

const readOnly = () => {
  throw new Error('A site reads its page files here and never changes them');
};

const NOTHING_TO_CHANGE = {
  commit: readOnly,
  history: readOnly,
  versionText: readOnly,
  removed: async () => new Map(),
  changesOf: readOnly,
  pagesAt: readOnly,
  textOf: readOnly,
  repairCopies: readOnly,
};

/**
 * The page files of a site's folder as the GitHub provider reads them, for the build: the live page and post files under
 * `src/content`, read once and kept for the rest of the build. It has no waiting versions, history or deleted files, and it changes
 * nothing.
 *
 * @param {string} root
 */
export function localPageFiles(root) {
  /** @type {Map<string, Promise<string>>} */
  const texts = new Map();
  /** @type {Promise<string[]> | undefined} */
  let listed;
  return {
    list: () =>
      (listed ??= Promise.all([PAGES, POSTS].map((folder) => walk(root, folder))).then((found) => found.flat().filter(isPageFilePath))),
    async read(/** @type {string[]} */ paths) {
      const found = paths.map((path) => {
        if (!texts.has(path)) texts.set(path, readFile(join(root, path), 'utf8'));
        return /** @type {Promise<string>} */ (texts.get(path)).then((text) => /** @type {[string, string]} */ ([path, text]));
      });
      return new Map(await Promise.all(found));
    },
    ...NOTHING_TO_CHANGE,
  };
}

/**
 * The same page files, and data files, as a Worker carries them: the loaders of `import.meta.glob` with `?raw`, by their path from the site's root.
 *
 * @param {Record<string, () => Promise<string>>} loaders
 */
export function bundledPageFiles(loaders) {
  return {
    list: async () =>
      Object.keys(loaders)
        .map((path) => path.slice(1))
        .filter((path) => isPageFilePath(path) || isDataFilePath(path)),
    read: async (/** @type {string[]} */ paths) =>
      new Map(await Promise.all(paths.map(async (path) => /** @type {[string, string]} */ ([path, await loaders[`/${path}`]()])))),
    ...NOTHING_TO_CHANGE,
  };
}
