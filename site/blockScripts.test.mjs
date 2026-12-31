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

const table = (...rows) => `<table><tbody>${rows.map((row) => `<tr><td>${row}</td></tr>`).join('')}</tbody></table>`;

test('a table with a source shows the rows it has now, and keeps its own when it cannot be read', async (t) => {
  const { window } = new JSDOM(
    `<div data-table-source="/now.json">${table('built')}</div><div data-table-source="/down.json">${table('kept')}</div>`,
  );
  const answers = { '/now.json': Response.json({ table: table('built', 'added') }), '/down.json': new Response('', { status: 500 }) };
  const globals = { document: window.document, DOMParser: window.DOMParser, fetch: async (url) => answers[url] };
  const before = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    for (const [name, was] of before) was ? Object.defineProperty(globalThis, name, was) : delete globalThis[name];
  });

  dataTables();
  await new Promise((done) => setTimeout(done));
  assert.deepEqual(
    [...window.document.querySelectorAll('td')].map((cell) => cell.textContent),
    ['built', 'added', 'kept'],
  );
});
