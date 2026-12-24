import { gatewayStorage } from '../gateway/storage.mjs';
import { d1Connection } from './connection.mjs';
import { openStorage } from './storage.mjs';

const NO_DATABASE = {
  get: async () => ({ ok: true, value: null }),
  list: async () => ({ ok: true, value: [] }),
  urls: async () => ({ ok: true, value: [] }),
};

/**
 * The gateway's reads (`get`, `list`, `urls`) on a D1 binding that is looked up when a read is made. `binding` returns the D1 binding,
 * or nothing when the site has none, and the reads then find nothing. A binding that can't be looked up (during the build, in
 * Node) is asked again on the next read.
 *
 * @param {() => Promise<any>} binding
 */
export function lazyGateway(binding) {
  /** @type {Promise<Pick<ReturnType<typeof gatewayStorage>, 'get' | 'list' | 'urls'>> | undefined} */
  let opened;
  const open = async () => {
    const database = await binding();
    return database ? gatewayStorage(openStorage(d1Connection(database))) : NO_DATABASE;
  };
  const read =
    (/** @type {'get' | 'list' | 'urls'} */ operation) =>
    async (/** @type {any[]} */ ...args) => {
      opened ??= open().catch((error) => {
        opened = undefined;
        throw error;
      });
      return (await opened)[operation](.../** @type {[any, any]} */ (args));
    };
  return { get: read('get'), list: read('list'), urls: read('urls') };
}
