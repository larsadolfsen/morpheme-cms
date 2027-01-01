import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { binOf } from '../../scripts/bin.mjs';

const RESULT_MAX_BYTES = 128 * 1024 * 1024;
const NOT_FOUND = /Couldn't find (an auto-provisioned D1 DB|a D1 DB with name or binding)/;
const NOT_LIVE = /\[code: (10007|10090)\]|has no deployments/;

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

/** Runs wrangler, which signs in as the build or the person does.
 * @param {string} site @param {NodeJS.ProcessEnv} env @param {string[]} args @returns {Promise<{ answer: any, message: string }>} */
const wrangler = (site, env, args) =>
  new Promise((done) => {
    execFile(
      process.execPath,
      [binOf('wrangler', 'wrangler', site), ...args],
      { cwd: site, env, maxBuffer: RESULT_MAX_BYTES },
      (error, output, log) => {
        const answer = answerIn(output);
        const { text, notes = [] } = answer?.error ?? {};
        done({ answer, message: [text ?? (log.trim() || error?.message), ...notes.map((note) => note.text)].join(' ') });
      },
    );
  });

/** Whether the Worker that visitors reach now has a database.
 * @param {string} site @param {string} config @param {NodeJS.ProcessEnv} env */
async function liveHasDatabase(site, config, env) {
  const worker = env.WRANGLER_CI_OVERRIDE_NAME;
  const about = async (...subject) => {
    const args = [...subject, '--json', '--config', config, ...(worker ? ['--name', worker] : [])];
    const { answer, message } = await wrangler(site, env, args);
    if (!answer || answer.error) throw new Error(message);
    return answer;
  };
  try {
    const { versions } = await about('deployments', 'status');
    const live = await Promise.all(versions.map(({ version_id }) => about('versions', 'view', version_id)));
    return live.some(({ resources }) => resources.bindings.some(({ name }) => name === 'CONTENT'));
  } catch (error) {
    if (NOT_LIVE.test(error.message)) return false;
    throw error;
  }
}

/** Asks the site's D1 database.
 * @param {string} site @param {NodeJS.ProcessEnv} env @returns {import('../storage/contentCopy.mjs').Ask} */
export const askD1 = (site, env) => async (statements) => {
  const config = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml'].find((name) => existsSync(join(site, name)));
  const database = await databaseOf(site, config, env);
  const args = ['d1', 'execute', database, '--remote', '--json', '--config', config, '--command', statements.join('; ')];
  const { answer, message } = await wrangler(site, env, args);
  if (Array.isArray(answer)) return answer.map(({ results }) => results);
  if (!NOT_FOUND.test(message)) throw new Error(message);
  if (await liveHasDatabase(site, config, env))
    throw new Error(`The live site has a database, but the build can't find it. Give the CONTENT binding in ${config} its database_id.`);
  return null;
};
