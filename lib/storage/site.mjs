import { join } from 'node:path';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { openStorage } from './storage.mjs';

/** @param {string} folder */
export function openSiteStorage(folder) {
  const file = join(folder, '.morpheme', 'site.sqlite');
  const storage = openStorage(sqliteConnection(file));
  return { file, storage, gateway: { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) } };
}
