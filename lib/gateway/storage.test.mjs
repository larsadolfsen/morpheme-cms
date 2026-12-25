import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { repository } from '../storage/fixtures/repository.mjs';
import { githubProvider } from '../storage/githubProvider.mjs';
import { withFallback } from '../storage/providers.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing' };

const open = async (host) => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  return gatewayStorage(storage, host);
};

test('an account saves, publishes and reads through the fixed shape', async () => {
  const gateway = await open();
  const saved = await gateway.save(writer, [{ document: page, openedAt: null }]);
  assert.equal(saved.ok, true);
  assert.equal(saved.value[0].name, 'Pricing');
  assert.deepEqual(await gateway.get(visitor, { url: '/pricing/' }), { ok: true, value: null });
  assert.equal((await gateway.publish(writer, 'p3k9w')).ok, true);
  assert.equal((await gateway.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
});

test('a visitor may read but never save, and nothing is written', async () => {
  const gateway = await open();
  const result = await gateway.save(visitor, [{ document: page, openedAt: null }]);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'denied');
  assert.equal((await gateway.get(writer, { id: 'p3k9w' })).value, null);
  assert.equal((await gateway.urls({ kind: 'app', id: 'a1' })).error.code, 'denied');
});

test('a stale save returns a conflict that names the documents', async () => {
  const gateway = await open();
  const { value } = await gateway.save(writer, [{ document: page, openedAt: null }]);
  await gateway.save(writer, [{ document: { ...page, name: 'First' }, openedAt: value[0].dateModified }]);
  const result = await gateway.save(writer, [{ document: { ...page, name: 'Second' }, openedAt: value[0].dateModified }]);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'conflict');
  assert.deepEqual(result.error.documents, ['p3k9w']);
});

test('a provider error becomes failed, never its own error', async () => {
  const gateway = await open();
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  const result = await gateway.delete(writer, 'p3k9w');
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'failed');
});

test("a visitor never sees the provider's own error text", async () => {
  const gateway = await open();
  const result = await gateway.list(visitor, { type: 'WebPage', filter: { rules: [{ field: 'name', comparison: 'nonsense' }] } });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'failed');
  assert.equal(result.error.message, 'The storage operation list failed');
});

test('a call with no reader is denied, and an operation with no result returns null', async () => {
  const gateway = await open();
  assert.equal((await gateway.get(undefined, { id: 'site' })).error.code, 'denied');
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  assert.deepEqual(await gateway.archive(writer, 'p3k9w'), { ok: true, value: null });
});

