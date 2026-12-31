import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test("a site with the package installed finds the promotion blocks of Morpheme and of the site's apps", async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'promotion-block-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const installed = 'node_modules/@morphemecms/cms';
  const source = fileURLToPath(new URL('../../', import.meta.url));
  for (const path of ['lib', 'src/standard/promotionBlock.ts'])
    cpSync(join(source, path), join(root, installed, path), { recursive: true });
  for (const [file, label] of [
    [`${installed}/src/standard/popup/index.tsx`, 'Pop-up'],
    ['src/apps/shop/blocks/offer/index.tsx', 'Offer'],
  ]) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), `export default { label: '${label}', promotion: true };`);
  }

  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    ssr: { noExternal: true },
  });
  t.after(() => server.close());
  const { promotionBlock } = await server.ssrLoadModule(join(root, installed, 'src/standard/promotionBlock.ts'));
  const labelOf = async (promotion) => (await promotionBlock(promotion))?.label;
  assert.equal(await labelOf({ componentType: 'BasicDialog' }), 'Pop-up');
  assert.equal(await labelOf({ componentType: 'BasicDialog', blockType: 'shop/offer' }), 'Offer');
});
