// Tests for lib/colors.ts: the page colour and the colours the demo has.
// Run: node --test lib/colors.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { colorProblems, pageColor } from './colors.ts';

test('the page colour of the editor is Surface', () => {
  assert.equal(pageColor({ surface: '#f9f9ff', 'surface-container': '#ededf4' }), '#f9f9ff');
});

test("the demo's colours are all colours and readable", () => {
  const current = JSON.parse(readFileSync(new URL('../demo/src/data/colors.json', import.meta.url), 'utf8'));
  assert.deepEqual(colorProblems(current, Object.keys(current.light)), []);
});
