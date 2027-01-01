import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeEdits } from './mergeEdits.mjs';

const partsOf = (text) =>
  [...text.trimEnd().matchAll(/(\n*)([^\n]+)/g)].map(([, gap, source]) => ({ gap, source, level: source.startsWith('# ') ? 1 : 0 }));

async function merge(before, mine, theirs, ...answers) {
  const asked = [];
  const merged = await mergeEdits(
    { before, mine, theirs },
    partsOf,
    async (...question) => (asked.push(question), answers.shift() ?? null),
  );
  return { merged, asked };
}
const mergeText = async (before, mine, theirs, ...answers) => {
  const { merged, asked } = await merge({ text: before }, { text: mine }, { text: theirs }, ...answers);
  return { text: merged?.text, asked: asked.map(([, ...versions]) => versions) };
};

test('what two people changed in different parts is kept, with each block either of them added, and nobody is asked', async () => {
  for (const [before, mine, theirs, merged] of [
    ['a\n\nb\n\nc\n', 'A\n\nb\n\nc\n', 'a\n\nb\n\nC\n\n::block{#b1}\n', 'A\n\nb\n\nC\n\n::block{#b1}\n'],
    ['a\n\nb', 'A\n\nb', 'a\n\nB', 'A\n\nB'],
    ['a\n\nb\n\nc', 'a\n\nc', 'a\n\nb\n\nc\n\nd', 'a\n\nc\n\nd'],
    ['## a\nb', '## a\n\nnew\n\nb', '## a\nb\n\nc', '## a\n\nnew\n\nb\n\nc'],
    ['a\n\na\n\nb', 'a\n\na\n\nB', 'x\n\na\n\na\n\nb', 'x\n\na\n\na\n\nB'],
    ['', 'a', '', 'a'],
    ['a\n\nb', 'A\n\nb', 'A\n\nb', 'A\n\nb'],
  ])
    assert.deepEqual(await mergeText(before, mine, theirs), { text: merged, asked: [] });
});

test('a part both changed is asked about, and a no to the question merges nothing', async () => {
  const both = ['a\n\nb\n\nc', 'A\n\nb\n\nc', 'x\n\nb\n\nC'];
  const asked = [[['A'], ['x']]];
  assert.deepEqual(await mergeText(...both, 'mine'), { text: 'A\n\nb\n\nC', asked });
  assert.deepEqual(await mergeText(...both, 'theirs'), { text: 'x\n\nb\n\nC', asked });
  assert.deepEqual(await mergeText(...both), { text: undefined, asked });
  assert.deepEqual((await mergeText('a\n\nb', 'A\n\nb', 'b', 'mine')).asked, [[['A'], []]]);
});

test('the image and the date are merged like the text, and the title is asked about once with its heading', async () => {
  const before = { name: 'One', text: '# One\n\na', image: { '@id': 'i1' }, datePublished: '2026-01-01', url: '/one/' };
  const mine = { ...before, name: 'Two', text: '# Two\n\na', image: { '@id': 'i2' } };
  const theirs = { ...before, name: 'Three', text: '# Three\n\nb', datePublished: '2026-01-02', url: '/three/' };
  const { merged, asked } = await merge(before, mine, theirs, 'mine');
  assert.deepEqual(merged, { ...theirs, name: 'Two', text: '# Two\n\nb', image: mine.image });
  assert.deepEqual(asked, [['text', ['# Two'], ['# Three']]]);
});
