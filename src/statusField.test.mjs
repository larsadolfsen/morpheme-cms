import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the status of pages and posts lists Scheduled as a stored option', () => {
  const source = read('../defaults/collections.ts');
  const block = source.slice(source.indexOf('const status = '), source.indexOf('const seo'));
  assert.match(block, /value: 'scheduled'[^}]*stored: true/);
  assert.match(block, /value: 'draft'/);
});

test('the check accepts any option of a select, and the menu hides a stored one unless chosen', () => {
  assert.match(read('./editor/data/save/check.ts'), /!f\.options\.some\(\(o\) => o\.value === v\)/);
  assert.match(read('./editor/blocks/fields/FieldControl.tsx'), /!o\.stored \|\| o\.value === text/);
});