test('a publish or an archive tells the host which rows to clear, and a host that fails only adds a warning', async () => {
  const cleared = [];
  const gateway = await open({ onLiveChange: async (ids) => void cleared.push(ids) });
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  await gateway.publish(writer, 'p3k9w');
  await gateway.archive(writer, 'p3k9w');
  assert.deepEqual(cleared, [['p3k9w'], ['p3k9w']]);

  const failing = await open({
    onLiveChange: async () => {
      throw new Error('rate limited');
    },
  });
  await failing.save(writer, [{ document: page, openedAt: null }]);
  const published = await failing.publish(writer, 'p3k9w');
  assert.equal(published.ok, true);
  assert.match(published.warnings[0], /rate limited/);
  assert.equal((await failing.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
});

test('a read on a database that is not set up yet finds nothing', async () => {
  const gateway = gatewayStorage(openStorage(sqliteConnection(':memory:')));
  assert.deepEqual(await gateway.get({ kind: 'visitor' }, { url: '/' }), { ok: true, value: null });
  assert.deepEqual(await gateway.list({ kind: 'visitor' }, {}), { ok: true, value: [] });
});

const app = (...permissions) => ({
  kind: 'app',
  id: 'events',
  permissions: permissions.map(([type, ...operations]) => ({ contract: 'storage', type, operations })),
});

const documents = [
  { '@type': 'WebPage', '@id': 'live', url: '/live/', name: 'Live', text: '::block{#shown}' },
  { '@type': 'WebPage', '@id': 'draft', url: '/draft/', name: 'Draft secret', text: '::block{#hidden}' },
  { '@type': 'ItemList', '@id': 'shown', name: 'Shown block' },
  { '@type': 'ItemList', '@id': 'hidden', name: 'Hidden block' },
  { '@type': 'BlogPosting', '@id': 'post', url: '/post/', name: 'Post draft', text: '::block{#outer}' },
  { '@type': 'ItemList', '@id': 'outer', text: '::block{#inner}' },
  { '@type': 'ItemList', '@id': 'inner', text: '::block{#draft} ::block{#note}' },
  { '@type': 'ItemList', '@id': 'named', name: 'Named by a visitor' },
  { '@type': 'Message', '@id': 'note', name: 'From a visitor', text: '::block{#named}' },
  { '@type': 'Person', '@id': 'ann', name: 'Ann', email: 'ann@example.com', role: { '@id': 'admin' } },
];

const seeded = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  await gateway.publish(writer, 'live');
  await gateway.publish(writer, 'ann');
  return gateway;
};

const ids = (answer) => answer.value.map((document) => document['@id']).sort();

test('an app reads every document of a type it lists, its blocks, and of the rest only what a visitor sees', async () => {
  const gateway = await seeded();
  const blog = app(['BlogPosting', 'get', 'list']);
  assert.deepEqual(ids(await gateway.list(blog, { type: 'BlogPosting' })), ['post']);
  assert.deepEqual(ids(await gateway.list(blog, { type: 'WebPage', query: 'e' })), ['live']);
  assert.deepEqual(ids(await gateway.list(blog, { type: 'ItemList' })), ['shown']);
  assert.deepEqual(ids(await gateway.list(blog, { type: 'Message' })), []);
  const got = async (id) => (await gateway.get(blog, { id })).value?.['@id'] ?? null;
  assert.deepEqual(await Promise.all(['post', 'outer', 'inner', 'shown'].map(got)), ['post', 'outer', 'inner', 'shown']);
  assert.deepEqual(await Promise.all(['draft', 'hidden', 'note'].map(got)), [null, null, null]);
  assert.equal((await gateway.get(blog, { url: '/draft/' })).value, null);
  assert.deepEqual(ids(await gateway.list(app(['BlogPosting', 'get']), { type: 'BlogPosting' })), []);
  assert.equal((await gateway.get(app(['BlogPosting', 'list']), { id: 'post' })).value, null);
  assert.deepEqual(ids(await gateway.list(app(['Message', 'list']), { type: 'Message' })), ['note']);
  assert.equal((await gateway.get(app(['Message', 'get']), { id: 'named' })).value, null);
});

test('private fields never reach an app, not through a filter, a sort or a search, and it can only get and list', async () => {
  const gateway = await seeded();
  const email = { rules: [{ field: 'email', comparison: 'equals', value: 'ann@example.com' }] };
  for (const reader of [app(), app(['Person', 'get', 'list'])]) {
    assert.deepEqual(ids(await gateway.list(reader, { type: 'Person', query: 'ann' })), ['ann']);
    assert.deepEqual(ids(await gateway.list(reader, { type: 'Person', query: 'example.com' })), []);
    assert.deepEqual(ids(await gateway.list(reader, { type: 'Person', filter: email })), []);
    const [person] = (await gateway.list(reader, { type: 'Person', sort: { field: 'email' } })).value;
    assert.deepEqual([person.email, person.role], [undefined, undefined]);
    assert.equal((await gateway.get(reader, { id: 'ann' })).value.email, undefined);
    let reads = 0;
    const shifting = {
      get type() {
        return ++reads > 2 ? undefined : 'WebPage';
      },
      query: 'ann@example.com',
    };
    assert.deepEqual(ids(await gateway.list(reader, shifting)), []);
    for (const type of [undefined, '', ['Person'], 'Person\u0000'])
      assert.equal((await gateway.list(reader, { type, query: 'example.com' })).error.code, 'denied');
    for (const operation of ['save', 'publish', 'archive', 'restore', 'delete', 'history', 'urls'])
      assert.equal((await gateway[operation](reader, 'ann')).error.code, 'denied');
  }
});

test('on a GitHub site, and behind a database with it as a fallback, an app reads the same way', async () => {
  const files = repository({
    'src/content/pages/about.md': '---\ntitle: "About"\n---\n\nHello\n',
    'src/content/pages/hidden.md': '---\ntitle: "Hidden"\nstatus: draft\n---\n\nSecret\n',
  });
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const github = githubProvider(files);
  const names = async (provider, reader) =>
    (await gatewayStorage(provider).list(reader, { type: 'WebPage' })).value.map((page) => page.name).sort();
  assert.deepEqual(await names(github, app()), ['About']);
  assert.deepEqual(await names(github, app(['WebPage', 'list'])), ['About', 'Hidden']);
  const both = withFallback(storage, github);
  assert.deepEqual(await names(both, app()), ['About']);
  const [about] = (await gatewayStorage(github).list(writer, { type: 'WebPage', query: 'About' })).value;
  await gatewayStorage(storage).save(writer, [{ document: { ...about, name: 'Held back' }, openedAt: null }]);
  assert.deepEqual(await names(both, app()), []);
  assert.equal((await gatewayStorage(both).get(app(), { id: about['@id'] })).value, null);
  assert.equal((await gatewayStorage(both).get(app(), { url: '/about/' })).value, null);
  await gatewayStorage(storage).save(writer, [{ document: { ...about, url: '/about-us/' }, openedAt: null }]);
  assert.equal((await gatewayStorage(both).get(app(), { url: '/about/' })).value, null);
});

test('behind a fallback, one sort and limit holds for both providers together', async () => {
  const files = repository({ 'src/content/pages/b.md': '---\ntitle: "B"\n---\n\nHello\n' });
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  await gatewayStorage(storage).save(
    writer,
    ['C', 'A'].map((name) => ({ document: { '@type': 'WebPage', '@id': name, name }, openedAt: null })),
  );
  const listed = await gatewayStorage(withFallback(storage, githubProvider(files))).list(writer, {
    type: 'WebPage',
    sort: { field: 'name', direction: 'asc' },
    limit: 2,
  });
  assert.deepEqual(
    listed.value.map((page) => page.name),
    ['A', 'B'],
  );
});
