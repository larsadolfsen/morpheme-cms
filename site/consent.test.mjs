import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test('the banner asks about every cookie an installed app lists, also one that is not in use, and about no other', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'consent-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, value) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), JSON.stringify(value));
  };
  const app = (id, category, more = {}) => write(`src/apps/${id}/app.json`, { cookies: [{ name: id, category, ...more }] });
  write('src/data/apps.json', { installed: ['no-setting', 'off'], off: ['off'] });
  write('src/data/cookies.json', { enabled: true });
  write('src/data/cookie-list/by-hand.json', { name: 'by-hand', category: 'targeting' });
  app('no-setting', 'statistics', { when: { setting: 'trackingId' } });
  app('off', 'marketing');
  app('not-installed', 'preferences');

  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { '@data': join(root, 'src/data') } },
  });
  t.after(() => server.close());
  const { consentCategories } = await server.ssrLoadModule(fileURLToPath(new URL('./consent.ts', import.meta.url)));
  assert.deepEqual(consentCategories, ['statistics', 'marketing']);
});
