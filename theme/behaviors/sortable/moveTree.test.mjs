import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveInfo, placeAt, stepMove } from './moveTree.mjs';

const rows = [
  { id: 'a', depth: 0 },
  { id: 'a1', depth: 1 },
  { id: 'b', depth: 0 },
  { id: 'c', depth: 0 },
  { id: 'c1', depth: 1 },
];

test('a row dragged sideways becomes a sub-item of the row above, with its own sub-items', () => {
  assert.deepEqual(placeAt(rows, 'c', 2, 1, Infinity), { id: 'c', depth: 1, parent: 'a', before: null });
  assert.deepEqual(placeAt(rows, 'b', 1, 0, Infinity), { id: 'b', depth: 1, parent: 'a', before: 'a1' });
});

test('the depth never splits a parent from its sub-items or passes the deepest level', () => {
  assert.equal(placeAt(rows, 'b', 1, 5, 1).depth, 1);
  assert.equal(placeAt(rows, 'b', 0, 1, Infinity).depth, 0);
  assert.equal(placeAt(rows, 'c', 1, 1, 1), null);
  assert.equal(placeAt(rows, 'b', 2, 1, 0).depth, 0);
  assert.equal(placeAt([{ id: 'closed', depth: 0, below: 1 }, rows[2]], 'b', 1, 1, Infinity).depth, 0);
});

test('the menu moves give the same answer as a drag, or null where there is nowhere to go', () => {
  assert.deepEqual(stepMove(rows, 'b', 'up'), { id: 'b', parent: null, before: 'a' });
  assert.deepEqual(stepMove(rows, 'b', 'down'), { id: 'b', parent: null, before: null });
  assert.deepEqual(stepMove(rows, 'b', 'in', Infinity), { id: 'b', parent: 'a', before: null });
  assert.deepEqual(stepMove(rows, 'a1', 'out'), { id: 'a1', parent: null, before: 'b' });
  assert.equal(stepMove(rows, 'a', 'up'), null);
  assert.equal(stepMove(rows, 'c', 'in', 1), null);
  assert.deepEqual(moveInfo(rows, stepMove(rows, 'b', 'in', 1)), { id: 'b', level: 2, numberOfItems: 2, position: 2 });
});
