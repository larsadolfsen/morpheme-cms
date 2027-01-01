import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { inRequest, tagsRead } from '../requestOnce.mjs';
import { sqliteConnection } from './connection.mjs';
import { liveLoader } from './liveLoader.mjs';
import { openStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const published = (document) => ({ creativeWorkStatus: 'Published', ...document });
const image = published({ '@type': 'ImageObject', '@id': 'm3q7z', contentUrl: '/media/lasagne.jpg', description: 'A lasagne' });
const author = published({ '@type': 'Person', '@id': 'u5n2', name: 'Ada', email: 'ada@example.com' });
const post = (id, name, extra = {}) =>
  published({ '@type': 'BlogPosting', '@id': id, url: `/blog/${id}/`, name, datePublished: '2026-12-01', keywords: ['recipes'], ...extra });

const open = async (documents) => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  for (const { '@id': id } of documents) await gateway.publish(writer, id);
  return liveLoader(gateway, { type: 'BlogPosting' });
};

test('a post comes back with its image and author filled in, and the author keeps no private field', async () => {
  const loader = await open([image, author, post('p1', 'Lasagne', { image: { '@id': 'm3q7z' }, author: { '@id': 'u5n2' } })]);
  const entry = await loader.loadEntry({ filter: { url: '/blog/p1/' } });
  assert.equal(entry.data.image.contentUrl, '/media/lasagne.jpg');
  assert.equal(entry.data.image.description, undefined);
  assert.equal(entry.data.author.name, 'Ada');
  assert.equal(entry.data.author.email, undefined);
  assert.ok(entry.cacheHint.tags.includes('m3q7z'));
});

test('an image with its own alt text, caption or crop comes back as the full record with the values of this use', async () => {
  const use = { '@id': 'm3q7z', description: 'Dinner', focalPoint: [0.5, 0.2] };
  const missing = { '@type': 'ImageObject', '@id': 'gone1', caption: 'Gone' };
  const loader = await open([image, post('p1', 'Lasagne', { image: use, associatedMedia: [missing] })]);
  const entry = await loader.loadEntry({ filter: { url: '/blog/p1/' } });
  assert.equal(entry.data.image.contentUrl, '/media/lasagne.jpg');
  assert.equal(entry.data.image.description, 'Dinner');
  assert.deepEqual(entry.data.image.focalPoint, [0.5, 0.2]);
  assert.deepEqual(entry.data.associatedMedia, []);
  assert.ok(entry.cacheHint.tags.includes('m3q7z'));
});

test('a collection filters by keyword, limits and sorts newest first', async () => {
  const loader = await open([
    post('p1', 'Old', { datePublished: '2026-01-01' }),
    post('p2', 'New', { datePublished: '2026-12-01' }),
    post('p3', 'Other', { keywords: ['news'] }),
  ]);
  const { entries, tags } = await inRequest(async () => ({
    ...(await loader.loadCollection({ filter: { keywords: 'recipes', limit: 1 } })),
    tags: tagsRead(),
  }));
  assert.ok(tags.includes('morpheme-lists'), 'a new post clears the page that listed');
  assert.deepEqual(
    entries.map((entry) => entry.data.name),
    ['New'],
  );
});

test('an entry whose page was deleted is left out of its list, and the rest stay', async () => {
  const list = published({
    '@type': 'ItemList',
    '@id': 'b4m9',
    itemListElement: [
      { '@type': 'ListItem', '@id': 'e1', item: { '@id': 'p1' } },
      { '@type': 'ListItem', '@id': 'e2', item: { '@id': 'gone' } },
    ],
  });
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    [post('p1', 'Lasagne'), list].map((document) => ({ document, openedAt: null })),
  );
  await gateway.publish(writer, 'p1');
  await gateway.publish(writer, 'b4m9');
  const entry = await liveLoader(gateway, { type: 'ItemList' }).loadEntry({ filter: { id: 'b4m9' } });
  assert.deepEqual(
    entry.data.itemListElement.map((each) => each.item.name),
    ['Lasagne'],
  );
});

test('a draft is not found, and another type is not found at the address', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(writer, [{ document: { ...post('p1', 'Draft'), creativeWorkStatus: 'Draft' }, openedAt: null }]);
  assert.equal(await liveLoader(gateway, { type: 'BlogPosting' }).loadEntry({ filter: { id: 'p1' } }), undefined);
  assert.equal(await liveLoader(gateway, { type: 'WebPage' }).loadEntry({ filter: { id: 'p1' } }), undefined);
});

test('at an address, a draft page is not found, and an unpublished edit of a live page is not shown', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const page = (id, url, name, status) => ({ '@type': 'WebPage', '@id': id, url, name, creativeWorkStatus: status });
  await gateway.save(writer, [
    { document: page('d1', '/secret/', 'Secret', 'Draft'), openedAt: null },
    { document: page('l1', '/live/', 'Live', 'Published'), openedAt: null },
  ]);
  await gateway.publish(writer, 'l1');
  const saved = await gateway.get(writer, { id: 'l1' });
  await gateway.save(writer, [{ document: { ...saved.value, name: 'Edited, not published' }, openedAt: saved.value.dateModified }]);
  const loader = liveLoader(gateway, { type: 'WebPage' });
  assert.equal(await loader.loadEntry({ filter: { url: '/secret/' } }), undefined);
  assert.equal((await loader.loadEntry({ filter: { url: '/live/' } })).data.name, 'Live');
});

test('a reference inside a referenced page is filled too, and a cycle ends', async () => {
  const page = published({ '@type': 'WebPage', '@id': 'p9', url: '/a/', name: 'A', image: { '@id': 'm3q7z' }, isPartOf: { '@id': 'p9' } });
  const list = published({
    '@type': 'ItemList',
    '@id': 'b1',
    itemListElement: [{ '@type': 'ListItem', '@id': 'e1', item: { '@id': 'p9' } }],
  });
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    [image, page, list].map((document) => ({ document, openedAt: null })),
  );
  for (const id of ['m3q7z', 'p9', 'b1']) await gateway.publish(writer, id);
  const entry = await liveLoader(gateway, { type: 'ItemList' }).loadEntry({ filter: { id: 'b1' } });
  assert.equal(entry.data.itemListElement[0].item.image.contentUrl, '/media/lasagne.jpg');
  assert.equal(entry.data.itemListElement[0].item.isPartOf, undefined);
});

test('a gateway that throws becomes an Error in the result, as Astro expects', async () => {
  const loader = liveLoader({ get: () => Promise.reject('closed'), list: () => Promise.reject('closed') }, { type: 'BlogPosting' });
  const entry = await loader.loadEntry({ filter: { id: 'a1' } });
  const collection = await loader.loadCollection();
  assert.ok(entry.error instanceof Error);
  assert.ok(collection.error instanceof Error);
  assert.equal(collection.error.message, 'closed');
});
