import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { walk } from '../scripts/check-blocks.mjs';
import dataTables from '../theme/ui/dataTable.script.ts';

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

test('a table with a source shows the rows it has now, as text, and keeps its own when it cannot be read', async (t) => {
  const table = (source) => `<div data-table-source="${source}"><table><tbody><tr><td>built</td></tr></tbody></table>
    <template data-table-template><tr><td><code data-table-value="name"></code></td></tr></template></div>`;
  const { window } = new JSDOM(['/now.json', '/down.json', '/offline.json'].map(table).join(''));
  const answers = { '/now.json': Response.json([{ name: '<b>new</b>' }]), '/down.json': new Response('', { status: 500 }) };
  const globals = { document: window.document, fetch: async (url) => answers[url] ?? Promise.reject(new TypeError('offline')) };
  const before = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    for (const [name, was] of before) was ? Object.defineProperty(globalThis, name, was) : delete globalThis[name];
  });

  dataTables();
  await new Promise((done) => setTimeout(done));
  assert.deepEqual(
    [...window.document.querySelectorAll('td')].map((cell) => cell.textContent),
    ['<b>new</b>', 'built', 'built'],
  );
});
