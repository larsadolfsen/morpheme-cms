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
  <div class="mo-app-bar__center"><div data-editor="header-nav"><nav><ul class="mo-tabs">
    <li><a href="/" class="mo-tabs__tab" aria-current="page"><span class="mo-tabs__tab-label">Forside</span></a></li>
    <li class="mo-row"><a href="/b/" class="mo-tabs__tab"><span class="mo-tabs__tab-label">Treatments</span></a>
      <button popovertarget="x-1" aria-label="Pages under Treatments" style="anchor-name:--menu-x-1"></button>
      <ul id="x-1" popover="auto" style="position-anchor:--menu-x-1"><li><a href="/b/a/" class="mo-menu__item"><span class="mo-menu__item-label">Arm</span></a></li></ul></li>
  </ul></nav></div></div>
</header><main></main></body></html>`;

const THEME = {
  readingProgress: '<div role="progressbar" class="mo-app-bar__progress mo-app-bar__reading"></div>',
  subpagesOf: (label) => `Pages under ${label}`,
  current: '/',
};

const page = () => new JSDOM(PAGE).window.document;
const part = (doc, name) => doc.querySelector(`[data-editor="${name}"]`);
const labels = (el) => [...el.querySelectorAll('.mo-tabs > li > a')].map((a) => a.textContent);

const SAVED = {
  menu: {
    enabled: true,
    items: [
      { label: 'Home', href: '/' },
      { label: 'Treatments', href: '/b/', children: [{ label: 'Arm', href: '/b/a/' }] },
    ],
  },
  header: { menuSide: 'start' },
};
const withChange = (change) => ({ ...SAVED, ...change });

test('headerDraft: nothing changed is an empty draft', () => {
  assert.deepEqual(headerDraft(SAVED, structuredClone(SAVED)), {});
});

test('headerDraft: the menu turned off is no items and no menu button', () => {
  assert.deepEqual(headerDraft(SAVED, withChange({ menu: { ...SAVED.menu, enabled: false } })), { nav: null });
});

test('headerDraft: the menu items with their sub-items in the menu’s order', () => {
  const items = [
    {
      label: 'About',
      href: '/about/',
      children: [
        { label: 'Zone', href: '/z/' },
        { label: 'Arm', href: '/a/' },
      ],
    },
  ];
  assert.deepEqual(headerDraft(SAVED, withChange({ menu: { enabled: true, items } })).nav, [
    {
      label: 'About',
      href: '/about/',
      children: [
        { label: 'Zone', href: '/z/' },
        { label: 'Arm', href: '/a/' },
      ],
    },
  ]);
});

test('headerDraft: the menu button at the end', () => {
  const header = { menuSide: 'end' };
  assert.deepEqual(headerDraft(SAVED, withChange({ header })), { menuSide: 'end' });
  assert.deepEqual(headerDraft(withChange({ header }), SAVED), { menuSide: 'start' });
});

test('swapHeader: an empty draft leaves the page as it is', () => {
  const doc = page();
  const before = doc.body.innerHTML;
  swapHeader(doc, {}, THEME);
  assert.equal(doc.body.innerHTML, before);
});

test('swapHeader: the menu items drawn again, with and without sub-items', () => {
  const doc = page();
  const nav = [
    { label: 'Contact', href: '/contact/' },
    {
      label: 'About',
      href: '/about/',
      children: [
        { label: 'Team', href: '/about/team/' },
        { label: 'Price', href: '/about/price/' },
      ],
    },
    { label: 'Home', href: '/' },
  ];
  swapHeader(doc, { nav }, THEME);
  const el = part(doc, 'header-nav');
  assert.deepEqual(labels(el), ['Contact', 'About', 'Home']);
  const [contact, about, home] = el.querySelectorAll('.mo-tabs > li');
  assert.equal(contact.querySelector('[popovertarget]'), null);
  assert.equal(contact.querySelector('a').hasAttribute('aria-current'), false);
  assert.equal(home.querySelector('a').getAttribute('aria-current'), 'page');
  const toggle = about.querySelector('[popovertarget]');
  assert.equal(toggle.getAttribute('popovertarget'), 'header-nav-0-1');
  assert.equal(toggle.getAttribute('style'), 'anchor-name:--menu-header-nav-0-1');
  assert.equal(toggle.getAttribute('aria-label'), 'Pages under About');
  assert.deepEqual(
    [...about.querySelectorAll('#header-nav-0-1 a')].map((a) => [a.textContent, a.getAttribute('href')]),
    [
      ['Team', '/about/team/'],
      ['Price', '/about/price/'],
    ],
  );
});

test('swapHeader: the menu off removes its items and the menu button', () => {
  const doc = page();
  swapHeader(doc, { nav: null }, THEME);
  assert.equal(part(doc, 'header-nav'), null);
  assert.equal(part(doc, 'header-menu'), null);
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
  const draft = headerDraft(SAVED, withChange({ header: { menuSide: 'start', scrollBehavior: 'HideOnScroll' } }));
  assert.deepEqual(draft, { scrollBehavior: 'HideOnScroll' });
  const doc = page();
  swapHeader(doc, draft, THEME);
  assert.equal(part(doc, 'header').getAttribute('data-scroll-behavior'), 'HideOnScroll');
});

test('reading progress turned on adds the bar to the header, turned off takes it away', () => {
  const on = withChange({ header: { menuSide: 'start', readingProgress: true } });
  const draft = headerDraft(SAVED, on);
  assert.deepEqual(draft, { readingProgress: true });
  const doc = page();
  swapHeader(doc, draft, THEME);
  swapHeader(doc, draft, THEME);
  assert.equal(doc.querySelectorAll('header .mo-app-bar__reading').length, 1);
  swapHeader(doc, headerDraft(on, SAVED), THEME);
  assert.equal(doc.querySelectorAll('.mo-app-bar__reading').length, 0);
});
