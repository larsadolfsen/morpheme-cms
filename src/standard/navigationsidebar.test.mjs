import assert from 'node:assert/strict';
import { test } from 'node:test';
import { navigationSidebarViewOf } from './navigationsidebar/view.ts';

const items = [
  { name: 'Services', url: '/services/', hasPart: [{ name: 'Design', url: '/design/', hasPart: [{ name: 'Logos', url: '/logos/' }] }] },
  { name: 'More', hasPart: [{ name: 'Help', hasPart: [{ name: 'Contact', url: '/contact/' }] }] },
];
const viewOf = (props) => navigationSidebarViewOf(props, { name: 'Main menu', items }, '/logos/');

test('the sidebar has every level of the menu, with each way to show sub-pages', () => {
  const names = (entries) => entries.map(({ name, url, hasPart }) => [name, url, ...names(hasPart)]);
  for (const props of [{}, { foldOutFrom: 'compact' }])
    assert.deepEqual(names(viewOf(props).entries), [
      ['Services', '/services/', ['Design', '/design/', ['Logos', '/logos/']]],
      ['More', undefined, ['Help', undefined, ['Contact', '/contact/']]],
    ]);
});

test('sub-pages fold out from the chosen window size, until a larger one changes it back', () => {
  assert.deepEqual(viewOf({}).foldOut, []);
  assert.deepEqual(viewOf({ foldOutFrom: 'compact' }).foldOut, ['compact', 'medium', 'expanded', 'large', 'extraLarge']);
  assert.deepEqual(viewOf({ foldOutFrom: 'medium', breakpoints: { large: { nesting: 'DrillDown' } } }).foldOut, ['medium', 'expanded']);
});

test("a chosen menu shows instead of the sidebar's own entries", () => {
  const own = { items: [{ title: 'About', href: '/about/' }] };
  assert.deepEqual(
    viewOf(own).entries.map(({ name }) => name),
    ['About'],
  );
  assert.deepEqual(
    viewOf({ ...own, menu: 'k7d2' }).entries.map(({ name }) => name),
    ['Services', 'More'],
  );
});
