import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blocks } from '../i18n/en-US/blocks.ts';
import { shownIn, warningsOf } from './tabs/logic.mjs';
import { menuTabsOf, tabsOf } from './tabs/view.ts';

const items = [
  { name: 'Services', url: '/services/', hasPart: [{ name: 'Design', url: '/design/', hasPart: [{ name: 'Logos', url: '/logos/' }] }] },
  { name: 'More', hasPart: [{ name: 'Help', hasPart: [{ name: 'Contact', url: '/contact/' }] }] },
];

test('menuTabsOf: with submenus on, every level of the menu is there, also under an item with no link', () => {
  const { tabs } = menuTabsOf({ dropDownsFrom: 'compact' }, { name: 'Main menu', items }, '/logos/');
  const names = (pages) => pages.map(({ text, href, pages }) => [text, href, ...names(pages)]);
  assert.deepEqual(names(tabs), [
    ['Services', '/services/', ['Design', '/design/', ['Logos', '/logos/']]],
    ['More', undefined, ['Help', undefined, ['Contact', '/contact/']]],
  ]);
  assert.deepEqual(
    tabs.map(({ selected }) => selected),
    [true, false],
  );
});

test('menuTabsOf: with submenus off, an item with no link is hidden', () => {
  const { tabs } = menuTabsOf({}, { name: 'Main menu', items }, '/');
  assert.deepEqual(
    tabs.map(({ text, pages }) => [text, pages]),
    [['Services', []]],
  );
});

test('menuTabsOf: an item with no link and no sub-pages opens nothing, so it is hidden', () => {
  const empty = [{ name: 'Services', url: '/services/', hasPart: [{ name: 'Soon' }] }, { name: 'Later' }];
  const { tabs } = menuTabsOf({ dropDownsFrom: 'compact' }, { name: 'Main menu', items: empty }, '/');
  assert.deepEqual(
    tabs.map(({ text, pages }) => [text, pages]),
    [['Services', []]],
  );
});

test('menuTabsOf: the submenus are off at each window size the settings leave them off', () => {
  const offAt = (props) => menuTabsOf(props, { items }, '/').menu.submenusOff;
  assert.deepEqual(offAt({}), ['compact', 'medium', 'expanded', 'large', 'extraLarge']);
  assert.deepEqual(offAt({ dropDownsFrom: 'compact' }), []);
  assert.deepEqual(offAt({ dropDownsFrom: 'medium', breakpoints: { large: { dropDowns: false } } }), ['compact', 'large', 'extraLarge']);
});

test('Show icons: on without a setting, for the tabs and the submenus, and off for both', () => {
  const menu = {
    items: [{ name: 'Services', url: '/services/', icon: 'home', hasPart: [{ name: 'Design', url: '/design/', icon: 'draw' }] }],
  };
  const own = { items: [{ label: 'Home', href: '/', icon: 'home' }] };
  const icons = (tabs) => tabs.flatMap(({ icon, pages }) => [icon, ...icons(pages)]);
  const iconsOf = (props) => [
    ...icons(menuTabsOf({ dropDownsFrom: 'compact', ...props }, menu, '/').tabs),
    ...icons(tabsOf({ ...own, ...props }, '/', String).tabs),
  ];
  assert.deepEqual(iconsOf({}), ['home', 'draw', 'home']);
  assert.deepEqual(iconsOf({ showIcons: false }), [undefined, undefined, undefined]);
});

const saidFor = (was, now) => warningsOf(was, now, { say: blocks.tabs, locale: 'en-US' }).map(({ title, text }) => [title, text]);
const menuShown = (props, list = items) =>
  shownIn({ entryMode: 'dynamic', menu: 'main', showIcons: false, ...props }, (drawn) => menuTabsOf(drawn, { items: list }, undefined));

