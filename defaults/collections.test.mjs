import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('./collections.ts', import.meta.url), 'utf8');

const definition = (name) => {
  const start = source.search(new RegExp(`^const ${name}\\b`, 'm'));
  if (start < 0) return '';
  const rest = source.slice(start + 1);
  const end = rest.search(/^(const|export|\/\/)/m);
  return end < 0 ? rest : rest.slice(0, end);
};

const fieldsOf = (id) => {
  const start = source.indexOf(`id: '${id}',`);
  assert.ok(start > 0, `collection ${id} not found`);
  const end = source.indexOf('kind:', start);
  const block = source.slice(start, end < 0 ? undefined : end);
  const fields = block.slice(block.indexOf('fields: ['));
  const shared = [...fields.matchAll(/^\s*(?:\.\.\.)?([A-Za-z]+)(?:\(\))?,\s*$/gm)].map((m) => definition(m[1]));
  return [fields, ...shared].flatMap((text) => [...text.matchAll(/name: '([^']+)'/g)].map((m) => m[1]));
};

test('a page has no image at the top', () => {
  const names = fieldsOf('pages');
  assert.ok(names.includes('shareImage'), 'the share image stays');
  for (const name of ['image', 'imageAlt', 'imageDecorative']) assert.ok(!names.includes(name), `pages has the field ${name}`);
});

test('a blog post keeps its image at the top', () => {
  const names = fieldsOf('blog');
  for (const name of ['image', 'imageAlt', 'imageDecorative']) assert.ok(names.includes(name), `posts lacks the field ${name}`);
});
