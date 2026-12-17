import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * @typedef {{ sql: string, args?: unknown[] }} Statement
 * @typedef {{
 *   dialect: 'sqlite',
 *   run: (sql: string, args?: unknown[]) => Promise<Record<string, any>[]>,
 *   batch: (statements: Statement[]) => Promise<void>,
 *   close?: () => void,
 * }} Connection
 */

/** A connection to a SQLite file, or to `:memory:`. A batch is one transaction.
 * @param {string} file @returns {Connection} */
export function sqliteConnection(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  return {
    dialect: 'sqlite',
    async run(sql, args = []) {
      return db.prepare(sql).all(...args);
    },
    async batch(statements) {
      db.exec('BEGIN');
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

/** A connection to a D1 database binding, whose `batch()` is one transaction.
 * @param {{ prepare: (sql: string) => { bind: (...args: unknown[]) => any }, batch: (statements: any[]) => Promise<unknown> }} binding
 * @returns {Connection} */
export function d1Connection(binding) {
  const prepared = ({ sql, args = [] }) => binding.prepare(sql).bind(...args);
  return {
    dialect: 'sqlite',
    async run(sql, args = []) {
      return (await prepared({ sql, args }).all()).results;
    },
    async batch(statements) {
      await binding.batch(statements.map(prepared));
    },
  };
}
