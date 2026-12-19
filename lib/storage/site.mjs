import { join } from 'node:path';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { openStorage } from './storage.mjs';

/** The content database of the site in `folder`: the SQLite file `morpheme dev` uses.
 * @param {string} folder */
export function openSiteStorage(folder) {
  const file = join(folder, '.morpheme', 'site.sqlite');
  const storage = openStorage(sqliteConnection(file));
  return { file, storage, gateway: gatewayStorage(storage) };
}
