import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { allOf, range, toggle } from './blockSelectionRules.mjs';

test('toggle adds a place in the order of the text and takes it out again', () => {
  assert.deepEqual(toggle([2], 0), [0, 2]);
  assert.deepEqual(toggle([0, 2], 2), [0]);
});

test('range adds every block between two places, either way round, without a start only one', () => {
  const blocks = [1, 3, 4, 7];
  assert.deepEqual(range([1], blocks, 1, 4), [1, 3, 4]);
  assert.deepEqual(range([7], blocks, 7, 3), [3, 4, 7]);
  assert.deepEqual(range([], blocks, undefined, 4), [4]);
  assert.deepEqual(range([1], blocks, 1, 2), [1]);
  assert.deepEqual(allOf(blocks), blocks);
});
