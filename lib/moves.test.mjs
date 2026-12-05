// Tests lib/moves.mjs: the level of a route in a list of pages or posts or in Settings, and which way a move between two routes goes (forward to an item or a settings screen, backward to the list or to Settings, or by a step back in the history).
// Run with `node --test lib/*.test.mjs` (part of npm run check).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelOf, moveDirection } from './moves.mjs';

const lists = [
  { id: 'pages', folder: 'src/content/pages' },
  { id: 'blog', folder: 'src/content/blog' },
];
// What the menu says is under a Settings row (src/menuPlace.ts): the seven rows and what is under them.
const inSettings = (route) =>
  ['appearance', 'assistants', 'block-settings', 'developer/caching', 'developer/parts', 'morpheme', 'privacy'].some(
    (row) => route === row || route.startsWith(`${row}/`),
  );
const places = { lists, inSettings };

test('a list and its tabs are level 1', () => {
  assert.deepEqual(levelOf('list/pages', places), { group: 'list/pages', level: 1 });
  assert.deepEqual(levelOf('list/blog/analytics', places), { group: 'list/blog', level: 1 });
});

test('an item, its Preview and a new one are level 2', () => {
  assert.deepEqual(levelOf('src/content/pages/about.md', places), { group: 'list/pages', level: 2 });
  assert.deepEqual(levelOf('src/content/blog/a/index.md', places), { group: 'list/blog', level: 2 });
  assert.deepEqual(levelOf('src/content/pages/about.md/preview', places), { group: 'list/pages', level: 2 });
  assert.deepEqual(levelOf('new/blog', places), { group: 'list/blog', level: 2 });
  assert.deepEqual(levelOf('new/pages/standard', places), { group: 'list/pages', level: 2 });
});

test('any other route is in no hierarchy', () => {
  for (const route of [
    '',
    'company',
    'style/color',
    'settings/appstore',
    'licenses',
    'list/testimonials',
    'new/tags',
    'src/content/pagesx/a.md',
    'list',
    'new',
    'src/content/testimonials/a.json',
  ])
    assert.equal(levelOf(route, places), null, route);
});

test('the list to one of its items is forward', () => {
  assert.equal(moveDirection('list/pages', 'src/content/pages/about.md', places), 'forward');
  assert.equal(moveDirection('list/blog', 'new/blog', places), 'forward');
  assert.equal(moveDirection('list/blog/analytics', 'src/content/blog/a.md', places), 'forward');
});

test('an item to its list is backward', () => {
  assert.equal(moveDirection('src/content/pages/about.md', 'list/pages', places), 'backward');
  assert.equal(moveDirection('new/blog', 'list/blog', places), 'backward');
});

test('a step back in the history is backward, whatever the levels', () => {
  assert.equal(moveDirection('list/pages', 'src/content/pages/about.md', places, true), 'backward');
  assert.equal(moveDirection('src/content/pages/b.md', 'src/content/pages/a.md', places, true), 'backward');
  assert.equal(moveDirection('src/content/pages/about.md', 'list/pages', places, true), 'backward');
});

test('the same level, two lists and routes outside a list have no direction', () => {
  assert.equal(moveDirection('src/content/pages/a.md', 'src/content/pages/b.md', places), null);
  assert.equal(moveDirection('list/pages', 'list/pages/analytics', places), null);
  assert.equal(moveDirection('list/pages', 'src/content/blog/a.md', places), null);
  assert.equal(moveDirection('list/pages', 'src/content/blog/a.md', places, true), null);
  assert.equal(moveDirection('', 'src/content/pages/a.md', places), null);
  assert.equal(moveDirection('src/content/pages/a.md', 'settings', places, true), null);
});

test('Settings is level 1 and every screen under one of its rows is level 2', () => {
  assert.deepEqual(levelOf('settings', places), { group: 'settings', level: 1 });
  for (const route of ['appearance', 'appearance/themes', 'block-settings', 'developer/caching', 'developer/parts/editor', 'privacy'])
    assert.deepEqual(levelOf(route, places), { group: 'settings', level: 2 }, route);
});

test('Settings to one of its screens is forward and back to Settings is backward', () => {
  assert.equal(moveDirection('settings', 'appearance', places), 'forward');
  assert.equal(moveDirection('settings', 'developer/parts/editor', places), 'forward');
  assert.equal(moveDirection('appearance', 'settings', places), 'backward');
  assert.equal(moveDirection('privacy', 'settings', places, true), 'backward');
  assert.equal(moveDirection('settings', 'privacy', places, true), 'backward');
});

test('one settings screen to another by a link or a row has no direction, and a step back in the history is backward', () => {
  assert.equal(moveDirection('appearance', 'privacy', places), null);
  assert.equal(moveDirection('developer/parts', 'developer/parts/ui', places), null);
  assert.equal(moveDirection('developer/parts/ui', 'developer/parts', places), null);
  assert.equal(moveDirection('settings', 'settings', places), null);
  assert.equal(moveDirection('developer/parts/ui', 'developer/parts', places, true), 'backward');
  assert.equal(moveDirection('privacy', 'appearance', places, true), 'backward');
});

test('Settings and a list, or a route outside both, have no direction', () => {
  assert.equal(moveDirection('settings', 'list/pages', places), null);
  assert.equal(moveDirection('src/content/pages/a.md', 'appearance', places, true), null);
  assert.equal(moveDirection('settings', 'settings/appstore', places), null);
  assert.equal(moveDirection('settings', '', places, true), null);
});
