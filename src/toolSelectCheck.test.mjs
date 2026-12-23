import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('./editor/data/save/check.ts', import.meta.url), 'utf8');
const body = source.slice(source.indexOf('export function fieldProblem'), source.indexOf('/** As check, with the field'));

test('the "not an option" check skips a select that has optionsFrom', () => {
  const line = body.match(/if \(f\.type === 'select'[^\n]*\n[^\n]*notAnOption/)?.[0] ?? '';
  assert.match(line, /!f\.optionsFrom/);
  assert.match(line, /!f\.options\.some\(\(o\) => o\.value === v\)/);
});

test('a select without optionsFrom keeps the check, and the required and form checks stay', () => {
  assert.match(body, /f\.type === 'select' && f\.options && !f\.optionsFrom && !empty/);
  assert.match(body, /if \(f\.required && empty\) return both\(t\.check\.fillIn\(label\)\)/);
  assert.match(body, /problemOf\(f, v\)/);
});
