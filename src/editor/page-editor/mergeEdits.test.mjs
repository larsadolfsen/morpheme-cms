import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeEdits } from './mergeEdits.mjs';

const partsOf = (text) =>
  [...text.trimEnd().matchAll(/(\n*)([^\n]+)/g)].map(([, gap, source]) => ({
    gap,
    source,
    level: source.startsWith('# ') ? 1 : source.startsWith('## ') ? 2 : 0,
    isList: source.startsWith('- '),
    marker: source.startsWith('<!--'),
  }));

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
    ['one two three\n\nb', 'one two four\n\nb', 'x\n\none two three\n\nb', 'x\n\none two four\n\nb'],
    ['one two three\n\nb', 'one two four\n\nnew\n\nb', 'one two three\n\nB', 'one two four\n\nnew\n\nB'],
    ['one two three\n\nb', 'one two three four', 'one two three\n\nb\n\nc', 'one two three four\n\nc'],
    ['a', 'a\n\nmine', 'a\n\ntheirs', 'a\n\ntheirs\n\nmine'],
    ['a\n\nb\n\nc\n\nd', 'b\n\nc\n\nd\n\na', 'b\n\nc\n\na\n\nd', 'b\n\nc\n\na\n\nd'],
    ['a', 'a\n\n- mine', 'a\n\n- theirs', 'a\n\n- theirs\n\n* mine'],
    ['a one two\n\nb\n\nc', 'b\n\nc\n\na one two', 'a one three\n\nb\n\nc', 'b\n\nc\n\na one three'],
    ['a one two\n\nb\n\nc', 'a one three\n\nb\n\nc', 'b\n\nc\n\na one two', 'b\n\nc\n\na one three'],
    ['a\n\nb\n\nc', 'c\n\nb\n\na', 'A\n\nb\n\nc', 'c\n\nb\n\nA'],
    ['hello\n\nb\n\nc', 'hello\n\nb\n\nc\n\nb', 'b\n\nhello\n\nb\n\nc', 'b\n\nhello\n\nb\n\nc\n\nb'],
    ['## One\n\na', '## One\n\na\n\nmine', '## One\n\na\n\n## New\n\nx', '## One\n\na\n\nmine\n\n## New\n\nx'],
    ['a\n\n## B\n\nb', 'a\n\n## New\n\nx\n\n## B\n\nb', 'a\n\n<!-- s -->\n\n## B\n\nb', 'a\n\n## New\n\nx\n\n<!-- s -->\n\n## B\n\nb'],
    ['a\n\n## B', '<!-- s -->\n\n## B', '## B\n\na', '<!-- s -->\n\n## B'],
    ['a b c d e f\n\ng', 'a b c d\n\ne f\n\ng', 'a b c d e f\n\nG', 'a b c d\n\ne f\n\nG'],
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
  assert.deepEqual(await mergeText('p one\n\nq two', 'q two more\n\nnew', 'p one\n\nq two again', 'theirs'), {
    text: 'q two again\n\nnew',
    asked: [[['q two more'], ['q two again']]],
  });
});

test('a marker or a label on a section the other one deleted is asked about, and never moves to the next section', async () => {
  const both = ['a\n\n## B\n\n## C', 'a\n\n## C', 'a\n\n<!-- s -->\n\n## B\n\n## C'];
  const asked = [[[], ['<!-- s -->', '## B']]];
  assert.deepEqual(await mergeText(...both, 'mine'), { text: 'a\n\n## C', asked });
  assert.deepEqual(await mergeText(...both, 'theirs'), { text: both[2], asked });
  const changed = ['a\n\n<!-- s -->\n\n## B\n\n## C', 'a\n\n## C', 'a\n\n<!-- t -->\n\n## B\n\n## C'];
  assert.deepEqual(await mergeText(...changed, 'theirs'), { text: changed[2], asked: [[[], ['<!-- t -->', '## B']]] });
  const renamed = ['<!-- s -->\n\n## B', '<!-- s -->\n\n## New', '<!-- t -->\n\n## B'];
  assert.deepEqual(await mergeText(...renamed), { text: '<!-- t -->\n\n## New', asked: [] });
});

test('a paragraph one of them split or joined is asked about whole, so no piece of it comes twice', async () => {
  const split = ['a b c d e f', 'a b c d\n\ne f', 'a b c d e g'];
  const asked = [[['a b c d', 'e f'], ['a b c d e g']]];
  assert.deepEqual(await mergeText(...split, 'theirs'), { text: 'a b c d e g', asked });
  assert.deepEqual(await mergeText(...split, 'mine'), { text: 'a b c d\n\ne f', asked });
  const joined = ['a b c d\n\ne f\n\nz', 'a b c d e f\n\nz', 'a b c d\n\n::block{#b1}\n\ne g\n\nz'];
  assert.equal((await mergeText(...joined, 'theirs')).text, 'a b c d\n\ne g\n\n::block{#b1}\n\nz');
  assert.equal((await mergeText(...joined, 'mine')).text, 'a b c d e f\n\n::block{#b1}\n\nz');
});

test('a block either of them added stays, whoever wins the text beside it', async () => {
  for (const side of ['mine', 'theirs'])
    assert.deepEqual(
      await mergeText('a\n\nb\n\nc', 'X\n\nb\n\nc', '::block{#b1}\n\nA\n\nc', side).then(({ text }) => text.includes('::block{#b1}')),
      true,
    );
});

test('the image and the date are merged like the text, and the title is asked about once with its heading', async () => {
  const before = { name: 'One', text: '# One\n\na', image: { '@id': 'i1' }, datePublished: '2026-01-01', url: '/one/' };
  const mine = { ...before, name: 'Two', text: '# Two\n\na', image: { '@id': 'i2' } };
  const theirs = { ...before, name: 'Three', text: '# Three\n\nb', datePublished: '2026-01-02', url: '/three/' };
  const { merged, asked } = await merge(before, mine, theirs, 'mine');
  assert.deepEqual(merged, { ...theirs, name: 'Two', text: '# Two\n\nb', image: mine.image });
  assert.deepEqual(asked, [['text', ['# Two'], ['# Three']]]);
});
