import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { inlineRowsOf, isDynamic, sourceOf } from './rows.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('a stored list is On: its `from` still reads its list, and no other key is needed', () => {
  assert.equal(sourceOf('posts'), 'posts');
  assert.equal(sourceOf(''), undefined);
  const items = [{ title: 'One', tags: [] }];
  assert.deepEqual(
    inlineRowsOf({ from: 'posts' }, items)?.rows.map((r) => r.title),
    ['One'],
  );
  assert.equal(inlineRowsOf({}, items), undefined);
});

test('a block is dynamic by its `entryMode`, and a List, which has none, by its `from`', () => {
  const list = [{ name: 'from' }, { name: 'items' }];
  assert.equal(isDynamic(list, { from: 'posts', items: [] }), true);
  assert.equal(isDynamic(list, { from: '', items: [] }), false);
  const cards = [{ name: 'entryMode' }, ...list];
  assert.equal(isDynamic(cards, { entryMode: 'dynamic' }), true);
  assert.equal(isDynamic(cards, { entryMode: 'static', from: '/blog/' }), false);
});

test('the switch is over `from`, and `Rows from` shows only while it has a list and offers no "None"', () => {
  const fields = read('./fields.ts');
  assert.match(fields, /name: 'dynamic'[^}]*switchFor: 'from'/);
  assert.match(fields, /name: 'from'[^}]*required: true, only: dynamic/);
});

test('the switch is never saved and the form turns it into a list or none', () => {
  assert.match(read('../../editor/data/save/check.ts'), /if \(f\?\.switchFor\) continue;/);
  const form = read('../../editor/blocks/fields/FieldList.tsx');
  assert.match(form, /on \? first : ''/);
  assert.match(read('../../MarkdownEditor.tsx'), /dynamicNames = \['dynamic', 'from'/);
});

test('typed rows stay in use while no list is picked, though `from` itself is hidden then (loose)', () => {
  assert.match(
    readFileSync(new URL('./fields.ts', import.meta.url), 'utf8'),
    /export const typed: Field\['only'\] = \{ field: 'from', is: \[''\], loose: true \}/,
  );
});

test('typed rows are set aside, not thrown away, while a list is picked (the live sheet writes `clean` on every change)', async () => {
  const { build } = await import('esbuild');
  const dir = mkdtempSync(join(tmpdir(), 'dynamic-list-'));
  const out = join(dir, 'check.mjs');
  const stub = join(dir, 'stub.mjs');
  writeFileSync(stub, 'export default {}; export const config = {}; export const texts = {}; export const appTexts = {};');
  await build({
    entryPoints: [fileURLToPath(new URL('../../editor/data/save/check.ts', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: out,
    logLevel: 'silent',
    alias: { '@site/config': stub, '@site/texts': stub },
  });
  const { clean } = await import(pathToFileURL(out).href);
  const text = { name: 'title', type: 'text' };
  const fields = [
    { name: 'from', type: 'text', required: true },
    { name: 'items', type: 'list', fields: [text], keep: true, only: { field: 'from', is: [''], loose: true } },
  ];
  const items = [{ title: 'Scheduled' }];
  assert.deepEqual(clean(fields, { from: 'posts', items }).items, items);
  assert.deepEqual(clean(fields, { from: '', items }).items, items);
  assert.equal(clean([{ ...fields[1], keep: false }], { from: 'posts', items }).items, undefined);
  for (const type of ['list', 'expand']) assert.match(read(`../${type}/index.tsx`), /only: typed,\s*keep: true,/);
});

test('a Cards block keeps its own cards while it is dynamic, its source, tags and number while it is static, and shows only the ones in use', async () => {
  const { build } = await import('esbuild');
  const dir = mkdtempSync(join(tmpdir(), 'dynamic-cards-'));
  const out = join(dir, 'cards.mjs');
  const stub = join(dir, 'stub.mjs');
  writeFileSync(stub, 'export default {}; export const config = {}; export const texts = {}; export const appTexts = {};');
  await build({
    stdin: {
      contents: `export { clean } from './src/editor/data/save/check.ts'; export { default as cards } from './src/standard/cards/index.tsx'; export { viewOf } from './src/standard/cards/view.ts';`,
      resolveDir: fileURLToPath(new URL('../../..', import.meta.url)),
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: out,
    logLevel: 'silent',
    define: { 'import.meta.env': '{"SSR":true}' },
    alias: { '@site/config': stub, '@site/texts': stub },
    plugins: [
      {
        name: 'virtual',
        setup(b) {
          b.onResolve({ filter: /^virtual:|\?raw$/ }, (a) => ({ path: a.path, namespace: 'virtual' }));
          b.onLoad({ filter: /.*/, namespace: 'virtual' }, () => ({
            contents: 'export default {}; export const themeIcons = {}; export const iconReplacements = {};',
            loader: 'js',
          }));
        },
      },
    ],
  });
  const { clean, cards, viewOf } = await import(pathToFileURL(out).href);
  const both = { from: '/blog/', tags: ['news'], howMany: 3, items: [{ title: 'Own card' }] };
  for (const entryMode of ['dynamic', 'static']) assert.deepEqual(clean(cards.fields, { entryMode, ...both }), { entryMode, ...both });
  assert.deepEqual(clean(cards.fields, { entryMode: 'static', from: '', items: both.items }), { entryMode: 'static', items: both.items });
  assert.deepEqual(clean(cards.fields, { entryMode: 'dynamic', from: '/blog/', items: [] }), { entryMode: 'dynamic', from: '/blog/' });

  const post = (title, categories) => ({ slug: title, title, date: new Date('2026-01-02'), minutes: 1, categories });
  const data = { site: { posts: [post('new', ['news']), post('other', []), post('old', ['news'])], blocks: {} }, relations: {}, lists: {} };
  const shown = (props) => viewOf(props, data).items.map((c) => c.title);
  assert.deepEqual(shown({ entryMode: 'dynamic', ...both, howMany: 1 }), ['new']);
  assert.deepEqual(shown({ entryMode: 'dynamic', ...both }), ['new', 'old']);
  assert.deepEqual(shown({ entryMode: 'dynamic', items: both.items }), []);
  assert.deepEqual(shown({ entryMode: 'static', ...both }), ['Own card']);
});
