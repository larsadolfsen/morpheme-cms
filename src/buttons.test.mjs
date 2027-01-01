import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';
import { blockHtml, parseBlock } from '../lib/blocks.mjs';

const dir = mkdtempSync(join(tmpdir(), 'buttons-'));
const out = join(dir, 'buttons.mjs');
const stub = join(dir, 'stub.mjs');
writeFileSync(
  stub,
  `export const config = { buttonTargets: [{ value: 'booking', label: 'Book' }] };
export const texts = {};
export const appTexts = {};
export const standard = {
  buttons: { booking: { href: '/book/', text: 'Book' } },
  promotion: async (href) => (href === '#g1h2' ? { id: 'g1h2', name: 'Summer sale' } : href === '#off' ? null : undefined),
};`,
);
await build({
  stdin: {
    contents: `export { buttonList, buttonViewOf } from './src/buttons.ts';
export { loadButtons } from './src/buttonsLoad.ts';
export { default as sharedButtons } from './src/standard/buttons/shared.ts';
export { load as loadActionButton } from './src/standard/actionbutton/load.ts';
export { load as loadExpand } from './src/standard/expand/load.ts';
export { check, clean } from './src/editor/data/save/check.ts';`,
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  logLevel: 'silent',
  define: { 'import.meta.env': '{"SSR":true}' },
  alias: { '@site/config': stub, '@site/standard': stub, '@site/texts': stub },
  plugins: [
    {
      name: 'virtual',
      setup(b) {
        b.onResolve({ filter: /^virtual:|\?raw$|lib\/inline$/ }, (a) => ({ path: a.path, namespace: 'virtual' }));
        b.onLoad({ filter: /.*/, namespace: 'virtual' }, () => ({
          contents:
            'export default {}; export const themeIcons = {}; export const iconReplacements = {}; export const markdownHtml = async (text) => text;',
          loader: 'js',
        }));
      },
    },
  ],
});
const { buttonList, buttonViewOf, check, clean, loadActionButton, loadButtons, loadExpand, sharedButtons } = await import(
  pathToFileURL(out).href
);
const { fields } = buttonList;
const relations = { promotions: [{ value: 'g1h2', label: 'Summer sale' }] };
const plain = (value) => JSON.parse(JSON.stringify(value));

test('a button on a page opens the promotion a person picks for it, with the promotion’s name when it has no text', async () => {
  const typed = { label: '', to: 'promotion', promotion: 'g1h2', href: '/menu/', kind: 'tonal' };
  assert.equal(check(fields, typed), null);
  const items = [clean(fields, typed)];
  for (const [type, props] of [
    ['buttons', { items }],
    ['cards', { items: [{ title: 'A', buttons: items }] }],
  ]) {
    const html = blockHtml(type, props);
    assert.match(html, /&quot;(url|target)&quot;:&quot;#g1h2&quot;/);
    assert.doesNotMatch(html, /menu|&quot;promotion&quot;/);
    const [first] = parseBlock(html).props.items;
    const read = first.buttons ?? [first];
    assert.deepEqual(plain(read), [plain({ ...items[0], to: 'page', promotion: undefined, href: '#g1h2' })]);
    assert.equal(check(fields, read[0]), null);
    assert.equal(buttonViewOf(read[0], { relations }).opens, 'g1h2');
    assert.deepEqual(await loadButtons(read), [{ opens: 'g1h2', text: 'Summer sale', kind: 'tonal', icon: undefined }]);
  }
  assert.equal(buttonViewOf(items[0], { relations }).text, 'Summer sale');
});

test('a button that opens a promotion needs one, and is not on the site while the promotion is off', async () => {
  assert.notEqual(check(fields, { to: 'promotion', kind: 'filled' }), null);
  assert.deepEqual(await loadButtons([{ href: '#off' }]), []);
});

test('a button that led to a promotion shows its new target', () => {
  const site = { buttons: { booking: { text: 'Book' } } };
  const view = buttonViewOf({ to: 'booking', href: '#g1h2' }, { relations, site });
  assert.deepEqual([view.opens, view.text], [undefined, 'Book']);
});

test('the default buttons keep a promotion as an address too', async () => {
  const items = [
    { to: 'promotion', promotion: 'g1h2', kind: 'filled' },
    { to: 'booking', kind: 'tonal' },
  ];
  const stored = sharedButtons.storedValues({ items });
  assert.deepEqual(stored, { items: [{ kind: 'filled', href: '#g1h2' }, items[1]] });
  assert.deepEqual(plain(sharedButtons.upgradeValues(stored)), { items });
  assert.equal((await loadButtons(undefined, stored.items))[0].opens, 'g1h2');
});

test('a button that leads to a block on its page stays a link, in the editor and on the site', async () => {
  const [button] = parseBlock(blockHtml('buttons', { items: [{ label: 'Prices', href: '#b4m9', kind: 'filled' }] })).props.items;
  assert.equal(check(fields, button), null);
  const link = { href: '#b4m9', text: 'Prices', kind: 'filled' };
  assert.deepEqual(plain(buttonViewOf(button, { relations, site: { buttons: {} } })), link);
  assert.deepEqual(
    plain(await loadButtons([button])).map(({ icon: _, ...rest }) => rest),
    [link],
  );
});

test('a button in an expandable list opens a promotion too, and a link there stays', async () => {
  const buttons = ['#g1h2', '#b4m9', '#off'].map((href) => ({ label: 'More', href }));
  const { rows } = await loadExpand({ items: buttons.map((b) => ({ title: 'A', text: 'B', buttons: [b] })) }, { index: 0, texts: {} });
  assert.deepEqual(
    rows.map((row) => plain(row.buttons).map(({ opens, href }) => opens ?? href)),
    [['g1h2'], ['#b4m9'], []],
  );
});

test('an action button opens a menu, and with one action left it is a small extended FAB', async () => {
  const actions = [
    { '@id': 'a1', name: 'Call', target: '#off', icon: 'call' },
    { '@id': 'a2', name: 'Offer', target: '#g1h2', icon: 'sell' },
    { '@id': 'a3', name: 'Hours', target: '/hours/', icon: 'schedule' },
  ];
  const load = (potentialAction) => loadActionButton({ componentType: 'FabMenu', name: 'Contact us', icon: 'forum', potentialAction });
  const menu = await load(actions);
  assert.deepEqual([menu.name, menu.icon, menu.actions.map(({ text }) => text)], ['Contact us', 'forum', ['Offer', 'Hours']]);
  const { text, icon, size, opens } = await load(actions.slice(0, 2));
  assert.deepEqual({ text, icon, size, opens }, { text: 'Offer', icon: 'sell', size: 'small', opens: 'g1h2' });
});
