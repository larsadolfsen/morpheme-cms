import { join } from 'node:path';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { openStorage } from './storage.mjs';

/** @param {string} folder */
export const siteFile = (folder) => join(folder, '.morpheme', 'site.sqlite');

/** The copy of the site's content that a build draws the pages from. @param {string} folder */
export const buildFile = (folder) => join(folder, '.morpheme', 'build.sqlite');

/** @param {string} folder */
export function openSiteStorage(folder) {
  const file = siteFile(folder);
  const storage = openStorage(sqliteConnection(file));
  return { file, storage, gateway: { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) } };
}
