import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { walk } from '../scripts/check-blocks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test("each of Morpheme's scripts says which element it needs, so a page without it doesn't load it", () => {
  const scripts = ['theme/blocks', 'theme/ui', 'theme/components']
    .flatMap((dir) => walk(root, dir))
    .flatMap((file) => {
      const block = /^theme\/blocks\/(\w+)\/script\.ts$/.exec(file);
      const part = /^theme\/(\w+\/\w+)\.script\.ts$/.exec(file);
      return block?.[1] ?? part?.[1] ?? [];
    });
  const table = /const USED_BY[^{]*\{([\s\S]*?)\n\};/.exec(readFileSync(`${root}site/blockScripts.ts`, 'utf8'))[1];
  const listed = [...table.matchAll(/^ {2}'?([\w/]+)'?:/gm)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), scripts.sort());
});

test("an app component's script runs on a page that shows one of the app's blocks, and on no other", async (t) => {
  const site = mkdtempSync(join(tmpdir(), 'block-scripts-'));
  for (const id of ['shop', 'events']) {
    const file = join(site, 'src/apps', id, 'components/stepper/script.ts');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `export default () => globalThis.ranScripts.push('${id}');`);
  }
  const server = await createServer({
    root: site,
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    resolve: { alias: { '@saturn': join(site, 'theme'), '@theme': join(site, 'theme') } },
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(async () => {
    await server.close();
    rmSync(site, { recursive: true, force: true });
    delete globalThis.document;
    delete globalThis.ranScripts;
  });
  globalThis.ranScripts = [];
  globalThis.document = { querySelector: (selector) => selector === '[data-mo-app="shop"]' };
  const { runPageScripts } = await server.ssrLoadModule(`${root}site/blockScripts.ts`);
  await runPageScripts();
  assert.deepEqual(globalThis.ranScripts, ['shop']);
});
