import { strict as assert } from 'node:assert';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const PACKAGE = '@morphemecms/cms/';
const pkg = new URL('../', import.meta.url);
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith(PACKAGE) ? next(new URL(specifier.slice(PACKAGE.length), pkg).href, context) : next(specifier, context),
});

const site = mkdtempSync(join(tmpdir(), 'site-'));
mkdirSync(join(site, 'src/data'), { recursive: true });
writeFileSync(join(site, 'src/data/theme.json'), JSON.stringify({ theme: 'saturn' }));
process.chdir(site);
const { BUNDLE_ADAPTERS, themePlugin } = await import('./theme.mjs');

const exported = (file) =>
  [...readFileSync(file, 'utf8').matchAll(/export (?:const|function|async function) (?:\{([^}]+)\}|(\w+))|export \{([^}]+)\}/g)]
    .flatMap((m) =>
      m[2]
        ? [m[2]]
        : (m[1] ?? m[3]).split(',').map((name) =>
            name
              .trim()
              .split(/\s+as\s+/)
              .at(-1),
          ),
    )
    .sort();

test('a bundle gets the same names from each adapter as Node does from the module it replaces', () => {
  for (const [node, bundle] of Object.entries(BUNDLE_ADAPTERS)) assert.deepEqual(exported(bundle), exported(node), bundle);
});

test('a bundle takes the adapter wherever the Node module is imported, and nothing else is changed', async () => {
  const plugin = themePlugin();
  const [node, bundle] = Object.entries(BUNDLE_ADAPTERS)[0];
  const resolveTo = (id) => ({ resolve: async () => ({ id }) });
  assert.equal(await plugin.resolveId.call(resolveTo(node), './siteConfig.mjs', '/package/site/images.mjs', {}), bundle);
  assert.equal(await plugin.resolveId.call(resolveTo(node), '@morphemecms/cms/site/siteConfig.mjs', '/site/src/x.ts', {}), bundle);
  assert.equal(await plugin.resolveId.call(resolveTo('/elsewhere/siteConfig.mjs'), './siteConfig.mjs', '/site/src/x.ts', {}), null);
});
