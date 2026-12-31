import { sqliteConnection } from './connection.mjs';
import { siteFile } from './site.mjs';

/** @type {{ CONTENT: import('./connection.mjs').Connection }} */
export const env = { CONTENT: sqliteConnection(siteFile(process.cwd())) };

/** The Worker's entrypoints. No page is kept on your own computer, so there is nothing to clear. */
export const exports = { DrawnPages: { purge: async () => ({ success: true }) } };
