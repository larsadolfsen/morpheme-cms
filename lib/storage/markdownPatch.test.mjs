import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { PatchRefused } from './markdownExport.mjs';
import { patchMarkdown } from './markdownPatch.mjs';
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

const section = (id, name) =>
  `:::block{#${id}}\n{"@type":"ItemList","componentType":"FilledButton","itemListElement":[{"@type":"ListItem","@id":"${id}e","position":1,"componentType":"FilledButton","item":{"@type":"Thing","name":"${name}"},"url":"/a/"}]}\n:::`;

test('a save of an unchanged document gives every demo page and post back byte for byte', async () => {
  const files = await demo();
  assert.ok(files.length > 10);
  for (const { kind, slug, source, page, rows } of files) assert.equal(patchMarkdown(source, page, rows, { kind, slug }), source, slug);
});

test('a save that changes one field changes only that field, and leaves what the data model has no place for', async () => {
  const files = await demo();
  for (const { kind, slug, source, page, rows } of files) {
    const next = patchMarkdown(source, { ...page, name: 'A new title' }, rows, { kind, slug });
    const was = source.split('\n');
    const now = next.split('\n');
    const differing = now.filter((line, index) => line !== was[index] || was.length !== now.length);
    assert.match(next, /^---\r?\ntitle: A new title|title: "?A new title"?/m, slug);
    assert.ok(differing.length <= 2, `${slug}: ${differing.length} lines changed`);
    assert.equal(next.replace(/^title: .*$/m, '').replace(/\n+/g, '\n'), source.replace(/^title: .*$/m, '').replace(/\n+/g, '\n'), slug);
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

test('a text of several lines is written as one value, and the next line stays its own', () => {
  const source = '---\ntitle: A\ndescription: |\n  one\n  two\norder: 3\n---\n\nHello\n';
  const { page, rows } = documentsOf(source, 'page', 'x');
  for (const description of ['three', 'three\nfour', '\nid: b']) {
    const next = patchMarkdown(source, { ...page, description, seoTitle: description }, rows, { kind: 'page', slug: 'x' });
    const now = documentsOf(next, 'page', 'x').page;
    assert.deepEqual([now.name, now.description, now.seoTitle, now.position], ['A', description, description, 3], next);
  }
});

test('a text change keeps the blocks the document did not change, and a file with both keywords and categories refuses a change to them', () => {
  const source = `---\nid: pg1\ntitle: "T"\n---\n\nHello\n\n${section('blk1', 'A')}\n\nBye\n`;
  const { made, page, rows } = documentsOf(source, 'page', 'x');
  assert.deepEqual(made.problems, []);
  const next = patchMarkdown(source, { ...page, text: page.text.replace('Hello', 'Hi') }, rows, { kind: 'page', slug: 'x' });
  assert.equal(next, source.replace('Hello', 'Hi'));
  const twice = source.replace('Bye', `Bye\n\n${section('blk1', 'B')}`);
  const copies = documentsOf(twice, 'page', 'x');
  const kept = patchMarkdown(twice, { ...copies.page, text: copies.page.text.replace('Hello', 'Hi') }, copies.rows, {
    kind: 'page',
    slug: 'x',
  });
  assert.deepEqual(
    [...kept.matchAll(/"name": ?"([AB])"/g)].map(([, name]) => name),
    ['A', 'B'],
    'two blocks with one ID stay two blocks',
  );
  const both = '---\ntitle: "T"\nkeywords: "a"\ncategories: [b]\n---\n\nHi\n';
  const parts = documentsOf(both, 'page', 'y');
  assert.throws(() => patchMarkdown(both, { ...parts.page, keywords: ['z'] }, parts.rows, { kind: 'page', slug: 'y' }), PatchRefused);
});

test('a changed block is written again and the block next to it stays as the file has it', () => {
  const source = `---\nid: pg1\ntitle: "T"\n---\n\n${section('blk1', 'A')}\n\nMiddle\n\n${section('blk2', 'B')}\n`;
  const { made, page, rows } = documentsOf(source, 'page', 'x');
  assert.deepEqual(made.problems, []);
  const [first, second] = [...page.text.matchAll(/::block\{#([^}]+)\}/g)].map((match) => match[1]);
  const row = rows.get(first);
  const edited = new Map(rows).set(first, {
    ...row,
    itemListElement: [{ ...row.itemListElement[0], item: { ...row.itemListElement[0].item, name: 'Changed' } }],
  });
  const next = patchMarkdown(source, page, edited, { kind: 'page', slug: 'x' });
  assert.ok(next.endsWith(`${section('blk2', 'B')}\n`));
  assert.match(next, /:::block\{#blk1\}\n[^]*"name": "Changed"[^]*\n:::\n\nMiddle/);
  assert.ok(rows.has(second));
});

test('a line for no block is saved as text, and a block that is gone from the page is not', () => {
  const source = `---\nid: pg1\ntitle: "T"\n---\n\nWrite \`::block{#x1}\`\n\n::block{#gone}\n\n${section('blk1', 'A')}\n`;
  const { page, rows } = documentsOf(source, 'page', 'x');
  const save = (text, from = rows) => patchMarkdown(source, { ...page, text }, from, { kind: 'page', slug: 'x' });
  assert.equal(save(page.text.replace('Write', 'Type')), source.replace('Write', 'Type'));
  assert.equal(save(`${page.text}\n\n::block{#x2}`), `${source.trimEnd()}\n\n::block{#x2}\n`);
  assert.throws(() => save(page.text, new Map()), PatchRefused);
});
