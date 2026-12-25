import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { patchMarkdown, PatchRefused } from './markdownPatch.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';

const CONTENT = new URL('../../demo/src/content/', import.meta.url).pathname;

const documentsOf = (source, kind, slug) => {
  const media = new Map();
  const made = documentsFromMarkdown(source, { kind, slug, newId: idMaker(new Set()), media });
  const [page, ...blocks] = made.documents;
  return { made, page, rows: new Map([...blocks, ...media.values()].map((row) => [row['@id'], row])) };
};

const demo = async () => {
  const found = [];
  for (const [kind, folder] of [
    ['page', 'pages'],
    ['post', 'blog'],
  ])
    for (const name of (await readdir(join(CONTENT, folder))).filter((each) => each.endsWith('.md'))) {
      const source = await readFile(join(CONTENT, folder, name), 'utf8');
      const slug = name.slice(0, -'.md'.length);
      const made = documentsOf(source, kind, slug);
      if (!made.made.problems.length) found.push({ kind, slug, source, ...made });
    }
  return found;
};

test('a save of an unchanged document gives every demo page and post back byte for byte', async () => {
  const files = await demo();
  assert.ok(files.length > 10);
  for (const { kind, slug, source, page, rows } of files) assert.equal(patchMarkdown(source, page, rows, { kind, slug }), source, slug);
});

test('a save that changes one field changes only that field, and leaves what the data model has no place for', async () => {
  const files = await demo();
  for (const { kind, slug, source, page, rows } of files) {
    const first = patchMarkdown(source, { ...page, name: 'A new title' }, rows, { kind, slug });
    const written = documentsOf(first, kind, slug);
    assert.deepEqual(written.page, { ...page, name: 'A new title' }, slug);
    assert.deepEqual(written.rows, rows, slug);
    const next = patchMarkdown(first, { ...written.page, name: 'Another title' }, written.rows, { kind, slug });
    const was = first.split('\n');
    assert.equal(next.split('\n').filter((line, index) => line !== was[index]).length, 1, slug);
  }
});

test('a key the data model has no place for stays, and keywords stay under the key the file uses', () => {
  const source = '---\ntitle: "Old"\ntemplate: wide\nupdated: 2026-01-02\ncategories: [a, b]\n---\n\nHello\n';
  const { page, rows } = documentsOf(source, 'page', 'x');
  const next = patchMarkdown(source, { ...page, name: 'New', keywords: ['a', 'c'] }, rows, { kind: 'page', slug: 'x' });
  assert.match(next, /template: wide/);
  assert.match(next, /updated: 2026-01-02/);
  assert.match(next, /title: "New"/);
  assert.match(next, /categories: \[a, c\]/);
  assert.doesNotMatch(next, /keywords:/);
});

test('a text change keeps the blocks the document did not change, and a file with both keywords and categories refuses a change to them', () => {
  const source =
    '---\nid: p1\ntitle: "T"\n---\n\nHello\n\n<div data-block="buttons" data-props="{&quot;@id&quot;:&quot;b1&quot;,&quot;items&quot;:[{&quot;label&quot;:&quot;A&quot;,&quot;url&quot;:&quot;/a/&quot;}]}"></div>\n\nBye\n';
  const { made, page, rows } = documentsOf(source, 'page', 'x');
  assert.deepEqual(made.problems, []);
  const next = patchMarkdown(source, { ...page, text: page.text.replace('Hello', 'Hi') }, rows, { kind: 'page', slug: 'x' });
  assert.equal(next, source.replace('Hello', 'Hi'));
  const both = '---\ntitle: "T"\nkeywords: "a"\ncategories: [b]\n---\n\nHi\n';
  const parts = documentsOf(both, 'page', 'y');
  assert.throws(() => patchMarkdown(both, { ...parts.page, keywords: ['z'] }, parts.rows, { kind: 'page', slug: 'y' }), PatchRefused);
});

test('a changed block is written again and the block next to it stays as the file has it', () => {
  const div = (label) =>
    `<div data-block="buttons" data-props="{&quot;@id&quot;:&quot;block${label}&quot;,&quot;items&quot;:[{&quot;label&quot;:&quot;${label}&quot;,&quot;url&quot;:&quot;/a/&quot;}]}"></div>`;
  const source = `---\ntitle: "T"\n---\n\n${div('A')}\n\nMiddle\n\n${div('B')}\n`;
  const { made, page, rows } = documentsOf(source, 'page', 'x');
  assert.deepEqual(made.problems, []);
  const [first, second] = [...page.text.matchAll(/::block\{#([^}]+)\}/g)].map((match) => match[1]);
  const row = rows.get(first);
  const edited = new Map(rows).set(first, {
    ...row,
    itemListElement: [{ ...row.itemListElement[0], item: { ...row.itemListElement[0].item, name: 'Changed' } }],
  });
  const next = patchMarkdown(source, page, edited, { kind: 'page', slug: 'x' });
  assert.ok(next.endsWith(`${div('B')}\n`));
  assert.notEqual(next, source);
  assert.ok(rows.has(second));
});
