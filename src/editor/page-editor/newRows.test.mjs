import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBlock } from '../../../lib/blocks.mjs';
import { blockDiv, hasStoredForm, storedBlock } from '../../../lib/storage/pageFileBlocks.mjs';
import { newBlockOf, newRowsOf } from './newRows.mjs';

test('a save sends the blocks that are new to the page, those inside them and their media, and no page they link to', () => {
  const rows = [
    { '@type': 'ItemList', '@id': 'old' },
    { '@type': 'ItemList', '@id': 'new', text: '::block{#inside}', itemListElement: [{ item: { '@id': 'about' } }] },
    { '@type': 'ItemList', '@id': 'inside', itemListElement: [{ item: { '@type': 'ImageObject', '@id': 'photo' } }] },
    { '@type': 'WebPage', '@id': 'about' },
    { '@type': 'ImageObject', '@id': 'photo' },
    { '@type': 'ImageObject', '@id': 'other' },
  ];
  const sent = newRowsOf(
    { text: '::block{#old}\n::block{#new}' },
    { text: '::block{#old}' },
    new Map(rows.map((row) => [row['@id'], row])),
  );
  assert.deepEqual(
    sent.map((row) => row['@id']),
    ['new', 'inside', 'photo'],
  );
});

test('a block from the insert dialog is stored as a page file holds it, with short IDs of its own', () => {
  const block = newBlockOf('cards', { items: [{ title: 'Hours "now"', image: '/images/a.png', alt: 'A cat' }] });
  const [{ '@id': entry, item }] = block.itemListElement;
  assert.equal(block['@type'], 'ItemList');
  assert.equal(new Set([block['@id'], entry]).size, 2);
  assert.ok([block['@id'], entry].every((id) => /^[\da-f]{8}$/.test(id)));
  assert.equal(item.name, 'Hours "now"');
});

test('a cookie list from the insert dialog is a bare WebPageElement, and keeps its ID in the page', () => {
  const block = newBlockOf('cookies', {});
  assert.deepEqual(block, { '@type': 'WebPageElement', componentType: 'CookieList', '@id': block['@id'] });
  assert.ok(hasStoredForm('cookies'));
  assert.deepEqual(storedBlock('cookies', blockDiv(block).match(/data-props="([^"]*)"/)?.[1]), block);
  assert.deepEqual(parseBlock(blockDiv(block)), { type: 'cookies', props: { '@id': block['@id'] } });
});
