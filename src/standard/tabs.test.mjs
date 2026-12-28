import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menuTabsOf } from './tabs/view.ts';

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
