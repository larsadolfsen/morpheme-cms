import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newRowsOf } from './newRows.mjs';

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
