import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBlock } from '../../../lib/blocks.mjs';
import { blockDiv, hasStoredForm, storedBlock } from '../../../lib/storage/pageFileBlocks.mjs';
import { changedBlockOf, newBlockOf, newRowsOf } from './newRows.mjs';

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

test('a save sends the blocks that changed since the page was opened, and none that only got a new time', () => {
  const page = { text: '::block{#a}\n::block{#b}\n::block{#c}' };
  const stored = ['a', 'b', 'c'].map((id) => ({ '@type': 'ItemList', '@id': id, heading: id, dateModified: '1' }));
  const now = [stored[0], { ...stored[1], heading: 'B' }, { ...stored[2], dateModified: '2', creativeWorkStatus: 'Draft' }];
  const byId = (rows) => new Map(rows.map((row) => [row['@id'], row]));
  assert.deepEqual(newRowsOf(page, page, byId(now), byId(stored)), [now[1]]);
  assert.deepEqual(newRowsOf({ text: '::block{#a}' }, page, byId(now), byId(stored)), []);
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

test('a changed setting keeps the IDs, the order and the fields of a block that no setting shows', () => {
  const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/images/a.png', description: 'A cat', width: 600 };
  const entry = (id, name, more = {}, position = id === 'one' ? 1 : 2) => ({
    '@type': 'ListItem',
    '@id': id,
    position,
    item: { '@type': 'Thing', name, ...more },
  });
  const row = {
    '@type': 'ItemList',
    '@id': 'cards',
    componentType: 'FilledCard',
    future: { kept: true },
    itemListElement: [entry('one', 'One', { image: photo, later: 1 }), entry('two', 'Two', { later: 2 })],
    dateModified: '2026-12-01T09:00:00.000Z',
  };
  const { props } = parseBlock(blockDiv(row));
  const [one, two] = props.items;
  const change = (items, more = {}) => changedBlockOf(row, props, { ...props, ...more, items });

  assert.deepEqual(change(props.items), row);
  assert.deepEqual(change([two, one]).itemListElement, [
    entry('two', 'Two', { later: 2 }, 1),
    entry('one', 'One', { image: photo, later: 1 }, 2),
  ]);
  assert.deepEqual(change([two]).itemListElement, [entry('two', 'Two', { later: 2 }, 1)]);
  const renamed = change([{ ...one, title: 'First' }, two]);
  assert.deepEqual(renamed, { ...row, itemListElement: [entry('one', 'First', { image: photo, later: 1 }), row.itemListElement[1]] });
  assert.equal(change(props.items, { design: 'elevated' }).componentType, 'ElevatedCard');

  const added = change([one, { title: 'New' }, two]);
  const { '@id': made } = added.itemListElement[1];
  assert.deepEqual(
    added.itemListElement.map((each) => each['@id']),
    ['one', made, 'two'],
  );
  const from = parseBlock(blockDiv(added)).props;
  const typedOn = changedBlockOf(added, from, { ...from, items: [one, { title: 'Newer' }, two] });
  assert.equal(typedOn.itemListElement[1]['@id'], made);
  assert.equal(typedOn.itemListElement[1].item.name, 'Newer');
});
