import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatewayStorage } from './gateway/storage.mjs';
import { sqliteConnection } from './storage/connection.mjs';
import { openStorage } from './storage/storage.mjs';
import { fromItemList, toItemList } from './itemList.mjs';
import { readDynamic } from './dynamicBlock.mjs';

const WRITER = { kind: 'account', id: 'u5n2' };
const post = (id, name, datePublished, keywords) => ({
  '@type': 'BlogPosting',
  '@id': id,
  url: `/blog/${id}/`,
  name,
  datePublished,
  keywords,
  creativeWorkStatus: 'Published',
});
const typeOf = (address) => (address === '/blog/' ? 'BlogPosting' : undefined);

const open = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const posts = [
    post('p1', 'Vegan lasagne', '2026-12-01', ['recipes', 'vegan']),
    post('p2', 'Stew', '2026-12-05', ['recipes']),
    post('p3', 'News', '2026-12-09', ['news']),
  ];
  await storage.save(
    WRITER,
    posts.map((document) => ({ document, openedAt: null })),
  );
  for (const { '@id': id } of posts) await storage.publish(WRITER, id);
  return gatewayStorage(storage);
};

const names = (block) => block.itemListElement.map(({ item }) => item.name);
const dynamic = { '@type': 'ItemList', componentType: 'FilledCard', entryMode: 'dynamic', source: '/blog/' };

test('a dynamic block reads a content type, the newest first, as many as numberOfItems', async () => {
  const gateway = await open();
  const stored = { ...dynamic, numberOfItems: 2, itemListElement: [{ '@type': 'ListItem', position: 1, item: { name: 'Stored' } }] };
  assert.deepEqual(names(await readDynamic(gateway, stored, { typeOf })), ['News', 'Stew']);
  assert.deepEqual(stored.itemListElement.length, 1);
});

test('a tag in the filter picks the posts, and ascending order puts the oldest first', async () => {
  const gateway = await open();
  const filter = { match: 'all', rules: [{ field: 'keywords', comparison: 'contains', value: 'recipes' }] };
  const asc = 'https://schema.org/ItemListOrderAscending';
  assert.deepEqual(names(await readDynamic(gateway, { ...dynamic, filter }, { typeOf })), ['Stew', 'Vegan lasagne']);
  assert.deepEqual(names(await readDynamic(gateway, { ...dynamic, filter, itemListOrder: asc }, { typeOf })), ['Vegan lasagne', 'Stew']);
});

test('one document by @id gives one entry, and a static block keeps its stored entries', async () => {
  const gateway = await open();
  assert.deepEqual(names(await readDynamic(gateway, { ...dynamic, source: { '@id': 'p2' } }, { typeOf })), ['Stew']);
  const stored = { ...dynamic, entryMode: 'static', itemListElement: [] };
  assert.equal(await readDynamic(gateway, stored, { typeOf }), stored);
});

test('an unknown content type or a page: source has no entries, and a failed read throws', async () => {
  const gateway = await open();
  assert.deepEqual((await readDynamic(gateway, { ...dynamic, source: '/recipes/' }, { typeOf })).itemListElement, []);
  assert.deepEqual((await readDynamic(gateway, { ...dynamic, source: 'page:headings' }, { typeOf })).itemListElement, []);
  const failing = {
    get: async () => ({ ok: false, error: { message: 'down' } }),
    list: async () => ({ ok: false, error: { message: 'down' } }),
  };
  await assert.rejects(readDynamic(failing, dynamic, { typeOf }), /down/);
});

test('entryMode, tags and the stored entries round-trip through the block props, so switching back loses nothing', () => {
  const props = { design: 'filled', entryMode: 'dynamic', from: '/blog/', howMany: 3, tags: ['vegan'], items: [{ title: 'Kept' }] };
  const stored = toItemList('cards', props);
  assert.equal(stored.entryMode, 'dynamic');
  assert.equal(stored.source, '/blog/');
  assert.equal(stored.itemListElement.length, 1);
  assert.deepEqual(fromItemList('cards', stored), props);
});

test("a block's tags are the keywords rules of the stored filter, and a filter with more stays a filter", () => {
  const stored = toItemList('cards', { from: '/blog/', tags: ['vegan', 'news'] });
  assert.deepEqual(stored.filter, {
    match: 'any',
    rules: [
      { field: 'keywords', comparison: 'contains', value: 'vegan' },
      { field: 'keywords', comparison: 'contains', value: 'news' },
    ],
  });
  assert.deepEqual(fromItemList('cards', stored).tags, ['vegan', 'news']);
  const more = {
    '@type': 'ItemList',
    componentType: 'OutlinedCard',
    filter: { match: 'all', rules: [{ field: 'offers.price', comparison: 'lessThan', value: 20 }] },
  };
  const props = fromItemList('cards', more);
  assert.equal(props.tags, undefined);
  assert.deepEqual(props.filter, more.filter);
  assert.deepEqual(toItemList('cards', props).filter, more.filter);
});

test('an entry read from the database comes with its picture, its own settings over the record, and no alt on a decorative one', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const record = (id, rest) => ({
    '@type': 'ImageObject',
    '@id': id,
    contentUrl: `/images/${id}.jpg`,
    creativeWorkStatus: 'Published',
    ...rest,
  });
  const gateway = gatewayStorage(storage);
  for (const document of [
    { ...post('p1', 'Stew', '2026-12-05', []), image: { '@id': 'm1', description: 'Our stew' } },
    { ...post('p2', 'Swirl', '2026-12-01', []), image: { '@id': 'm2' } },
    record('m1', { description: 'A stew' }),
    record('m2', { description: 'A swirl', decorative: true }),
  ]) {
    await gateway.save(WRITER, [{ document, openedAt: null }]);
    await gateway.publish(WRITER, document['@id']);
  }
  const { items } = fromItemList('cards', await readDynamic(gateway, dynamic, { typeOf }));
  assert.deepEqual(
    items.map(({ image, alt }) => [image, alt]),
    [
      ['/images/m1.jpg', 'Our stew'],
      ['/images/m2.jpg', undefined],
    ],
  );
});
