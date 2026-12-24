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
