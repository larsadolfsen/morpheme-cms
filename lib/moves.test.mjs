// Tests lib/moves.mjs: the level of a route in a list of pages or posts, and which way a move between two routes goes (forward to an item, backward to the list or by a step back in the history).
// Run with `node --test lib/*.test.mjs` (part of npm run check).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listLevelOf, moveDirection } from './moves.mjs';

const lists = [
  { id: 'pages', folder: 'src/content/pages' },
  { id: 'blog', folder: 'src/content/blog' },
];

test('a list and its tabs are level 1', () => {
  assert.deepEqual(listLevelOf('list/pages', lists), { list: 'pages', level: 1 });
  assert.deepEqual(listLevelOf('list/blog/analytics', lists), { list: 'blog', level: 1 });
});

test('an item, its Preview and a new one are level 2', () => {
  assert.deepEqual(listLevelOf('src/content/pages/about.md', lists), { list: 'pages', level: 2 });
  assert.deepEqual(listLevelOf('src/content/blog/a/index.md', lists), { list: 'blog', level: 2 });
  assert.deepEqual(listLevelOf('src/content/pages/about.md/preview', lists), { list: 'pages', level: 2 });
  assert.deepEqual(listLevelOf('new/blog', lists), { list: 'blog', level: 2 });
  assert.deepEqual(listLevelOf('new/pages/standard', lists), { list: 'pages', level: 2 });
});

test('any other route is in no list', () => {
  for (const route of [
    '',
    'settings',
    'list/testimonials',
    'new/tags',
    'src/content/pagesx/a.md',
    'list',
    'new',
    'src/content/testimonials/a.json',
  ])
    assert.equal(listLevelOf(route, lists), null, route);
});

test('the list to one of its items is forward', () => {
  assert.equal(moveDirection('list/pages', 'src/content/pages/about.md', lists), 'forward');
  assert.equal(moveDirection('list/blog', 'new/blog', lists), 'forward');
  assert.equal(moveDirection('list/blog/analytics', 'src/content/blog/a.md', lists), 'forward');
});

test('an item to its list is backward', () => {
  assert.equal(moveDirection('src/content/pages/about.md', 'list/pages', lists), 'backward');
  assert.equal(moveDirection('new/blog', 'list/blog', lists), 'backward');
});

test('a step back in the history is backward, whatever the levels', () => {
  assert.equal(moveDirection('list/pages', 'src/content/pages/about.md', lists, true), 'backward');
  assert.equal(moveDirection('src/content/pages/b.md', 'src/content/pages/a.md', lists, true), 'backward');
  assert.equal(moveDirection('src/content/pages/about.md', 'list/pages', lists, true), 'backward');
});

test('the same level, two lists and routes outside a list have no direction', () => {
  assert.equal(moveDirection('src/content/pages/a.md', 'src/content/pages/b.md', lists), null);
  assert.equal(moveDirection('list/pages', 'list/pages/analytics', lists), null);
  assert.equal(moveDirection('list/pages', 'src/content/blog/a.md', lists), null);
  assert.equal(moveDirection('list/pages', 'src/content/blog/a.md', lists, true), null);
  assert.equal(moveDirection('', 'src/content/pages/a.md', lists), null);
  assert.equal(moveDirection('src/content/pages/a.md', 'settings', lists, true), null);
});
