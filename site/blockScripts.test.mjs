import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { walk } from '../scripts/check-blocks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test("each of Morpheme's scripts says which element it needs, so a page without it doesn't load it", () => {
  const scripts = ['theme/blocks', 'theme/ui', 'theme/components', 'theme/behaviors/filterable']
    .flatMap((dir) => walk(root, dir))
    .flatMap((file) => {
      const block = /^theme\/blocks\/(\w+)\/script\.ts$/.exec(file);
      const part = /^theme\/(?:behaviors\/)?(\w+\/\w+)\.script\.ts$/.exec(file);
      return block?.[1] ?? part?.[1] ?? [];
    });
  const table = /const USED_BY[^{]*\{([\s\S]*?)\n\};/.exec(readFileSync(`${root}site/blockScripts.ts`, 'utf8'))[1];
  const listed = [...table.matchAll(/^ {2}'?([\w/]+)'?:/gm)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), scripts.sort());
});
