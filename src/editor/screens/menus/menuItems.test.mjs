import assert from 'node:assert/strict';
import { test } from 'node:test';
import { movedIn, movedOut, moved } from './menuItems.mjs';

const item = (id, hasPart) => ({ '@id': id, ...(hasPart ? { hasPart } : {}) });

test('an item moves in under the one above and out again with its sub-items', () => {
  const items = [item('a'), item('b', [item('c')])];
  const nested = movedIn(items, 'b');
  assert.deepEqual(nested, [item('a', [item('b', [item('c')])])]);
  assert.deepEqual(movedOut(nested, 'b'), items);
  assert.equal(movedIn(items, 'a'), items);
  assert.deepEqual(moved(items, 'b', -1), [item('b', [item('c')]), item('a')]);
});
