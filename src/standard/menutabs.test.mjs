import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menuTabsViewOf } from './menutabs/view.ts';

const items = [
  { name: 'Services', url: '/services/', hasPart: [{ name: 'Design', url: '/design/', hasPart: [{ name: 'Logos', url: '/logos/' }] }] },
  { name: 'More', hasPart: [{ name: 'Help', hasPart: [{ name: 'Contact', url: '/contact/' }] }] },
];

test('menuTabsViewOf: with submenus on, every level of the menu is there, also under an item with no link', () => {
  const { tabs } = menuTabsViewOf({ dropDownsFrom: 'compact' }, { name: 'Main menu', items }, '/logos/');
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

test('menuTabsViewOf: with submenus off, an item with no link is hidden', () => {
  const { tabs } = menuTabsViewOf({}, { name: 'Main menu', items }, '/');
  assert.deepEqual(
    tabs.map(({ text, pages }) => [text, pages]),
    [['Services', []]],
  );
});

test('menuTabsViewOf: an item with no link and no sub-pages opens nothing, so it is hidden', () => {
  const empty = [{ name: 'Services', url: '/services/', hasPart: [{ name: 'Soon' }] }, { name: 'Later' }];
  const { tabs } = menuTabsViewOf({ dropDownsFrom: 'compact' }, { name: 'Main menu', items: empty }, '/');
  assert.deepEqual(
    tabs.map(({ text, pages }) => [text, pages]),
    [['Services', []]],
  );
});
