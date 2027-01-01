import { rmSync } from 'node:fs';
import { sqliteConnection } from './connection.mjs';
import { openStorage, PRIVATE_FIELDS, PRIVATE_TYPES } from './storage.mjs';

const NO_TABLES = /no such table: rows\b/;
const IS_SET_UP = 'SELECT id FROM rows LIMIT 1';
const quoted = (value) => `'${value}'`;
const withoutPrivate = `CASE type ${Object.entries(PRIVATE_FIELDS)
  .map(([type, fields]) => `WHEN ${quoted(type)} THEN json_remove(published, ${fields.map((field) => quoted(`$.${field}`)).join(', ')})`)
  .join(' ')} ELSE published END`;
const addressesOf = (column) => `'url', json_extract(${column}, '$.url'), 'previousUrls', json_extract(${column}, '$.previousUrls')`;

/** What is copied of each table. A row that isn't published keeps only its addresses, so no content file is shown there. */
const COPIED = {
  rows: `SELECT id, type, url, status, date_published, date_modified,
      json_object('@id', id, '@type', type, 'componentType', json_extract(data, '$.componentType'), ${addressesOf('data')}) AS data,
      CASE WHEN status = 'Published' THEN ${withoutPrivate}
        WHEN published IS NOT NULL THEN json_object(${addressesOf('published')}) END AS published
    FROM rows WHERE type NOT IN (${[...PRIVATE_TYPES].map(quoted).join(', ')})`,
  redirects: 'SELECT * FROM redirects',
  publications: "SELECT id, row_id, operation, MAX(start_time) AS start_time FROM publications WHERE operation = 'publish' GROUP BY row_id",
  revisions:
    "SELECT id, row_id, saved_at, saved_by, '{}' AS data FROM (SELECT *, MIN(IFNULL(saved_by GLOB 'app:*', 0)) FROM revisions GROUP BY row_id)",
};

/** @typedef {(statements: string[]) => Promise<Record<string, any>[][] | null>} Ask the rows each statement finds, or `null` when there is
 * no database yet */

/** @param {string} file @returns {Ask} */
export const askFile = (file) => async (statements) => {
  const connection = sqliteConnection(file);
  try {
    return await Promise.all(statements.map((sql) => connection.run(sql)));
  } finally {
    connection.close?.();
  }
};

/**
 * Copies what the pages are drawn from to a new SQLite file. A database that isn't set up yet gives an empty copy, and any other
 * failure throws.
 * @param {Ask} ask @param {string} file @param {string} before a statement to ask before the content is read
 * @returns {Promise<Record<string, any>[] | null>} the rows `before` finds, or `null` when the database isn't set up
 */
export async function copyContent(ask, file, before) {
  const [, asked, ...found] = (await ask([IS_SET_UP, before, ...Object.values(COPIED)]).catch((error) => {
    if (NO_TABLES.test(error.message)) return null;
    throw error;
  })) ?? [null, null];
  rmSync(file, { force: true });
  const connection = sqliteConnection(file);
  try {
    await openStorage(connection).setup();
    await connection.batch(
      Object.keys(COPIED).flatMap((table, i) =>
        (found[i] ?? []).map((row) => {
          const columns = Object.keys(row);
          const sql = `INSERT OR REPLACE INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
          return { sql, args: Object.values(row) };
        }),
      ),
    );
  } finally {
    connection.close?.();
  }
  return asked;
}