test('a dialog names every menu item that a change hides, and no item that was hidden or shows', () => {
  const services = { name: 'Services', hasPart: [{ name: 'Design', url: '/design/' }] };
  const [on, off, wide] = [{ dropDownsFrom: 'compact' }, {}, { dropDownsFrom: 'expanded' }];
  const hidden = ['More will be hidden', 'It has no link, and submenus are off. Add a link or turn submenus on to show it.'];
  assert.deepEqual(saidFor(menuShown(on), menuShown(off)), [hidden]);
  assert.deepEqual(saidFor(menuShown(on), menuShown(wide)), [
    [
      'More will be hidden',
      'It has no link, and submenus are off in compact and medium windows. Add a link or turn submenus on to show it.',
    ],
  ]);
  assert.deepEqual(saidFor(menuShown({ menu: 'other' }), menuShown(off)), [hidden], 'another menu');
  assert.deepEqual(saidFor(menuShown(off, [services]), menuShown(off, [...items, services])), [hidden], 'an item is added');
  assert.deepEqual(saidFor(menuShown(on), menuShown(off, [...items, services])), [
    ['More and Services will be hidden', 'They have no link, and submenus are off. Add a link or turn submenus on to show them.'],
  ]);
  assert.deepEqual(saidFor(menuShown(off), menuShown(on)), []);
  assert.deepEqual(saidFor(menuShown(off), menuShown({ design: 'secondary' })), []);
});

test('a dialog names a menu item that leaves the row of tabs as a sub-item', () => {
  const [about, design] = ['About', 'Design'].map((name) => ({ name, url: `/${name}/` }));
  const services = { name: 'Services', url: '/services/', hasPart: [design] };
  const more = { name: 'More', hasPart: [design] };
  const under = (parent) => ({ ...parent, hasPart: [design, about] });
  const hidden = ['About will be hidden', 'It’s a sub-item, and submenus are off. Turn submenus on to show it.'];
  assert.deepEqual(saidFor(menuShown({}, [services, about]), menuShown({}, [under(services)])), [hidden]);
  assert.deepEqual(saidFor(menuShown({}, [more, about]), menuShown({}, [under(more)])), [hidden], 'its parent was hidden');
  assert.deepEqual(saidFor(menuShown({}, [services]), menuShown({}, [under(services)])), [], 'it never was a tab');
  const on = { dropDownsFrom: 'compact' };
  assert.deepEqual(saidFor(menuShown(on, [services, about]), menuShown(on, [under(services)])), [], 'submenus are on');
  const [kept, twin] = [{ ...services, hasPart: [design, about, about] }, under(services)];
  assert.deepEqual(saidFor(menuShown({}, [twin, about, design]), menuShown({}, [kept, design])), [hidden], 'other items have its name');
  assert.deepEqual(saidFor(menuShown({}, [services, about]), menuShown({}, [under(services), about])), [], 'a tab with its name stays');
});

test('a dialog names the items without an icon when icons are switched on, or when one is added', () => {
  const plain = { name: 'Contact', url: '/contact/' };
  const drawn = { name: 'Services', url: '/services/', icon: 'home', hasPart: [{ name: 'Design', url: '/design/' }] };
  const icons = (list, props = {}) => menuShown({ showIcons: true, ...props }, list);
  const missing = (text) => [['Missing icons', text]];
  assert.deepEqual(
    saidFor(menuShown({ dropDownsFrom: 'compact' }, [drawn, plain]), icons([drawn, plain], { dropDownsFrom: 'compact' })),
    missing('Design and Contact have no icon.'),
  );
  assert.deepEqual(saidFor(menuShown({}, [plain]), icons([plain])), missing('Contact has no icon.'));
  assert.deepEqual(saidFor(icons([drawn]), icons([drawn, plain])), missing('Contact has no icon.'));
  assert.deepEqual(saidFor(icons([plain]), icons([plain, { ...plain, name: 'About' }])), missing('About has no icon.'), 'no other icon');
  assert.deepEqual(saidFor(icons([drawn, plain]), icons([drawn, { ...plain, name: 'Contact us' }])), [], 'a new name');
});
