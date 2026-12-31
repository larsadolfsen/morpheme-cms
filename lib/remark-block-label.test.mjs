import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { blockHtml, UNKNOWN_BLOCK } from './blocks.mjs';
import { blockLabelMarkdown, blockLabelsInMarkdown, remarkBlockLabels } from './remark-block-label.mjs';

const through = (markdown) =>
  String(unified().use(remarkParse).use(remarkGfm).use(remarkBlockLabels).use(remarkStringify, { bullet: '-' }).processSync(markdown));
const items = [{ title: 'One' }];
const cardItems = [{ title: 'One' }];

test('the label is a line before the block, and the block keeps the rest', () => {
  assert.equal(
    blockLabelMarkdown('steps', { eyebrow: 'How it works', heading: 'Three steps', items }),
    `<p class="mo-typescale-label-medium">How it works</p>\n\n${blockHtml('steps', { heading: 'Three steps', items })}`,
  );
});

test('an empty label is dropped and the block is written without it', () => {
  assert.equal(blockLabelMarkdown('steps', { eyebrow: '  ', items }), blockHtml('steps', { items }));
});

test('a block without a label, a hidden one, and one the editor may not know stay as they are', () => {
  assert.equal(blockLabelMarkdown('steps', { items }), null);
  assert.equal(blockLabelMarkdown('steps', { hidden: true, eyebrow: 'A', items }), null);
  assert.equal(blockLabelMarkdown(UNKNOWN_BLOCK, { '@type': 'ItemList', eyebrow: 'A' }), null);
  assert.equal(blockLabelMarkdown('gone/agenda', { '@type': 'ItemList', eyebrow: 'A' }), null);
});

test('the label keeps its characters', () => {
  assert.match(
    blockLabelMarkdown('faq', { eyebrow: 'Fast & <safe>', items }),
    /^<p class="mo-typescale-label-medium">Fast &amp; &lt;safe&gt;<\/p>/,
  );
});

test('the plugin moves the label of each block, and leaves the rest of the text alone', () => {
  const text = `Intro.\n\n${blockHtml('cards', { eyebrow: 'A', heading: 'B', items: cardItems })}\n\nAfter.\n`;
  assert.equal(
    through(text),
    `Intro.\n\n<p class="mo-typescale-label-medium">A</p>\n\n${blockHtml('cards', { heading: 'B', items: cardItems })}\n\nAfter.\n`,
  );
});

test('it is the same once it is done', () => {
  const once = through(blockHtml('cards', { eyebrow: 'A', heading: 'B', items: cardItems }));
  assert.equal(through(once), once);
});

test('as lines, a fenced block is left alone', () => {
  const block = blockHtml('steps', { eyebrow: 'A', items });
  assert.equal(blockLabelsInMarkdown('```\n' + block + '\n```'), '```\n' + block + '\n```');
  assert.match(blockLabelsInMarkdown(block), /^<p class="mo-typescale-label-medium">A<\/p>\n\n<div data-block="steps"/);
});
