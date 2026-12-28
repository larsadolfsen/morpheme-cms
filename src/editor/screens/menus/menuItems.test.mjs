import assert from 'node:assert/strict';
import { test } from 'node:test';
import { movedTo, rowsOf, withoutLink } from './menuItems.mjs';

const item = (id, hasPart) => ({ '@id': id, ...(hasPart ? { hasPart } : {}) });

test('an item moves under another and back with its sub-items, and a folded item hides its levels', () => {
  const items = [item('a'), item('b', [item('c')])];
  const nested = movedTo(items, { id: 'b', parent: 'a', before: null });
  assert.deepEqual(nested, [item('a', [item('b', [item('c')])])]);
  assert.deepEqual(movedTo(nested, { id: 'b', parent: null, before: null }), items);
  assert.deepEqual(movedTo(items, { id: 'b', parent: null, before: 'a' }), [item('b', [item('c')]), item('a')]);
  assert.deepEqual(rowsOf(nested, new Set(['a'])), [{ id: 'a', depth: 0, below: 2 }]);
});

test('an item without a link is named, also before it has a sub-item', () => {
  const pages = new Map([['p1', { url: '/about/' }]]);
  const more = { ...item('b'), name: 'More' };
  const items = [{ ...item('a'), name: 'About', about: { '@id': 'p1' } }, more, { ...item('c'), name: 'Shop', url: '/shop/' }];
  assert.deepEqual(withoutLink(items, pages), ['More']);
  assert.deepEqual(withoutLink([{ ...more, hasPart: items }], pages), ['More']);
});
