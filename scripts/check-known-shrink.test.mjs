import assert from 'node:assert/strict';
import { test } from 'node:test';
import { added } from './check-known-shrink.mjs';

test('a known list may lose entries but not gain one, also a repeat of a text in a file', () => {
  const before = { 'a.css': ['font-weight: 500', 'font-weight: 500'], classes: ['mo-editor-x'] };
  assert.deepEqual(added(before, { 'a.css': ['font-weight: 500'], classes: [] }), []);
  assert.deepEqual(added(before, before), []);
  assert.deepEqual(added(before, { 'a.css': ['font-weight: 500', 'font-weight: 500', 'font-weight: 500'], classes: ['mo-editor-x'] }), [
    'a.css: font-weight: 500',
  ]);
  assert.deepEqual(added(before, { ...before, classes: ['mo-editor-x', 'mo-editor-y'] }), ['classes: mo-editor-y']);
});
