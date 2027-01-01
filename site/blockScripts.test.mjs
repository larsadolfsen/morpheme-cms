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

function setGlobals(globals) {
  const before = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true });
  return () => {
    for (const [name, was] of before) was ? Object.defineProperty(globalThis, name, was) : delete globalThis[name];
  };
}

test('a table with a source shows the rows it has now, as text, and keeps its own when it cannot be read', async (t) => {
  const table = (source) => `<div data-table-source="${source}"><table><tbody><tr><td>built</td></tr></tbody></table>
    <template data-table-template><tr><td><code data-table-value="name"></code></td></tr></template></div>`;
  const { window } = new JSDOM(['/now.json', '/down.json', '/offline.json'].map(table).join(''));
  const answers = { '/now.json': Response.json([{ name: '<b>new</b>' }]), '/down.json': new Response('', { status: 500 }) };
  const globals = { document: window.document, fetch: async (url) => answers[url] ?? Promise.reject(new TypeError('offline')) };
  t.after(setGlobals(globals));

  dataTables();
  await new Promise((done) => setTimeout(done));
  assert.deepEqual(
    [...window.document.querySelectorAll('td')].map((cell) => cell.textContent),
    ['<b>new</b>', 'built', 'built'],
  );
});

const FOLDERS = { '@morphemecms/cms/': '../', '@theme/': '../theme/' };
registerHooks({
  resolve: (specifier, context, next) => {
    const alias = Object.keys(FOLDERS).find((name) => specifier.startsWith(name));
    const at = alias ? new URL(specifier.slice(alias.length), new URL(FOLDERS[alias], import.meta.url)).href : specifier;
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
  const restore = setGlobals(globals);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.after(async () => {
    (await import('../lib/announce.ts')).resetAnnouncer();
    window.close();
    restore();
  });
  return document;
}
const settled = () => new Promise((done) => setImmediate(done));
const snackbars = (document) => [...document.querySelectorAll('.mo-snackbar')].map((el) => el.textContent);

test('a button copies its text and says so, and says so too when the browser refuses', async (t) => {
  const copied = [];
  const clipboard = { writeText: async (text) => void copied.push(text) };
  const button = '<body data-copied="Copied" data-not-copied="Couldn’t copy the text"><button data-copy-text="WINTER10"></button>';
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

async function visitWithPopups(t, stored = {}, cookies = '', setUp = () => {}, appScript = () => {}) {
  const document = visit(
    t,
    `${cookies}<button command="show-modal" commandfor="hours"></button>
    <dialog id="offer" data-promotion="time" data-open-at="5"><button command="show-modal" commandfor="hours"></button></dialog>
    <dialog id="hours" data-promotion="button"><button command="close" commandfor="hours"></button></dialog>`,
  );
  const { HTMLButtonElement, HTMLDialogElement, Event } = document.defaultView;
  const show = function () {
    this.setAttribute('open', '');
  };
  const close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  Object.assign(HTMLDialogElement.prototype, { showModal: show, close });
  const localStorage = { getItem: (key) => stored[key] ?? null, setItem: (key, value) => (stored[key] = value) };
  t.after(setGlobals({ HTMLButtonElement, Event, localStorage }));
  setUp(document);
  const { default: promotions } = await import('../theme/components/promotions.script.ts');
  promotions();
  appScript(document);
  return { document, stored, open: () => [...document.querySelectorAll('dialog[open]')].map((dialog) => dialog.id) };
}

test('a popup opens by itself, a button in it opens another instead, and one a visitor closed stays closed', async (t) => {
  const { document, stored, open } = await visitWithPopups(t);
  t.mock.timers.tick(4999);
  assert.deepEqual(open(), []);
  t.mock.timers.tick(1);
  assert.deepEqual(open(), ['offer']);
  document.querySelector('#offer button').click();
  assert.deepEqual(open(), ['hours']);
  document.querySelector('#hours button').click();
  assert.deepEqual([open(), JSON.parse(stored['promotions-closed'])], [[], ['offer', 'hours']]);
});

test('a popup closed on an earlier visit opens from its button only', async (t) => {
  const { document, open } = await visitWithPopups(t, { 'promotions-closed': '["offer","hours"]' });
  t.mock.timers.tick(60_000);
  assert.deepEqual(open(), []);
  document.querySelector('button').click();
  assert.deepEqual(open(), ['hours']);
});

const REOPENS = '<div data-place="corner" data-reopens="offer" hidden><button command="show-modal" commandfor="offer"></button></div>';

async function visitWithReopening(t, stored = {}, typed = {}, reopens = REOPENS) {
  const corner = `${reopens}<div id="book" data-place="corner"></div>`;
  const visited = await visitWithPopups(t, stored, corner, (document) => {
    const offer = document.getElementById('offer');
    offer.toggleAttribute('data-keeps-typed', true);
    offer.innerHTML = `<form><input name="email"><input type="checkbox" name="news" value="weekly"><input type="password" name="secret">
      <input name="code" autocomplete="one-time-code"></form>`;
    const sessionStorage = {
      getItem: (key) => typed[key] ?? null,
      setItem: (key, value) => (typed[key] = value),
      removeItem: (key) => delete typed[key],
    };
    const { defaultView } = document;
    t.after(setGlobals({ sessionStorage, addEventListener: defaultView.addEventListener.bind(defaultView) }));
  });
  const { CORNER_SCRIPT } = await import('../theme/components/openItself.ts');
  new Function(CORNER_SCRIPT)();
  await import('../theme/components/typedText.ts');
  await settled();
  const { document } = visited;
  const inCorner = () => [...document.querySelectorAll('[data-place]:not([hidden])')].map(({ id, dataset }) => dataset.reopens ?? id);
  const goBack = () => document.defaultView.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  return { ...visited, inCorner, goBack, field: (name) => document.querySelector(`[name="${name}"]`) };
}

test('a closed popup leaves a button that opens it again, also on a later visit, until the visitor is done', async (t) => {
  const stored = {};
  await t.test('the first visit', async (t) => {
    const { document, inCorner } = await visitWithReopening(t, stored);
    assert.deepEqual(inCorner(), ['book']);
    t.mock.timers.tick(5000);
    document.getElementById('offer').close();
    assert.deepEqual(inCorner(), ['offer']);
  });
  await t.test('a later visit', async (t) => {
    const { document, open, inCorner } = await visitWithReopening(t, stored);
    assert.deepEqual(inCorner(), ['offer']);
    document.querySelector('[data-reopens] button').click();
    assert.deepEqual(open(), ['offer']);
    document.getElementById('offer').dispatchEvent(new Event('promotion:done'));
    document.getElementById('offer').close();
    assert.deepEqual(inCorner(), ['book']);
  });
  await t.test('after the visitor is done', async (t) => assert.deepEqual((await visitWithReopening(t, stored)).inCorner(), ['book']));
});

test('a popup that opens again keeps what was typed until the visitor is done, and never a password or a one-time code', async (t) => {
  const typed = {};
  await t.test('typing', async (t) => {
    const { field } = await visitWithReopening(t, {}, typed);
    for (const name of ['email', 'secret', 'code']) field(name).value = `my ${name}`;
    field('news').checked = true;
    field('email').dispatchEvent(new Event('input', { bubbles: true }));
    assert.ok(!/secret|code/.test(JSON.stringify(typed)));
  });
  await t.test('another page, where only a button in the text opens it', async (t) => {
    const { document, field } = await visitWithReopening(t, {}, typed, '');
    assert.deepEqual([field('email').value, field('news').checked, field('secret').value], ['my email', true, '']);
    document.getElementById('offer').dispatchEvent(new Event('promotion:done'));
    assert.deepEqual(typed, {});
  });
  await t.test('back to a page the browser kept', async (t) => {
    const { field, goBack } = await visitWithReopening(t, {}, typed);
    typed['promotion-typed-offer'] = '{"email":"typed on the next page"}';
    goBack();
    assert.equal(field('email').value, 'typed on the next page');
    delete typed['promotion-typed-offer'];
    goBack();
    assert.equal(field('email').value, '');
  });
});

test('a popup waits until the visitor has answered the cookie banner', async (t) => {
  const { document, open } = await visitWithPopups(t, {}, '<div id="cookie-consent"></div>');
  t.mock.timers.tick(10_000);
  assert.deepEqual(open(), []);
  document.getElementById('cookie-consent').hidden = true;
  t.mock.timers.tick(1000);
  assert.deepEqual(open(), ['offer']);
});

test('what is in a popup hears each time it opens, also when a button opened it before the page was ready', async (t) => {
  const heard = [];
  const openHours = (page) => page.getElementById('hours').showModal();
  const listen = (page) => page.addEventListener('promotion:open', ({ target }) => heard.push(target.id), true);
  const { document, open } = await visitWithPopups(t, {}, '', openHours, listen);
  assert.deepEqual([open(), heard], [['hours'], ['hours']]);
  document.querySelector('#hours button').click();
  document.querySelector('button').click();
  assert.deepEqual(heard, ['hours', 'hours']);
});

test('a notification a visitor closed stays closed, also where the browser stores nothing', async (t) => {
  let comeBack;
  const setUp = ({ defaultView: { getComputedStyle } }) => {
    const ResizeObserver = class {
      observe() {}
    };
    t.after(setGlobals({ getComputedStyle, ResizeObserver, addEventListener: (type, listener) => (comeBack = listener) }));
  };
  const notification = '<div id="sale" data-place="top"><button command="--close" commandfor="sale"></button></div>';
  const { document } = await visitWithPopups(t, Object.freeze({}), notification, setUp);
  document.querySelector('#sale button').click();
  comeBack();
  assert.equal(document.getElementById('sale').hidden, true);
});
