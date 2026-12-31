import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * @typedef {{ sql: string, args?: unknown[] }} Statement
 * @typedef {{
 *   dialect: 'sqlite',
 *   run: (sql: string, args?: unknown[]) => Promise<Record<string, any>[]>,
 *   batch: (statements: Statement[]) => Promise<void>,
 *   size?: () => number | undefined,
 *   limit?: number,
 *   close?: () => void,
 * }} Connection
 */

/** A connection to a SQLite file, or to `:memory:`. A batch is one transaction.
 * @param {string} file @returns {Connection} */
export function sqliteConnection(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000');
  return {
    dialect: 'sqlite',
    async run(sql, args = []) {
      return db.prepare(sql).all(...args);
    },
    async batch(statements) {
      db.exec('BEGIN IMMEDIATE');
      try {
        for (const { sql, args = [] } of statements) db.prepare(sql).run(...args);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close() {
      db.close();
    },
  };
}

/** D1's free plan: 500 MB for one database (developers.cloudflare.com/d1/platform/limits/). It is the default, so the warning that the
 * database is filling comes early; a site on the paid plan passes its own limit. */
export const D1_FREE_LIMIT = 500_000_000;

/** A connection to a D1 database binding, whose `batch()` is one transaction. `size()` is the `size_after` of the last query.
 * @param {{ prepare: (sql: string) => { bind: (...args: unknown[]) => any }, batch: (statements: any[]) => Promise<unknown> }} binding
 * @param {{ limit?: number }} [options] the database's size limit in bytes
 * @returns {Connection} */
export function d1Connection(binding, { limit = D1_FREE_LIMIT } = {}) {
  const prepared = ({ sql, args = [] }) => binding.prepare(sql).bind(...args);
  let size;
  return {
    dialect: 'sqlite',
    limit,
    size: () => size,
    async run(sql, args = []) {
      const { results, meta } = await prepared({ sql, args }).all();
      size = meta?.size_after ?? size;
      return results;
    },
    async batch(statements) {
      await binding.batch(statements.map(prepared));
    },
  };
}

/** The connection behind what a host gives the site as its database: D1's binding, or a connection that is open already.
 * @param {any} database @returns {Connection} */
export const connectionTo = (database) => ('dialect' in database ? database : d1Connection(database));
