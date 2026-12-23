import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('problemAt makes a field its own checks only through fieldProblem', () => {
  const source = read('./editor/data/save/check.ts');
  const at = source.slice(source.indexOf('export function problemAt'), source.indexOf('// The value as it is saved'));
  assert.match(at, /fieldProblem\(f, v, label\)/);
  for (const own of ['t.check.fillIn', 't.check.notAnOption', 'problemOf(f, v)'])
    assert.ok(!at.includes(own), `problemAt checks ${own} itself, not through fieldProblem`);
});

test('the editor gives a text field its fieldProblem as its validity and its line', () => {
  const fields = read('./editor/blocks/fields/FieldControl.tsx');
  assert.match(fields, /fieldProblem\(field, value\)/);
  assert.equal((fields.match(/\{\.\.\.textProps\}/g) ?? []).length, 3, 'the text, number and string fields are given it');
  const text = read('../theme/ui/TextField.tsx');
  assert.match(text, /setCustomValidity\(invalid && invalidText \? invalidText : ''\)/);
});
