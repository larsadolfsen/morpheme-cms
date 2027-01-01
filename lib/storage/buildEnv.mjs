import { sqliteConnection } from './connection.mjs';
import { buildFile } from './site.mjs';

const connection = sqliteConnection(buildFile(process.cwd()));
process.prependOnceListener('exit', () => connection.close());

/** @type {{ CONTENT: import('./connection.mjs').Connection }} */
export const env = { CONTENT: connection };
