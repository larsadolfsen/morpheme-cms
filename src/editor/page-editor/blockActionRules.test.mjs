import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { text } from '../../i18n/en-US/text.ts';
import { allowsAnother, groupMove, hideChoice, removal, removeChoice } from './blockActionRules.mjs';

test('Hide hides all that are shown, a mix reads Hide, and only hidden blocks read Show', () => {
  const some = hideChoice([
    { place: 0, hidden: false, stays: false },
    { place: 2, hidden: true, stays: false },
  ]);
  assert.deepEqual(some, { action: 'hide', targets: [0], skipped: [] });
  const all = hideChoice([
    { place: 0, hidden: true, stays: false },
    { place: 2, hidden: true, stays: true },
  ]);
  assert.deepEqual(all, { action: 'show', targets: [0, 2], skipped: [] });
});

test('a block that stays shown is skipped by Hide and by Remove', () => {
  assert.deepEqual(
    hideChoice([
      { place: 0, hidden: false, stays: true },
      { place: 1, hidden: false, stays: false },
    ]),
    { action: 'hide', targets: [1], skipped: [0] },
  );
  assert.deepEqual(
    removeChoice([
      { place: 0, stays: true },
      { place: 1, stays: false },
    ]),
    { targets: [1], skipped: [0] },
  );
});

test('selected blocks move together past one part, not apart, not past an edge or a locked block', () => {
  const p = (gap = false, locked = false) => ({ gap, locked });
  const parts = [p(), p(true), p(), p(), p(), p(false, true)];
  assert.deepEqual(groupMove(parts, [2, 3], -1), { ok: true, first: 2, last: 3, past: 0, places: [0, 1] });
  assert.deepEqual(groupMove(parts, [2, 3], 1), { ok: true, first: 2, last: 3, past: 4, places: [3, 4] });
  assert.deepEqual(groupMove(parts, [0, 2], 1), { ok: true, first: 0, last: 2, past: 3, places: [1, 3] });
  assert.deepEqual(groupMove(parts, [0, 3], 1), { ok: false, why: 'apart' });
  assert.deepEqual(groupMove(parts, [0], -1), { ok: false, why: 'edge' });
  assert.deepEqual(groupMove(parts, [4], 1), { ok: false, why: 'locked' });
  assert.deepEqual(groupMove(parts, [5], -1), { ok: false, why: 'locked' });
  assert.deepEqual(groupMove(parts, [4], -3), { ok: true, first: 4, last: 4, past: 0, places: [0] });
  assert.deepEqual(groupMove(parts, [0], 4), { ok: false, why: 'locked' });
});

test('the last shown block of a kind the page needs stays, and a kind at its limit or not allowed gets no copy', () => {
  const blocks = [
    { id: 'a', type: 'posts', hidden: false },
    { id: 'b', type: 'posts', hidden: false },
    { id: 'c', type: 'posts', hidden: true },
    { id: 'd', type: 'search', hidden: false },
    { id: 'e', type: 'cards', hidden: false },
  ];
  const template = { required: ['posts'], locked: ['search'], max: { posts: 3, cards: 2 } };
  assert.deepEqual(removal(blocks, ['a', 'e'], template), { removed: ['a', 'e'], kept: [] });
  assert.deepEqual(removal(blocks, ['a', 'b', 'c', 'd', 'e'], template), { removed: ['b', 'c', 'e'], kept: ['a', 'd'] });
  assert.deepEqual(removal(blocks, ['a', 'b'], undefined), { removed: ['a', 'b'], kept: [] });
  const types = blocks.map(({ type }) => type);
  assert.deepEqual(
    ['posts', 'search', 'cards'].map((type) => allowsAnother(types, type, template)),
    [false, false, true],
  );
  assert.ok(allowsAnother(types, 'search', undefined));
  assert.ok(!allowsAnother(types, 'cards', { blocks: ['posts'] }));
});

test('the question before a removal names every block', () => {
  const names = ['Cards', 'Table', 'Tabs', 'List', 'Steps', 'Carousel'];
  const question = text.removeBlocks(names.length, names, ['Search']);
  for (const name of [...names, 'Search']) assert.match(question, new RegExp(name));
});
