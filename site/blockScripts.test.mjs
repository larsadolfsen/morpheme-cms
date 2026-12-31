import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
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

const PACKAGE = '@morphemecms/cms/';
registerHooks({
  resolve: (specifier, context, next) => {
    const at = specifier.startsWith(PACKAGE) ? new URL(specifier.slice(PACKAGE.length), new URL('../', import.meta.url)).href : specifier;
    const file = /^(\.|file:)/.test(at) ? `${new URL(at, context.parentURL).href}.ts` : '';
    return next(file && existsSync(fileURLToPath(file)) ? file : at, context);
  },
});

function visit(t, html, clipboard) {
  const { window } = new JSDOM(html, { pretendToBeVisual: true });
  const { document, Element, MutationObserver, requestAnimationFrame, cancelAnimationFrame } = window;
  const { matches } = Element.prototype;
  Element.prototype.matches = function (selector) {
    return selector === ':modal' ? this.hasAttribute('data-modal') : matches.call(this, selector);
  };
  const globals = { document, Element, MutationObserver, requestAnimationFrame, cancelAnimationFrame, navigator: { clipboard } };
  globals.addEventListener = () => {};
  const before = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.after(async () => {
    (await import('../lib/announce.ts')).resetAnnouncer();
    window.close();
    for (const [name, was] of before) was ? Object.defineProperty(globalThis, name, was) : delete globalThis[name];
  });
  return document;
}
const settled = () => new Promise((done) => setImmediate(done));
const snackbars = (document) => [...document.querySelectorAll('.mo-snackbar')].map((el) => el.textContent);

test('a button copies its text and says so, and says so too when the browser refuses', async (t) => {
  const copied = [];
  const clipboard = { writeText: async (text) => void copied.push(text) };
  const button = '<button data-copy-text="WINTER10" data-copied="Copied" data-not-copied="Couldn’t copy the text"></button>';
  const document = visit(t, button, clipboard);
  const { default: copyTexts } = await import('../theme/ui/copyText.script.ts');
  copyTexts();
  document.querySelector('button').click();
  await settled();
  assert.deepEqual([copied, snackbars(document)], [['WINTER10'], ['Copied']]);

  clipboard.writeText = () => Promise.reject(new Error('NotAllowedError'));
  document.querySelector('button').click();
  await settled();
  assert.deepEqual([copied, snackbars(document)], [['WINTER10'], ['Copied', 'Couldn’t copy the text']]);
});

test('a snackbar shows over an open modal dialog, and one with an action waits until the dialog closes', async (t) => {
  const document = visit(t, '<dialog open data-modal></dialog>');
  const { snackbar } = await import('../lib/snackbar.ts?dialog');
  const element = document.createElement('div');
  element.className = 'mo-snackbar';
  element.innerHTML = '<p>Removed</p><button class="mo-snackbar__action">Undo</button>';
  document.defaultView.HTMLElement.prototype.getAnimations = () => [];
  snackbar({ text: 'Removing…' });
  snackbar({ text: 'Removed', element });
  await settled();
  assert.deepEqual(snackbars(document), []);
  snackbar({ text: 'Copied' });
  assert.deepEqual(snackbars(document), ['Copied']);

  document.querySelector('dialog').removeAttribute('open');
  await settled();
  assert.deepEqual(snackbars(document), ['Copied', 'RemovedUndo']);
});
