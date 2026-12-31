import { sqliteConnection } from './connection.mjs';
import { siteFile } from './site.mjs';

/** @type {{ CONTENT: import('./connection.mjs').Connection }} */
export const env = { CONTENT: sqliteConnection(siteFile(process.cwd())) };
