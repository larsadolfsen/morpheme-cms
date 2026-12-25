import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { headerDraft, swapHeader } from './headerPreview.mjs';

const PAGE = `<!doctype html><html><body>
<header data-editor="header" class="mo-app-bar">
  <div class="mo-app-bar__leading">
    <div data-editor="header-menu"><button>Menu</button></div>
    <a href="/" class="title">Logo</a>
  </div>
</header><main></main></body></html>`;

const THEME = { readingProgress: '<div role="progressbar" class="mo-app-bar__progress mo-app-bar__reading"></div>' };

const page = () => new JSDOM(PAGE).window.document;
const part = (doc, name) => doc.querySelector(`[data-editor="${name}"]`);

const SAVED = { menuSide: 'start' };

test('headerDraft: nothing changed is an empty draft', () => {
  assert.deepEqual(headerDraft(SAVED, structuredClone(SAVED)), {});
});

test('headerDraft: the menu button at the end', () => {
  const end = { menuSide: 'end' };
  assert.deepEqual(headerDraft(SAVED, end), { menuSide: 'end' });
  assert.deepEqual(headerDraft(end, SAVED), { menuSide: 'start' });
});

test('swapHeader: an empty draft leaves the page as it is', () => {
  const doc = page();
  const before = doc.body.innerHTML;
  swapHeader(doc, {}, THEME);
  assert.equal(doc.body.innerHTML, before);
});

test('swapHeader: the menu button at the end and back at the start', () => {
  const doc = page();
  swapHeader(doc, { menuSide: 'end' }, THEME);
  const menu = part(doc, 'header-menu');
  assert.equal(menu.parentElement.className, 'mo-app-bar__trailing');
  assert.equal(menu.parentElement.lastElementChild, menu);
  swapHeader(doc, { menuSide: 'start' }, THEME);
  assert.equal(menu.parentElement.className, 'mo-app-bar__leading');
  assert.equal(menu.parentElement.firstElementChild, menu);
});

test('scroll behavior changed sets it on the header', () => {
  const draft = headerDraft(SAVED, { ...SAVED, scrollBehavior: 'HideOnScroll' });
  assert.deepEqual(draft, { scrollBehavior: 'HideOnScroll' });
  const doc = page();
  swapHeader(doc, draft, THEME);
  assert.equal(part(doc, 'header').getAttribute('data-scroll-behavior'), 'HideOnScroll');
});

test('reading progress turned on adds the bar to the header, turned off takes it away', () => {
  const on = { ...SAVED, readingProgress: true };
  const draft = headerDraft(SAVED, on);
  assert.deepEqual(draft, { readingProgress: true });
  const doc = page();
  swapHeader(doc, draft, THEME);
  swapHeader(doc, draft, THEME);
  assert.equal(doc.querySelectorAll('header .mo-app-bar__reading').length, 1);
  swapHeader(doc, headerDraft(on, SAVED), THEME);
  assert.equal(doc.querySelectorAll('.mo-app-bar__reading').length, 0);
});
