import { appsWithSecrets, forgetAppSecrets } from './app-secrets.js';
import { connectedApps, forgetApp } from './mcp-client.js';
import { appsWithProviderKeys, forgetProviderKeys } from './media-providers.js';

export const APP_KEYS_ROUTE = /^\/api\/apps\/(app_[\da-f]{16})\/keys$/;
const KEPT_MS = 30 * 24 * 60 * 60 * 1000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** @param {Record<string, any>} env */
const appsWithKeys = (env) => Promise.all([appsWithSecrets(env), connectedApps(env), appsWithProviderKeys(env)]);

/** @param {Record<string, any>} env @param {string} app */
const forgetKeys = (env, app) => Promise.all([forgetAppSecrets(env, app), forgetApp(env, app), forgetProviderKeys(env, app)]);

/** @param {Record<string, any>} env */
const setup = (env) =>
  env.CONSENT.prepare('CREATE TABLE IF NOT EXISTS removed_apps (app TEXT PRIMARY KEY, removed INTEGER NOT NULL)').run();

/** @param {Record<string, any>} env @param {string} app */
const drop = (env, app) => env.CONSENT.prepare('DELETE FROM removed_apps WHERE app = ?').bind(app).run();

/** @param {Request} request @param {Record<string, any>} env @param {(request: Request) => Promise<boolean>} mayEdit
 * @param {string[]} installed the IDs of the apps installed, also those turned off */
export async function handleAppKeys(request, env, mayEdit, installed) {
  const app = APP_KEYS_ROUTE.exec(new URL(request.url).pathname)?.[1];
  if (!app) return json({ error: 'not found' }, 404);
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.CONSENT) return json({ error: 'no database' }, 503);
  const saved = (await appsWithKeys(env)).flat().includes(app);
  if (request.method === 'GET') return json({ saved });
  if (request.method !== 'DELETE') return json({ error: 'method' }, 405);
  if (installed.includes(app)) return json({ error: 'installed' }, 409);
  await setup(env);
  await forgetKeys(env, app);
  await drop(env, app);
  return json({ saved: false });
}

/** @param {Record<string, any>} env @param {string[]} installed the IDs of the apps installed, also those turned off
 * @param {{ mcp: string[], media: string[] }} declared the IDs of the apps that have each in app.json @param {number} [now] */
export async function forgetRemovedApps(env, installed, declared, now = Date.now()) {
  if (!env.CONSENT) return;
  const db = env.CONSENT;
  await setup(env);
  const [[secrets, connected, keyed], { results }] = await Promise.all([
    appsWithKeys(env),
    db.prepare('SELECT app, removed FROM removed_apps').all(),
  ]);
  const since = new Map(results.map(({ app, removed }) => [app, removed]));
  for (const app of since.keys()) if (installed.includes(app)) await drop(env, app);
  for (const app of connected) if (installed.includes(app) && !declared.mcp.includes(app)) await forgetApp(env, app);
  for (const app of keyed) if (installed.includes(app) && !declared.media.includes(app)) await forgetProviderKeys(env, app);
  for (const app of new Set([...secrets, ...connected, ...keyed])) {
    if (installed.includes(app)) continue;
    if (!since.has(app)) await db.prepare('INSERT INTO removed_apps (app, removed) VALUES (?, ?)').bind(app, now).run();
    else if (since.get(app) <= now - KEPT_MS) {
      await forgetKeys(env, app);
      await drop(env, app);
    }
  }
}
