import { AsyncLocalStorage } from 'node:async_hooks';

const requests = new AsyncLocalStorage();

/**
 * @template T
 * @param {() => T} run
 * @returns {T}
 */
export const inRequest = (run) => requests.run(new Map(), run);

/**
 * What `make` answers, asked once in a request and kept only for that request. Outside `inRequest` it is asked every time.
 *
 * @template T
 * @param {string} key
 * @param {() => T} make
 * @returns {T}
 */
export function once(key, make) {
  const kept = requests.getStore();
  if (!kept) return make();
  if (!kept.has(key)) kept.set(key, make());
  return kept.get(key);
}

const reads = () => once('reads', () => new Set());

/** Notes the cache tags of what the request read. @param {...string} tags */
export const readTags = (...tags) => {
  const read = reads();
  for (const tag of tags) read.add(tag);
};

/** @returns {string[]} */
export const tagsRead = () => [...reads()];

/** The media records with a size that the request read, by `contentUrl`. @returns {Map<string, Record<string, any>>} */
export const imagesRead = () => once('images', () => new Map());
