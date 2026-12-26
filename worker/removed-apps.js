import { appsWithSecrets, forgetAppSecrets } from './app-secrets.js';
import { connectedApps, forgetApp } from './mcp-client.js';
import { appsWithProviderKeys, forgetProviderKeys } from './media-providers.js';

const KEPT_MS = 30 * 24 * 60 * 60 * 1000;

/** @param {Record<string, any>} env @param {string[]} installed the IDs of the apps installed, also those turned off
 * @param {{ mcp: string[], media: string[] }} declared the IDs of the apps that have each in app.json @param {number} [now] */
export async function forgetRemovedApps(env, installed, declared, now = Date.now()) {
  if (!env.CONSENT) return;
  const db = env.CONSENT;
  await db.prepare('CREATE TABLE IF NOT EXISTS removed_apps (app TEXT PRIMARY KEY, removed INTEGER NOT NULL)').run();
  const [secrets, connected, keyed, { results }] = await Promise.all([
    appsWithSecrets(env),
    connectedApps(env),
    appsWithProviderKeys(env),
    db.prepare('SELECT app, removed FROM removed_apps').all(),
  ]);
  const since = new Map(results.map(({ app, removed }) => [app, removed]));
  const drop = (app) => db.prepare('DELETE FROM removed_apps WHERE app = ?').bind(app).run();
  for (const app of since.keys()) if (installed.includes(app)) await drop(app);
  for (const app of connected) if (installed.includes(app) && !declared.mcp.includes(app)) await forgetApp(env, app);
  for (const app of keyed) if (installed.includes(app) && !declared.media.includes(app)) await forgetProviderKeys(env, app);
  for (const app of new Set([...secrets, ...connected, ...keyed])) {
    if (installed.includes(app)) continue;
    if (!since.has(app)) await db.prepare('INSERT INTO removed_apps (app, removed) VALUES (?, ?)').bind(app, now).run();
    else if (since.get(app) <= now - KEPT_MS) {
      await Promise.all([forgetAppSecrets(env, app), forgetApp(env, app), forgetProviderKeys(env, app)]);
      await drop(app);
    }
  }
}
