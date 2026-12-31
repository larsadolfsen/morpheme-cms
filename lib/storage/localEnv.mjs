import { sqliteConnection } from './connection.mjs';
import { siteFile } from './site.mjs';

/** What a host gives the site, when the site runs on a computer: its database is the SQLite file. */
export const env = { CONTENT: sqliteConnection(siteFile(process.cwd())) };
