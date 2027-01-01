import { execFile } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { binOf } from '../../scripts/bin.mjs';
import { sqliteConnection } from '../storage/connection.mjs';
import { buildFile, siteFile } from '../storage/site.mjs';
import { openStorage, PRIVATE_FIELDS, PRIVATE_TYPES } from '../storage/storage.mjs';

const RESULT_MAX_BYTES = 128 * 1024 * 1024;
const NOT_SET_UP = /no such table: rows\b|Couldn't find (an auto-provisioned D1 DB|a D1 DB with name or binding)/;
const text = (value) => `'${value}'`;
const PUBLIC = `CASE type ${Object.entries(PRIVATE_FIELDS)
  .map(([type, fields]) => `WHEN ${text(type)} THEN json_remove(published, ${fields.map((field) => text(`$.${field}`)).join(', ')})`)
  .join(' ')} ELSE published END`;
const COPIED = {
  rows: `SELECT id, type, url, status, date_published, date_modified,
      json_object('@id', id, '@type', type, 'componentType', json_extract(data, '$.componentType')) AS data,
      CASE WHEN status = 'Published' THEN ${PUBLIC} END AS published
    FROM rows WHERE type NOT IN (${[...PRIVATE_TYPES].map(text).join(', ')})`,
  redirects: 'SELECT * FROM redirects',
  publications: "SELECT id, row_id, operation, MAX(start_time) AS start_time FROM publications WHERE operation = 'publish' GROUP BY row_id",
  revisions:
    "SELECT id, row_id, saved_at, saved_by, '{}' AS data FROM (SELECT *, MIN(IFNULL(saved_by GLOB 'app:*', 0)) FROM revisions GROUP BY row_id)",
};

/** @typedef {(statements: string[]) => Promise<Record<string, any>[][]>} Ask the rows each statement finds */

/**
 * Copies what the pages are drawn from to a new SQLite file. A database that isn't set up yet gives an empty copy, and any other
 * failure throws.
 * @param {Ask} ask @param {string} file
 */
export async function copyContent(ask, file) {
  const found = await ask(Object.values(COPIED)).catch((error) => {
    if (NOT_SET_UP.test(error.message)) return [];
    throw error;
  });
  rmSync(file, { force: true });
  const connection = sqliteConnection(file);
  await openStorage(connection).setup();
  connection.close?.();
  const db = new DatabaseSync(file);
  db.exec('BEGIN');
  for (const [i, table] of Object.keys(COPIED).entries())
    for (const row of found[i] ?? []) {
      const columns = Object.keys(row);
      db.prepare(`INSERT OR REPLACE INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`).run(
        ...Object.values(row),
      );
    }
  db.exec('COMMIT');
  db.close();
}

/** The database as `wrangler d1` finds it. On Cloudflare the Worker can have another name than in the site's settings, and a database
 * that Cloudflare made is named after the Worker. @param {string} site @param {string} config */
async function databaseOf(site, config) {
  const worker = process.env.WRANGLER_CI_OVERRIDE_NAME;
  if (!worker) return 'CONTENT';
  const { experimental_readRawConfig } = await import(pathToFileURL(createRequire(join(site, 'package.json')).resolve('wrangler')).href);
  const { d1_databases: bindings = [] } = experimental_readRawConfig({ config: join(site, config) }).rawConfig;
  const own = bindings.find(({ binding }) => binding === 'CONTENT');
  return own?.database_id || own?.database_name ? 'CONTENT' : `${worker}-content`;
}

/** Asks the site's D1 database through wrangler, which signs in as the build or the person does. @param {string} site @returns {Ask} */
export const askD1 = (site) => async (statements) => {
  const config = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml'].find((name) => existsSync(join(site, name)));
  const database = await databaseOf(site, config);
  return new Promise((done, fail) => {
    const args = ['d1', 'execute', database, '--remote', '--json', '--config', config, '--command', statements.join('; ')];
    execFile(
      process.execPath,
      [binOf('wrangler', 'wrangler', site), ...args],
      { cwd: site, maxBuffer: RESULT_MAX_BYTES },
      (error, output, log) => {
        const answer = answerIn(output);
        if (Array.isArray(answer)) return done(answer.map(({ results }) => results));
        const { text, notes = [] } = answer?.error ?? {};
        fail(new Error([text ?? (log.trim() || error?.message), ...notes.map((note) => note.text)].join(' ')));
      },
    );
  });
};

const answerIn = (output) => {
  try {
    return JSON.parse(output);
  } catch {
    return undefined;
  }
};

const askFile = (file) => async (statements) => {
  const db = new DatabaseSync(file);
  try {
    return statements.map((sql) => db.prepare(sql).all());
  } finally {
    db.close();
  }
};

/**
 * The content a build draws its pages from, copied to the site's folder: a build that is going to be deployed (`morpheme ci-build`,
 * or any build on Cloudflare) reads the site's database on Cloudflare, and any other build the one on this computer.
 * @param {string} site @param {NodeJS.ProcessEnv} [env] @returns {Promise<'live' | 'local'>} which one it read
 */
export async function contentForBuild(site, env = process.env) {
  const live = Boolean(env.WORKERS_CI || env.MORPHEME_LIVE_CONTENT);
  const local = siteFile(site);
  try {
    await copyContent(live ? askD1(site) : existsSync(local) ? askFile(local) : async () => [], buildFile(site));
  } catch (error) {
    throw new Error(`The site's database could not be read, so the site is not built: ${error.message}`, { cause: error });
  }
  return live ? 'live' : 'local';
}
