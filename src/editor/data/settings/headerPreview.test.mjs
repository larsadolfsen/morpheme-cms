import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { headerDraft, swapHeader } from './headerPreview.mjs';

const PAGE = `<!doctype html><html><body>
<header data-editor="header"><div data-header-row>
  <div data-editor="header-menu" class="start-class"><button>Menu</button></div>
  <a href="/" class="title">Logo</a>
  <nav data-editor="header-nav"><ul>
    <li data-nav-item><a href="/" class="mo-header__nav-item" aria-current="page">Forside</a></li>
    <li data-nav-item><a href="/b/" class="mo-header__nav-item mo-has-children">Treatments</a>
      <button data-nav-toggle aria-controls="menu-1" aria-label="Pages under Treatments"></button>
      <div id="menu-1"><ul><li><a href="/b/a/">Arm</a></li></ul></div></li>
  </ul></nav>
  <a data-editor="header-cta" href="tel:12345678" aria-label="Ring 12 34 56 78">phone</a>
</div>
</header><main></main></body></html>`;

const THEME = {
  menuClass: { start: 'start-class', end: 'end-class' },
  readingProgress: '<div role="progressbar" class="mo-top-app-bar__progress mo-top-app-bar__reading"></div>',
  subpagesOf: (label) => `Pages under ${label}`,
  current: '/',
};

const page = () => new JSDOM(PAGE).window.document;
const part = (doc, name) => doc.querySelector(`[data-editor="${name}"]`);
const labels = (el) => [...el.querySelectorAll(':scope > ul > li > a')].map((a) => a.textContent);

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

test('headerDraft: the menu items with their sub-items A–Z', () => {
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
        { label: 'Arm', href: '/a/' },
        { label: 'Zone', href: '/z/' },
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
  const [contact, about, home] = el.querySelectorAll(':scope > ul > li');
  assert.equal(contact.querySelector('[data-nav-toggle]'), null);
  assert.equal(contact.querySelector('a').hasAttribute('aria-current'), false);
  assert.equal(home.querySelector('a').getAttribute('aria-current'), 'page');
  const toggle = about.querySelector('[data-nav-toggle]');
  assert.equal(toggle.getAttribute('aria-controls'), 'menu-1');
  assert.equal(toggle.getAttribute('aria-label'), 'Pages under About');
  assert.deepEqual(
    [...about.querySelectorAll('#menu-1 a')].map((a) => [a.textContent, a.getAttribute('href')]),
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
  assert.equal(menu.className, 'end-class');
  assert.equal(menu.parentElement.lastElementChild, menu);
  swapHeader(doc, { menuSide: 'start' }, THEME);
  assert.equal(menu.className, 'start-class');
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
  assert.equal(doc.querySelectorAll('header .mo-top-app-bar__reading').length, 1);
  swapHeader(doc, headerDraft(on, SAVED), THEME);
  assert.equal(doc.querySelectorAll('.mo-top-app-bar__reading').length, 0);
});
