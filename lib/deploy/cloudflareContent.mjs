import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { binOf } from '../../scripts/bin.mjs';

const RESULT_MAX_BYTES = 128 * 1024 * 1024;
const NOT_MADE_YET = /Couldn't find (an auto-provisioned D1 DB|a D1 DB with name or binding)/;

/** Whether this is a build on Cloudflare. @param {NodeJS.ProcessEnv} env */
export const buildsHere = (env) => Boolean(env.WORKERS_CI);

/** The database as `wrangler d1` finds it. On Cloudflare the Worker can have another name than in the site's settings, and a database
 * that Cloudflare made is named after the Worker.
 * @param {string} site @param {string} config @param {NodeJS.ProcessEnv} env */
async function databaseOf(site, config, env) {
  const { experimental_readRawConfig } = await import(pathToFileURL(createRequire(join(site, 'package.json')).resolve('wrangler')).href);
  const { d1_databases: bindings = [] } = experimental_readRawConfig({ config: join(site, config) }).rawConfig;
  const own = bindings.find(({ binding }) => binding === 'CONTENT');
  if (!own) throw new Error(`${config} has no CONTENT binding in d1_databases.`);
  const worker = env.WRANGLER_CI_OVERRIDE_NAME;
  return own.database_id || own.database_name || !worker ? 'CONTENT' : `${worker}-content`;
}

const answerIn = (output) => {
  try {
    return JSON.parse(output);
  } catch {
    return undefined;
  }
};

/** Asks the site's D1 database through wrangler, which signs in as the build or the person does.
 * @param {string} site @param {NodeJS.ProcessEnv} env @returns {import('../storage/contentCopy.mjs').Ask} */
export const askD1 = (site, env) => async (statements) => {
  const config = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml'].find((name) => existsSync(join(site, name)));
  const database = await databaseOf(site, config, env);
  return new Promise((done, fail) => {
    const args = ['d1', 'execute', database, '--remote', '--json', '--config', config, '--command', statements.join('; ')];
    execFile(
      process.execPath,
      [binOf('wrangler', 'wrangler', site), ...args],
      { cwd: site, env, maxBuffer: RESULT_MAX_BYTES },
      (error, output, log) => {
        const answer = answerIn(output);
        if (Array.isArray(answer)) return done(answer.map(({ results }) => results));
        const { text, notes = [] } = answer?.error ?? {};
        const message = [text ?? (log.trim() || error?.message), ...notes.map((note) => note.text)].join(' ');
        if (NOT_MADE_YET.test(message)) return done(null);
        fail(new Error(message));
      },
    );
  });
};
