// Tests for src/vagueLink.ts (the vague link texts) and for the slugs of src/examples.ts and
// src/schema.ts. Run: node --test src/vagueLink.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isVague, vagueLinks } from './vagueLink.ts';

test('"read more" is vague, whatever the case and punctuation', () => {
  assert.equal(isVague('read more', vagueLinks), true);
  assert.equal(isVague('Read   more...', vagueLinks), true);
});

test('a descriptive link text is not vague', () => {
  assert.equal(isVague('Our prices for 2026', vagueLinks), false);
});

// The slug helpers are private or need Vite (./i18n), so each one's source is read and evaluated as it stands.
const helper = (file, start) => {
  const src = readFileSync(new URL(file, import.meta.url), 'utf8');
  const from = src.indexOf(start);
  assert.notEqual(from, -1, `${start} is in ${file}`);
  const end = src.indexOf(';\n', from);
  const body = src
    .slice(from, end)
    .replace(/^(export )?const \w+ = /, '')
    .replace(/\((\w+): string\)/, '($1)');
  return new Function(`return ${body};`)();
};

test('the slug of "S\u00f8ren \u00c6blegaard" in examples.ts is the same as before', () => {
  const slug = helper('./examples.ts', 'const slug = (s: string)');
  assert.equal(slug('S\u00f8ren \u00c6blegaard'), 'soeren-aeblegaard');
});

test('the slug of "S\u00f8ren \u00c6blegaard" in schema.ts is the same as before', () => {
  const slugify = helper('./schema.ts', 'export const slugify = (title: string)');
  assert.equal(slugify('S\u00f8ren \u00c6blegaard'), 'soeren-aeblegaard');
});
