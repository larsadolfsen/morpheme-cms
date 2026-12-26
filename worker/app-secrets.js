import { seal, open } from '../lib/vault.mjs';
import { tokenOf } from './mcp-client.js';
import { isMcpToken } from '../lib/appDefinition.mjs';

export const SECRET_ROUTE = /^\/api\/apps\/([\w-]+)\/secrets\/([\w-]+)$/;
const VALUE = /^[\x20-\x7e]{1,2000}$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const ready = new WeakSet();
async function tables(db) {
  if (ready.has(db)) return;
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS app_secrets (app TEXT NOT NULL, name TEXT NOT NULL, secret TEXT NOT NULL, PRIMARY KEY (app, name))',
    )
    .run();
  ready.add(db);
}

async function secretOf(env, app, name) {
  if (!env.CONSENT || !env.MCP_VAULT_KEY) return null;
  await tables(env.CONSENT);
  const found = (await env.CONSENT.prepare('SELECT secret FROM app_secrets WHERE app = ? AND name = ?').bind(app, name).all()).results[0];
  return found ? open(env.MCP_VAULT_KEY, found.secret) : null;
}

/** @param {Record<string, any>} env @param {string} app @param {string[] | undefined} names @param {{ auth: string, server: string } | undefined} mcp */
export const secretsOf = (env, app, names = [], mcp) => ({
  secrets: names,
  secretHost: (name) => (mcp && isMcpToken(name, mcp) ? new URL(mcp.server).host : undefined),
  secretOf: (name) => (isMcpToken(name, mcp) ? tokenOf(env, app, mcp?.server) : secretOf(env, app, name)),
});

/** @param {Record<string, any>} env @returns {Promise<string[]>} */
export async function appsWithSecrets(env) {
  await tables(env.CONSENT);
  const { results } = await env.CONSENT.prepare('SELECT DISTINCT app FROM app_secrets').all();
  return results.map((row) => row.app);
}

/** @param {Record<string, any>} env @param {string} app */
export async function forgetAppSecrets(env, app) {
  await tables(env.CONSENT);
  await env.CONSENT.prepare('DELETE FROM app_secrets WHERE app = ?').bind(app).run();
}

/** @param {Request} request @param {Record<string, any>} env @param {Record<string, string[]>} secrets
 * @param {(request: Request) => Promise<boolean>} mayEdit @param {(folder: string) => string} idOf */
export async function handleAppSecrets(request, env, secrets, mayEdit, idOf) {
  const [, folder, name] = SECRET_ROUTE.exec(new URL(request.url).pathname) ?? [];
  if (!secrets[folder]?.includes(name)) return json({ error: 'not found' }, 404);
  const app = idOf(folder);
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.CONSENT) return json({ error: 'no database' }, 503);
  await tables(env.CONSENT);
  if (request.method === 'DELETE') {
    await env.CONSENT.prepare('DELETE FROM app_secrets WHERE app = ? AND name = ?').bind(app, name).run();
    return json({ set: false });
  }
  if (!env.MCP_VAULT_KEY) return json({ error: 'no vault key' }, 503);
  if (request.method === 'GET') return json({ set: Boolean(await secretOf(env, app, name)) });
  if (request.method !== 'PUT') return json({ error: 'method' }, 405);
  const body = await request.json().catch(() => null);
  const value = typeof body?.value === 'string' ? body.value.trim() : '';
  if (!VALUE.test(value)) return json({ error: 'bad value' }, 400);
  await env.CONSENT.prepare('INSERT OR REPLACE INTO app_secrets (app, name, secret) VALUES (?, ?, ?)')
    .bind(app, name, await seal(env.MCP_VAULT_KEY, value))
    .run();
  return json({ set: true });
}
