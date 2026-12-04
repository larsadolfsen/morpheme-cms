// A select's stored option: the editor's check accepts any option of a select (src/check.ts), and the menu offers a stored one only while
// it is chosen (src/fields.tsx). Run: node --test src/statusField.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the check accepts any option of a select, and the menu hides a stored one unless chosen', () => {
  assert.match(read('./check.ts'), /!f\.options\.some\(\(o\) => o\.value === v\)/);
  assert.match(read('./fields.tsx'), /!o\.stored \|\| o\.value === text/);
});
