import { open, seal } from './mcp-client.js';

const ROUTE = /^\/api\/apps\/([\w-]+)\/secrets\/([\w-]+)$/;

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

const row = async (env, app, name) => {
  await tables(env.CONSENT);
  return (await env.CONSENT.prepare('SELECT secret FROM app_secrets WHERE app = ? AND name = ?').bind(app, name).all()).results[0];
};

/** The value of one secret setting of an app, for the gateway only: nothing else of the Worker reads it. @param {Record<string, any>} env */
export async function secretOf(env, app, name) {
  if (!env.CONSENT || !env.MCP_VAULT_KEY) return null;
  const found = await row(env, app, name);
  const value = found ? await open(env, found.secret) : null;
  return typeof value === 'string' && value ? value : null;
}

/** Forgets the secrets of an app that is no longer installed. @param {Record<string, any>} env @param {Record<string, unknown>} installed */
export async function forgetAppSecrets(env, installed) {
  if (!env.CONSENT) return;
  await tables(env.CONSENT);
  const { results } = await env.CONSENT.prepare('SELECT DISTINCT app FROM app_secrets').all();
  for (const { app } of results) if (!installed[app]) await env.CONSENT.prepare('DELETE FROM app_secrets WHERE app = ?').bind(app).run();
}

/**
 * `PUT`, `DELETE` and `GET` on `/api/apps/<app>/secrets/<name>` for someone who can save the site. A value goes in sealed and never comes out:
 * `GET` says only whether it is set. `secrets` is each installed app's declared secret settings.
 * @param {Request} request @param {Record<string, any>} env @param {Record<string, string[]>} secrets @param {(request: Request) => Promise<boolean>} mayEdit
 */
export async function handleAppSecrets(request, env, secrets, mayEdit) {
  const match = ROUTE.exec(new URL(request.url).pathname);
  if (!match) return undefined;
  const [, app, name] = match;
  if (!secrets[app]?.includes(name)) return json({ error: 'not found' }, 404);
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.CONSENT) return json({ error: 'no database' }, 503);
  await tables(env.CONSENT);
  if (request.method === 'GET') return json({ set: Boolean(await row(env, app, name)) });
  if (request.method === 'DELETE') {
    await env.CONSENT.prepare('DELETE FROM app_secrets WHERE app = ? AND name = ?').bind(app, name).run();
    return json({ set: false });
  }
  if (request.method !== 'PUT') return json({ error: 'method' }, 405);
  if (!env.MCP_VAULT_KEY) return json({ error: 'no vault key' }, 503);
  const body = await request.json().catch(() => null);
  const value = typeof body?.value === 'string' ? body.value.trim() : '';
  if (!value || value.length > 2000 || /[\r\n]/.test(value)) return json({ error: 'bad value' }, 400);
  await env.CONSENT.prepare('INSERT OR REPLACE INTO app_secrets (app, name, secret) VALUES (?, ?, ?)')
    .bind(app, name, await seal(env, value))
    .run();
  return json({ set: true });
}
