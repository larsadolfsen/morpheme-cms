import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { repository } from '../storage/fixtures/repository.mjs';
import { githubProvider } from '../storage/githubProvider.mjs';
import { idMaker } from '../storage/markdownImport.mjs';
import { withFallback } from '../storage/providers.mjs';
import { openStorage } from '../storage/storage.mjs';
import { isWaitingDue } from '../versions.mjs';
import { gatewaySchedule } from './schedule.mjs';
import { gatewayStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing' };

const open = async (host) => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  return { ...gatewayStorage(storage, host), schedule: gatewaySchedule(storage, host) };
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
  assert.equal((await gateway.publications({ kind: 'app', id: 'a1' }, 'p3k9w')).error.code, 'denied');
  assert.equal((await gateway.publications({ kind: 'visitor' }, 'p3k9w')).error.code, 'denied');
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

test('a publish, an unpublish or an archive tells the host which rows to clear, and a host that fails only adds a warning', async () => {
  const cleared = [];
  const gateway = await open({ onLiveChange: async (ids) => void cleared.push(ids) });
  const block = { '@type': 'ItemList', '@id': 'b4m9', name: 'Plans' };
  for (const document of [block, { ...page, text: '::block{#b4m9}' }]) await gateway.save(writer, [{ document, openedAt: null }]);
  await gateway.publish(writer, 'p3k9w');
  assert.equal((await gateway.unpublish(writer, 'p3k9w')).value['@id'], 'p3k9w');
  await gateway.archive(writer, 'p3k9w');
  assert.deepEqual(cleared, [['p3k9w', 'b4m9'], ['p3k9w', 'b4m9'], ['p3k9w']]);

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
  { '@type': 'ItemList', '@id': 'shown', name: 'Shown block', blockType: 'cards' },
  { '@type': 'ItemList', '@id': 'hidden', name: 'Hidden block' },
  { '@type': 'BlogPosting', '@id': 'post', url: '/post/', name: 'Post draft', text: '::block{#outer}' },
  { '@type': 'ItemList', '@id': 'outer', text: '::block{#inner}', blockType: 'cards' },
  { '@type': 'ItemList', '@id': 'inner', text: '::block{#draft} ::block{#note}', blockType: 'cards' },
  { '@type': 'ItemList', '@id': 'named', name: 'Named by a visitor' },
  { '@type': 'Message', '@id': 'note', name: 'From a visitor', text: '::block{#named}' },
  { '@type': 'Person', '@id': 'ann', name: 'Ann', email: 'ann@example.com', role: { '@id': 'admin' } },
];

const seeded = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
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

test('every app reads the published cookie list, with what is added to it since, and no change that is not published', async () => {
  const gateway = await open();
  const cookies = (...names) => ({
    '@type': 'ItemList',
    '@id': 'cookieList',
    itemListElement: names.map((name) => ({ '@type': 'ListItem', name })),
  });
  const read = async () => (await gateway.get(app(), { id: 'cookieList' })).value?.itemListElement.map(({ name }) => name);
  const { value: first } = await gateway.save(writer, [{ document: cookies('_ga'), openedAt: null }]);
  assert.equal(await read(), undefined);
  await gateway.publish(writer, 'cookieList');
  await gateway.save(writer, [{ document: cookies('_ga', 'added'), openedAt: first[0].dateModified }]);
  assert.deepEqual(await read(), ['_ga']);
  await gateway.publish(writer, 'cookieList');
  assert.deepEqual(await read(), ['_ga', 'added']);
});

test('private fields never reach an app, not through a filter, a sort or a search, and it can never publish or delete', async () => {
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

const stored = async (gateway, id) => (await gateway.get(writer, { id })).value;
const opened = async (gateway, document) => ({ document, openedAt: (await stored(gateway, document['@id']))?.dateModified ?? null });
const save = async (gateway, reader, ...list) => gateway.save(reader, await Promise.all(list.map((document) => opened(gateway, document))));
const everything = async (gateway) => JSON.stringify((await gateway.list(writer, {})).value);
const refuses = async (gateway, reader, ...list) => {
  const before = await everything(gateway);
  const answer = await save(gateway, reader, ...list);
  assert.equal(answer.error?.code, 'denied', `${list.map((document) => JSON.stringify(document))} was not refused`);
  assert.equal(await everything(gateway), before);
};
const post = (id, more) => ({ '@type': 'BlogPosting', '@id': id, url: `/${id}/`, name: id, ...more });
const list = (id, more) => ({ '@type': 'ItemList', '@id': id, blockType: 'cards', ...more });
const blog = app(['BlogPosting', 'get', 'save']);

test('an app saves the types it lists, with the new blocks and media they use, as drafts that name the app', async () => {
  const gateway = await seeded();
  const made = [
    post('new', { text: '::block{#cards}' }),
    list('cards', { itemListElement: [{ '@type': 'ListItem', '@id': 'e1', item: { image: { '@id': 'photo' } } }] }),
    { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/photo.jpg' },
  ];
  const answer = await save(gateway, blog, ...made);
  assert.deepEqual(
    answer.value.map((document) => [document['@id'], document.creativeWorkStatus]),
    [
      ['new', 'Draft'],
      ['cards', 'Draft'],
      ['photo', 'Draft'],
    ],
  );
  assert.equal((await gateway.get(visitor, { id: 'new' })).value, null);
  assert.equal((await save(gateway, blog, ...answer.value)).ok, true);
  assert.deepEqual(
    (await gateway.history(writer, 'new')).value.map((revision) => revision.savedBy),
    ['app:events'],
  );
  assert.equal((await gateway.save(blog, [{ document: post('new'), openedAt: null }])).error.code, 'conflict');
  assert.equal((await save(gateway, blog, { ...(await stored(gateway, 'outer')), name: 'Edited' })).ok, true);
  await refuses(gateway, blog, { ...(await stored(gateway, 'inner')), name: 'It places a page' });
});

test('an app saves no type it does not list, never changes a type, and never saves what gives rights', async () => {
  const gateway = await seeded();
  const both = app(['BlogPosting', 'save'], ['WebPage', 'save']);
  await refuses(gateway, blog, { '@type': 'WebPage', '@id': 'w', url: '/w/' });
  await refuses(gateway, both, { '@type': 'WebPage', '@id': 'post', url: '/post/' });
  await refuses(gateway, blog, post('n', { text: '::block{#menu}' }), { '@type': 'SiteNavigationElement', '@id': 'menu' });
  await refuses(gateway, blog, list('alone'));
  await gateway.archive(writer, 'draft');
  await refuses(gateway, both, post('draft', { creativeWorkStatus: 'Archived' }));
  const never = ['SoftwareApplication', 'Person', 'Role', 'WebSite', 'AgreeAction', 'UpdateAction'];
  const greedy = app(...never.map((type) => [type, 'save']), ['WebPage', 'save']);
  for (const type of never) await refuses(gateway, greedy, { '@type': type, '@id': `new-${type}` });
  await refuses(gateway, greedy, await stored(gateway, 'ann'));
  await refuses(gateway, greedy, { '@type': 'WebPage', '@id': 'site', url: '/s/' });
});

test('an app never publishes, schedules, archives or brings back, and takes no option', async () => {
  const gateway = await seeded();
  const pages = app(['WebPage', 'get', 'save']);
  const live = await stored(gateway, 'live');
  await refuses(gateway, blog, post('n', { creativeWorkStatus: 'Published' }));
  await refuses(gateway, blog, post('n', { creativeWorkStatus: 'Archived' }));
  await refuses(gateway, pages, { ...live, creativeWorkStatus: 'Archived' });
  const change = { document: live, openedAt: live.dateModified };
  for (const answer of [
    await gateway.schedule.save(pages, 'live', { publishTime: '2999-01-01T00:00:00Z' }),
    await gateway.save(pages, [change], { changeSet: 'c1' }),
    await gateway.save(pages, [change, change]),
  ])
    assert.equal(answer.error.code, 'denied');
  assert.equal((await save(gateway, pages, { ...live, name: 'New name' })).value[0].creativeWorkStatus, 'Published');
  assert.equal((await gateway.get(visitor, { id: 'live' })).value.name, 'Live');
  await gateway.archive(writer, 'live');
  await refuses(gateway, pages, { ...(await stored(gateway, 'live')), creativeWorkStatus: 'Published' });
  await refuses(gateway, pages, await stored(gateway, 'live'));

  await save(gateway, writer, { '@type': 'WebPage', '@id': 'later', url: '/later/', datePublished: '2999-01-01' });
  await gateway.publish(writer, 'later');
  const later = await stored(gateway, 'later');
  await refuses(gateway, pages, { ...later, creativeWorkStatus: 'Draft' });
  await refuses(gateway, pages, { ...later, datePublished: '2000-01-01' });
  assert.equal((await save(gateway, pages, { ...later, name: 'Later' })).ok, true);
  assert.equal((await gateway.get(visitor, { id: 'later' })).value['@id'], 'later');
});

test('a published page keeps its address, and an app takes no address in use, old and coming ones included', async () => {
  const gateway = await seeded();
  const pages = app(['WebPage', 'save']);
  await save(gateway, writer, { ...(await stored(gateway, 'live')), url: '/renamed/', previousUrls: [{ '@id': 'o1', url: '/old/' }] });
  const live = await stored(gateway, 'live');
  await refuses(gateway, pages, { ...live, url: '/other/' });
  await refuses(gateway, pages, { ...live, previousUrls: [] });
  await refuses(gateway, pages, { ...live, datePublished: '2000-01-01' });
  for (const url of ['/live/', '/renamed/', '/old/', '/draft/', '/draft', 'https://example.com/', '/a/../b/', undefined])
    await refuses(gateway, blog, post('n', { url }));
  await refuses(gateway, blog, post('n', { previousUrls: [{ '@id': 'o2', url: '/draft/' }] }));
  await refuses(gateway, blog, post('n', { url: '/same/' }), post('m', { url: '/same/' }));
  assert.equal((await save(gateway, blog, post('n', { url: '/free/' }))).ok, true);
});

test('an app changes and places only blocks and media that nothing but its own documents use', async () => {
  const gateway = await seeded();
  const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/photo.jpg' };
  await save(gateway, writer, photo, { '@type': 'WebPage', '@id': 'w', url: '/w/', image: { '@id': 'photo' } });
  const greedy = app(['BlogPosting', 'save'], ['ItemList', 'save'], ['WPFooter', 'save'], ['ImageObject', 'save']);
  for (const reader of [blog, greedy]) {
    await refuses(gateway, reader, { ...(await stored(gateway, 'shown')), name: 'Taken over' });
    await refuses(gateway, reader, { ...(await stored(gateway, 'photo')), contentUrl: '/other.jpg' });
    for (const id of ['shown', 'footer', 'live', 'ann', 'nothing']) await refuses(gateway, reader, post('n', { text: `::block{#${id}}` }));
    await refuses(gateway, reader, post('n', { text: '::template{#shown}' }));
  }
  const scan = { '@type': 'ImageObject', '@id': 'scan', contentUrl: '/scan.jpg' };
  await save(gateway, writer, scan, { '@type': 'Message', '@id': 'sent', image: { '@id': 'scan' } });
  await refuses(gateway, greedy, { ...(await stored(gateway, 'scan')), contentUrl: '/other.jpg' });
  const seen = { '@type': 'ImageObject', '@id': 'seen', contentUrl: '/media/2026/12/a-seen.jpg' };
  await save(gateway, writer, seen, { '@type': 'Message', '@id': 'm', text: `::block{#outer} ${seen.contentUrl}` });
  assert.equal((await save(gateway, greedy, { ...(await stored(gateway, 'seen')), description: 'Edited' })).ok, true);
  const outer = await stored(gateway, 'outer');
  assert.equal((await save(gateway, blog, { ...outer, name: 'Edited' })).ok, true);
  await save(gateway, writer, { '@type': 'WebPage', '@id': 'w', url: '/w/', text: '::block{#outer}' });
  await refuses(gateway, blog, { ...(await stored(gateway, 'outer')), name: 'Also on a page' });
});

test('a promotion takes only the blocks and form fields its block names, and keeps the ones it needs', async () => {
  const signup = {
    promotion: true,
    allowedBlocks: ['form', 'text', 'media', 'events/list'],
    requiredBlocks: ['form'],
    allowedFormFields: ['email', 'consent', 'name'],
    requiredFormFields: ['email', 'consent'],
  };
  const blocks = { 'news/signup': signup, 'news/locked': { promotion: true }, 'news/list': {} };
  const gateway = await open({ promotionBlock: async ({ blockType }) => blocks[blockType] });
  const field = (valueName, more) => ({
    '@type': 'ListItem',
    '@id': valueName,
    item: { '@type': 'PropertyValueSpecification', name: valueName, valueName, valueRequired: true, ...more },
  });
  const form = (...itemListElement) => ({ '@type': 'ItemList', '@id': 'f6k2', componentType: 'Form', name: 'Send', itemListElement });
  const both = [field('email'), field('consent')];
  const promotion = (blockType, text) => ({
    '@type': 'WebPageElement',
    '@id': 'g6p1',
    blockType,
    componentType: 'BasicDialog',
    openOn: 'button',
    name: 'Sign up',
    text,
  });
  const placing = (...ids) => ids.map((id) => `::block{#${id}}`).join('\n\n');
  const list = { '@type': 'ItemList', '@id': 'b4m9', componentType: 'StandardList', itemListElement: [] };
  const events = { '@type': 'ItemList', '@id': 'e2v4', blockType: 'events/list', itemListElement: [] };
  const asked = (documents, by = writer) =>
    gateway.save(
      by,
      documents.map((document) => ({ document, openedAt: null })),
    );
  const refused = async (what, ...documents) => {
    const answer = await asked(documents);
    assert.equal(answer.error?.code, 'denied', what);
    assert.equal((await gateway.get(writer, { id: 'g6p1' })).value, null, what);
  };

  await refused('a block that is not allowed', promotion('news/signup', placing('f6k2', 'b4m9')), form(...both), list);
  await refused('no required block', promotion('news/signup', 'Hello'));
  await refused('a block of an app in place of the form', promotion('news/signup', placing('e2v4')), { ...events, componentType: 'Form' });
  await refused('a template', promotion('news/signup', `${placing('f6k2')}\n\n::template{#t8n2}`), form(...both));
  await refused('text in a promotion that takes none', promotion('news/locked', 'Hello'));
  await refused('a block inside a block', promotion('news/signup', placing('f6k2', 'e2v4')), form(...both), {
    ...events,
    text: placing('b4m9'),
  });
  await refused('no required field', promotion('news/signup', placing('f6k2')), form(field('email')));
  await refused(
    'a required field that may stay empty',
    promotion('news/signup', placing('f6k2')),
    form(field('email'), field('consent', { valueRequired: false })),
  );
  await refused('a field that is not allowed', promotion('news/signup', placing('f6k2')), form(...both, field('age')));
  await refused('a block the site does not have', promotion('news/gone', ''));
  await refused('a promotion saved as a plain block', { ...promotion('news/signup', ''), componentType: 'FilledCard' });
  await refused('a promotion saved as a list', { ...promotion('news/signup'), '@type': 'ItemList', componentType: 'StandardList' });
  await refused('a block that is not a promotion', promotion('news/list', ''));
  assert.equal(
    (await asked([promotion('news/signup', placing('b4m9')), list], app(['WebPageElement', 'save'], ['ItemList', 'save']))).error.code,
    'denied',
  );

  const photo = { '@type': 'ImageObject', '@id': 'p7w1', contentUrl: '/images/office.webp' };
  const media = { ...list, componentType: 'FilledCard', itemListElement: [{ '@type': 'ListItem', '@id': 'p7w2', item: photo }] };
  assert.ok(
    (await asked([promotion('news/signup', `Hello\n\n${placing('f6k2', 'e2v4', 'b4m9')}`), form(...both, field('name')), events, media]))
      .ok,
  );
  const { dateModified } = (await gateway.get(writer, { id: 'f6k2' })).value;
  const changed = (...fields) => gateway.save(writer, [{ document: form(...fields), openedAt: dateModified }]);
  assert.equal((await changed(field('email'))).error.code, 'denied');
  const timed = [{ document: form(field('email')), openedAt: dateModified }];
  assert.equal((await gateway.schedule.save(writer, 'g6p1', { publishTime: '2999-01-01T00:00:00Z' }, timed)).error.code, 'denied');
  assert.ok((await changed(field('consent', { name: 'Yes' }), field('email'))).ok);
  delete blocks['news/signup'];
  const { dateModified: openedAt } = (await gateway.get(writer, { id: 'f6k2' })).value;
  assert.ok((await gateway.save(writer, [{ document: form(field('email')), openedAt }])).ok, 'the app is removed');
  const { dateModified: saved } = (await gateway.get(writer, { id: 'g6p1' })).value;
  const renamed = { ...promotion('news/signup', placing('f6k2')), name: 'Get the news' };
  assert.ok((await gateway.save(writer, [{ document: renamed, openedAt: saved }])).ok, 'the promotion of a removed app');
  const own = { '@type': 'WebPageElement', '@id': 'n3c8', componentType: 'Banner', description: 'Closed Monday' };
  const placed = { ...own, isPartOf: { '@id': 'site' } };
  const popup = { ...placed, componentType: 'BasicDialog', name: 'Closed Monday' };
  const to = (target) => ({ ...placed, potentialAction: [{ '@id': 'a1', name: 'Call', target }] });
  const calls = (count, changes) =>
    Array.from({ length: count }, (_, i) => ({ '@id': `c${i}`, name: 'Call', target: 'tel:1', icon: 'call', ...changes }));
  const menu = (potentialAction) => ({ ...placed, componentType: 'FabMenu', name: 'Contact us', icon: 'forum', potentialAction });
  for (const [what, document] of [
    ['no page', own],
    ['no headline', { ...popup, openOn: 'exit', name: undefined }],
    ['no text in a notification', { ...placed, description: undefined }],
    ['a color outside the color pairs', { ...placed, containerColor: 'red' }],
    ['no moment', popup],
    ['no number for its moment', { ...popup, openOn: 'time' }],
    ['a moment for one that is always there', { ...placed, openOn: 'exit' }],
    ['a button that opens one again that is always there', { ...placed, reopenLabel: 'Get 10% off' }],
    ['a button that opens one again that only a button opens', { ...popup, openOn: 'button', reopenLabel: 'Get 10% off' }],
    [
      'a filter on another field than its tags',
      { ...own, filter: { match: 'any', rules: [{ field: 'name', comparison: 'contains', value: 'a' }] } },
    ],
    ['a script as an address', to('javascript:alert(1)')],
    ['a button that does nothing', to(undefined)],
    ['an action button without an icon', { ...to('/'), componentType: 'SmallExtendedFab' }],
    [
      'an action button without a text',
      { ...placed, componentType: 'SmallExtendedFab', potentialAction: [{ '@id': 'a1', target: '/', icon: 'call' }] },
    ],
    ['an action button with two actions that is not a menu', { ...menu(calls(2)), componentType: 'SmallExtendedFab' }],
    ['a menu with one action', menu(calls(1))],
    ['a menu with seven actions', menu(calls(7))],
    ['a menu with actions without an icon', menu(calls(2, { icon: undefined }))],
    ['a menu without a name', { ...menu(calls(2)), name: undefined }],
    ['a menu without an icon', { ...menu(calls(2)), icon: undefined }],
  ])
    assert.equal((await asked([document])).error?.code, 'denied', what);
  assert.ok((await asked([{ ...to('tel:1'), containerColor: 'primary' }])).ok, 'a promotion of Morpheme');
  assert.ok((await asked([{ ...menu(calls(6)), '@id': 'n3c9' }])).ok, 'an action button with a menu');
});

test('an app reads, makes or changes no promotion through a page that names it', async () => {
  const gateway = await seeded();
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', blockType: 'cards', name: 'Coming offer' };
  const page = { '@type': 'WebPage', '@id': 'offer', url: '/offer/', name: 'Offer', text: '::block{#g6p1}' };
  const pages = app(['WebPage', 'get', 'save']);
  const save = (reader, ...saved) =>
    gateway.save(
      reader,
      saved.map((document) => ({ document, openedAt: null })),
    );
  assert.equal((await save(pages, page, promotion)).error.code, 'denied');
  assert.ok((await save(app(['WebPageElement', 'save']), promotion)).ok);
  assert.ok((await save(writer, page)).ok);
  assert.equal((await gateway.get(pages, { id: 'g6p1' })).value, null);
  const { dateModified } = (await gateway.get(writer, { id: 'g6p1' })).value;
  const renamed = await gateway.save(pages, [{ document: { ...promotion, name: 'Mine' }, openedAt: dateModified }]);
  assert.equal(renamed.error.code, 'denied');
});

test('an app takes no address through a block, pulls in no stored media, and never saves the cookie list', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const logo = { '@type': 'ImageObject', '@id': 'logo', contentUrl: '/logo.png' };
  await save(gateway, writer, logo);
  await refuses(gateway, blog, post('b1', { text: '::block{#l1}' }), list('l1', { url: '/about/' }));
  await refuses(gateway, blog, post('b1', { image: { '@id': 'logo' } }), { ...logo, contentUrl: 'https://example.org/x.png' });
  await refuses(gateway, app(['ItemList', 'save']), list('cookieList', { itemListElement: [] }));
  assert.equal((await save(gateway, blog, post('b1', { image: { '@id': 'logo' } }))).ok, true);
  await refuses(gateway, blog, { ...logo, contentUrl: 'https://example.org/x.png' });
  await refuses(gateway, blog, await stored(gateway, 'b1').then((b1) => ({ ...b1, text: '::block{#logo}' })));
});

test('an app saves no field the CMS cannot read, and no block the editor does not know', async () => {
  const gateway = await seeded();
  for (const more of [
    { keywords: 'a, b' },
    { text: 5 },
    { itemListElement: 'x' },
    { breakpoints: { medium: null } },
    { previousUrls: [null] },
    { previousUrls: ['x'] },
    { name: 5 },
    { blockType: 'x"><script>' },
  ])
    await refuses(gateway, blog, post('n', more));
  await refuses(gateway, blog, post('n', { text: '::block{#odd}' }), { '@type': 'ItemList', '@id': 'odd' });
  const own = { '@type': 'ItemList', '@id': 'own', blockType: 'app_7c1e4a9b2d5f8036/agenda' };
  for (const blockType of ['__proto__', 'my_app/agenda', 'app_7c1e/agenda'])
    await refuses(gateway, blog, post('n', { text: '::block{#own}' }), { ...own, blockType });
  assert.equal((await save(gateway, blog, post('n', { text: '::block{#own}' }), own)).ok, true);
});

test("an app's draft takes no page file's place until a person saves it", async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await save(gateway, blog, post('about'));
  assert.deepEqual((await gateway.urls(visitor)).value, []);
  assert.deepEqual((await gateway.urls(writer)).value, ['/about/']);
  await save(gateway, writer, { ...(await stored(gateway, 'about')), name: 'Kept by a person' });
  assert.deepEqual((await gateway.urls(visitor)).value, ['/about/']);
});

test('an app cannot change a page with a publish time, or a block or an image it uses', async () => {
  const gateway = await seeded();
  const photos = app(['BlogPosting', 'save'], ['ImageObject', 'save']);
  const dinner = { '@type': 'ImageObject', '@id': 'm1', contentUrl: '/media/2026/12/dinner-m1.jpg', description: 'Dinner' };
  await save(gateway, writer, dinner);
  await save(gateway, writer, {
    ...(await stored(gateway, 'post')),
    text: `Our e-commerce.\n\n::block{#outer}\n\n![](${dinner.contentUrl})`,
  });
  await save(gateway, blog, post('n', { text: '::block{#commerce}' }), list('commerce', { name: 'Shops' }));
  await gateway.schedule.save(writer, 'post', { publishTime: '2999-01-01T00:00:00Z' });
  assert.equal((await save(gateway, blog, { ...(await stored(gateway, 'commerce')), name: 'Only a word there' })).ok, true);
  await refuses(gateway, blog, { ...(await stored(gateway, 'outer')), name: 'Published later' });
  await refuses(gateway, blog, { ...(await stored(gateway, 'post')), name: 'Published later' });
  await refuses(gateway, photos, { ...(await stored(gateway, 'm1')), description: 'Published later' });
  await gateway.schedule.save(writer, 'post', { publishTime: null });
  assert.equal((await save(gateway, photos, { ...(await stored(gateway, 'm1')), description: 'A new draft' })).ok, true);
  assert.equal((await save(gateway, blog, { ...(await stored(gateway, 'post')), name: 'A new draft' })).ok, true);
});

test("an app's saves never remove a revision a person saved", async () => {
  const gateway = await seeded();
  await save(gateway, writer, { ...(await stored(gateway, 'site')), revisionsKept: 2 });
  const write = async (reader, name) => save(gateway, reader, { ...(await stored(gateway, 'post')), name });
  await write(writer, 'Person');
  for (const name of ['One', 'Two', 'Three']) await write(blog, name);
  const by = async () => (await gateway.history(writer, 'post')).value.map((revision) => revision.data.name).sort();
  assert.deepEqual(await by(), ['Person', 'Post draft', 'Three', 'Two']);
  await write(writer, 'Person again');
  assert.deepEqual(await by(), ['Person', 'Person again', 'Three', 'Two']);
});

test('the gateway checks and saves one copy of what an app passes, at most 1 MiB, and repeats none of it in an error', async () => {
  const gateway = await seeded();
  let reads = 0;
  const shifting = {
    get '@type'() {
      return ++reads > 1 ? 'WebSite' : 'BlogPosting';
    },
    '@id': 'n',
    url: '/n/',
  };
  assert.equal((await gateway.save(blog, [{ document: shifting, openedAt: null }])).ok, true);
  assert.equal((await stored(gateway, 'n'))['@type'], 'BlogPosting');
  const large = await save(gateway, blog, post('big', { text: 'x'.repeat(1_048_576) }));
  assert.equal(large.error.code, 'failed');
  const code = await save(gateway, blog, post('f', { toString: () => 'x' }));
  assert.deepEqual(code.error, { code: 'failed', message: 'The storage operation save failed' });
  const taken = await save(gateway, blog, post('t', { url: '/draft/', name: 'secret-input' }));
  assert.doesNotMatch(taken.error.message, /secret|Draft/);
});

test('behind a fallback, an app saves to the database and never shadows, changes or takes the address of a file', async () => {
  const files = repository({ 'src/content/pages/about.md': '---\ntitle: "About"\n---\n\nHello\n' });
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(withFallback(storage, githubProvider(files)));
  const pages = app(['WebPage', 'get', 'save']);
  const about = (await gateway.get(pages, { url: '/about/' })).value;
  for (const document of [{ ...about, name: 'Taken' }, about, { '@type': 'WebPage', '@id': 'n', url: '/about/' }]) {
    const answer = await gateway.save(pages, [{ document, openedAt: about.dateModified }]);
    assert.equal(answer.error.code, 'denied');
  }
  assert.equal((await gateway.save(pages, [{ document: { '@type': 'WebPage', '@id': 'n', url: '/n/' }, openedAt: null }])).ok, true);
  assert.deepEqual([files.commits.length, (await storage.held(['n', about['@id']])).join()], [0, 'n']);

  const unable = gatewayStorage(null, { unsavable: 'No database' });
  const change = (type) => [{ document: { '@type': type, '@id': 'n' }, openedAt: null }];
  assert.equal((await unable.save(app(['WebPage', 'save']), change('WebSite'))).error.code, 'denied');
  assert.deepEqual((await unable.save(pages, change('WebPage'))).error, { code: 'failed', message: 'No database' });
});

const planner = app(['Event', 'get', 'list', 'save'], ['ItemList', 'save'], ['Message', 'save'], ['BlogPosting', 'get', 'save']);
const ON_SITE = {
  colors: 'src/data/colors.json',
  redirects: ['src/data/redirects.json', 'src/data/old-addresses.json', 'public/_redirects'],
  reserved: ['/new/'],
  folders: ['/blog/tags/', '/ny/'],
};
const onGithub = (initial = {}) => {
  const files = repository({ 'src/content/pages/about.md': '---\ntitle: "About"\n---\n\nHello\n', ...initial });
  return {
    files,
    gateway: gatewayStorage(githubProvider(files, ON_SITE)),
  };
};
const event = (id, more) => ({ '@type': 'Event', '@id': id, name: id, ...more });

test('on a GitHub site, an app keeps a document with its blocks and images in one draft file, live only when a person publishes', async () => {
  const { files, gateway } = onGithub();
  const answer = await save(
    gateway,
    planner,
    event('gig', { url: '/gig/', text: '::block{#acts}', image: { '@id': 'poster' }, video: { '@id': 'clip' } }),
    list('acts'),
    { '@type': 'VideoObject', '@id': 'clip', contentUrl: '/clip.mp4' },
    { '@type': 'ImageObject', '@id': 'poster', contentUrl: '/poster.jpg' },
  );
  assert.equal(answer.ok, true, answer.error?.message);
  assert.deepEqual(files.commits.at(-1).paths, ['src/drafts/data/events/gig.json']);
  const seen = async (reader) => (await gateway.list(reader, { type: 'Event' })).value.map((document) => document.name);
  assert.deepEqual([await seen(planner), await seen(visitor)], [['gig'], []]);
  assert.equal((await gateway.get(planner, { id: 'acts' })).value.creativeWorkStatus, 'Draft');
  assert.equal((await gateway.get(visitor, { id: 'gig' })).value, null);

  assert.equal((await gateway.publish(writer, 'gig')).ok, true);
  assert.deepEqual(await seen(visitor), ['gig']);
  assert.equal((await gateway.get(visitor, { id: 'poster' })).value.contentUrl, '/poster.jpg');
  await save(gateway, planner, { ...(await stored(gateway, 'gig')), name: 'Changed' });
  assert.deepEqual([await seen(planner), await seen(visitor)], [['Changed'], ['gig']]);
  const stale = await gateway.save(planner, [{ document: event('gig', { url: '/gig/' }), openedAt: null }]);
  assert.equal(stale.error.code, 'conflict');
});

test('on a GitHub site, an app writes nothing private, and no file of anything else', async () => {
  const { files, gateway } = onGithub({
    'src/data/services/_list.json': '{ "version": 2 }',
    'src/data/events/kept.json': '{ "@graph": [{ "@type": "Event", "@id": "kept", "url": "/kept/" }] }',
    'src/data/events/first.json': JSON.stringify({
      '@graph': [event('first', { text: '::block{#shared}' }), list('shared')],
    }),
  });
  const everyType = app(
    ...['App', 'Service', 'Event', 'Message', 'BlogPosting', 'WebPage', 'ItemList', 'WPHeader'].map((type) => [type, 'save']),
  );
  const refused = [
    [{ '@type': 'Message', '@id': 'lead' }],
    [event('guests', { performer: { '@type': 'Person', email: 'ann@example.com' } })],
    [event('nested', { about: { '@type': 'Message', text: 'secret' } })],
    [event('typed', { performer: { '@type': ['Person', 'Patient'], email: 'ann@example.com' } })],
    [event('second', { text: '::block{#shared}' })],
    [list('loose')],
    [event('Kept')],
    [event('shadow', { url: '/about/' })],
    [event('a'.repeat(101))],
    [{ '@type': 'App', '@id': 'blog' }],
    [{ '@type': 'Service', '@id': 'web' }],
    [{ '@type': 'WPHeader', '@id': '_list' }],
  ];
  for (const documents of refused) assert.equal((await save(gateway, everyType, ...documents)).error.code, 'denied', documents[0]['@id']);
  assert.equal(files.commits.length, 0);
});

const dated = (id, more) => post(id, { datePublished: '2026-12-01', ...more });
const editor = app(['BlogPosting', 'get', 'save'], ['WebPage', 'get', 'save'], ['ImageObject', 'get', 'save']);

test('an app’s new use of an image gets its default alt text, and a later change of that text changes no use', async () => {
  const gateway = await open();
  const all = app(...['BlogPosting', 'ImageObject'].map((type) => [type, 'get', 'save']));
  const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/dinner.jpg', description: 'Dinner' };
  const line = { ...photo, '@id': 'line', contentUrl: '/line.png', decorative: true };
  const own = { '@id': 'photo', description: 'Ours' };
  const made = await save(
    gateway,
    all,
    photo,
    line,
    post('one', { image: { '@id': 'photo' } }),
    post('two', { image: own }),
    post('three', { image: { '@id': 'line' } }),
  );
  assert.equal(made.ok, true, made.error?.message);
  const images = async () => Promise.all(['one', 'two', 'three'].map(async (id) => (await stored(gateway, id)).image));
  const copied = [{ '@id': 'photo', description: 'Dinner' }, own, { '@id': 'line', decorative: true }];
  assert.deepEqual(await images(), copied);

  const [one] = [await stored(gateway, 'one')];
  await save(gateway, all, { ...one, image: { '@id': 'photo', description: '' } });
  await save(gateway, all, { ...(await stored(gateway, 'photo')), description: 'A dinner' });
  await save(gateway, all, { ...(await stored(gateway, 'one')), name: 'Renamed' });
  assert.deepEqual(await images(), [{ '@id': 'photo', description: '' }, ...copied.slice(1)]);

  await save(gateway, all, { ...(await stored(gateway, 'one')), image: { '@id': 'photo' } });
  const entry = { '@type': 'ListItem', '@id': 'e1', position: 1, item: { '@type': 'Thing', image: { '@id': 'photo' } } };
  await save(gateway, all, { ...(await stored(gateway, 'two')), text: '::block{#cards}' }, list('cards', { itemListElement: [entry] }));
  const added = { ...entry, '@id': 'e2', position: 2 };
  await save(gateway, all, { ...(await stored(gateway, 'cards')), itemListElement: [entry, added] });
  const used = (await stored(gateway, 'cards')).itemListElement.map(({ item }) => item.image);
  assert.deepEqual(
    [(await stored(gateway, 'one')).image, ...used],
    [{ '@id': 'photo' }, { '@id': 'photo' }, { '@id': 'photo', description: 'A dinner' }],
  );
});

test('an app gets the default alt text of a draft image only when it may read it', async () => {
  const gateway = await open();
  const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/dinner.jpg', description: 'Dinner' };
  await gateway.save(writer, [{ document: photo, openedAt: null }]);
  await save(gateway, editor, post('one', { image: { '@id': 'photo' } }));
  await save(gateway, app(['BlogPosting', 'get', 'save']), post('two', { image: { '@id': 'photo' } }));
  const images = await Promise.all(['one', 'two'].map(async (id) => (await stored(gateway, id)).image));
  assert.deepEqual(images, [{ '@id': 'photo', description: 'Dinner' }, { '@id': 'photo' }]);
});

test('on a GitHub site, an app saves a new post as a draft page file and reads back what it saved', async () => {
  const { files, gateway } = onGithub();
  const answer = await save(
    gateway,
    blog,
    dated('news', {
      name: '2026-12-01',
      text: 'Hello\n\n::block{#tips}\n\nBye',
      image: { '@id': 'photo' },
      keywords: ['Food'],
      noindex: false,
      position: 0,
      description: 'A long description. '.repeat(12).trim(),
    }),
    list('tips', { itemListElement: [{ '@type': 'ListItem', position: 1, item: { '@type': 'Thing', name: 'Salt' } }] }),
    { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/dinner.jpg', description: 'Dinner' },
  );
  assert.equal(answer.ok, true, answer.error?.message);
  assert.deepEqual(files.commits.at(-1).paths, ['src/content/blog/news.md']);
  assert.match(files.store.get('src/content/blog/news.md'), /^---\nid: news\ntitle: "2026-12-01"\n[\s\S]*\nstatus: "draft"\n/);

  const [news, tips, photo] = answer.value;
  assert.equal(news.position, 0);
  assert.match(files.store.get('src/content/blog/news.md'), /^description: (A long description. ?){12}$/m);
  assert.deepEqual([news.creativeWorkStatus, news.text, news.keywords], ['Draft', 'Hello\n\n::block{#tips}\n\nBye', ['Food']]);
  assert.equal(tips.itemListElement[0].item.name, 'Salt');
  assert.ok(files.store.get('src/content/blog/news.md').includes(`"@id": "${tips.itemListElement[0]['@id']}"`));
  assert.deepEqual([photo.contentUrl, photo.description, news.image['@id']], ['/dinner.jpg', 'Dinner', photo['@id']]);
  for (const document of answer.value) assert.deepEqual(await stored(gateway, document['@id']), document);
  assert.equal((await gateway.get(visitor, { id: 'news' })).value, null);

  await refuses(gateway, blog, { ...photo, description: 'Not a type of the app' });
  const more = await save(
    gateway,
    editor,
    { ...news, text: `${news.text}\n\n::block{#more}`, image: { ...news.image, description: 'A dinner' } },
    { ...tips, name: 'Tips' },
    list('more'),
  );
  assert.equal(more.ok, true, more.error?.message);
  assert.deepEqual([(await stored(gateway, 'tips')).name, (await stored(gateway, 'news')).image.description], ['Tips', 'A dinner']);
});

test('on a GitHub site, a page file keeps the images of its blocks, one another document of the save has, and an ID like a date', async () => {
  const { files, gateway } = onGithub();
  const all = app(...['BlogPosting', 'Event', 'ImageObject'].map((type) => [type, 'get', 'save']));
  const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/dinner.jpg', description: 'Dinner', decorative: false };
  const cards = list('cards', {
    itemListElement: [{ '@type': 'ListItem', position: 1, item: { '@type': 'Thing', image: { '@id': 'own' } } }],
  });
  const image = { '@id': 'photo' };
  const made = await save(gateway, all, dated('one', { image }), event('party', { image }), dated('two', { image }), photo);
  assert.equal(made.ok, true, made.error?.message);
  assert.deepEqual(
    made.value.map(({ '@type': type }) => type),
    ['BlogPosting', 'Event', 'BlogPosting', 'ImageObject'],
  );
  assert.equal((await save(gateway, all, dated('three', { image }))).ok, true);
  const shared = await save(gateway, all, dated('four', { shareImage: { '@id': (await stored(gateway, 'one')).image['@id'] } }));
  assert.equal(shared.ok, true, shared.error?.message);
  for (const id of ['one', 'two', 'three'])
    assert.equal((await stored(gateway, (await stored(gateway, id)).image['@id'])).contentUrl, '/dinner.jpg');

  const [day, block, own] = (
    await save(gateway, all, dated('2026-12-01', { text: '::block{#cards}' }), cards, {
      ...photo,
      '@id': 'own',
      contentUrl: '/own.jpg',
      description: '',
    })
  ).value;
  await refuses(gateway, all, { ...own, description: 'A dinner' });
  const withAlt = structuredClone(block);
  withAlt.itemListElement[0].item.image.description = 'A dinner';
  assert.equal((await save(gateway, all, { ...day, name: 'Renamed' }, withAlt)).ok, true);
  assert.equal((await stored(gateway, 'cards')).itemListElement[0].item.image.description, 'A dinner');
  assert.match(files.store.get('src/content/blog/2026-12-01.md'), /^---\nid: "2026-12-01"\ntitle: "Renamed"\n/);
});

test("on a GitHub site, an app's change to a live page waits, and the page keeps its address and its status", async () => {
  const { files, gateway } = onGithub();
  const live = files.store.get('src/content/pages/about.md');
  const about = (await gateway.get(editor, { url: '/about/' })).value;
  await refuses(gateway, editor, { ...about, url: '/about-us/' });
  await refuses(gateway, editor, { ...about, creativeWorkStatus: 'Draft' });
  await refuses(gateway, blog, { ...about, name: 'Not a type of the app' });
  const answer = await save(gateway, editor, { ...about, name: 'About us' });
  assert.equal(answer.ok, true, answer.error?.message);
  assert.equal(files.store.get('src/content/pages/about.md'), live);
  assert.deepEqual(
    [(await stored(gateway, about['@id'])).name, (await gateway.get(visitor, { url: '/about/' })).value.name],
    ['About us', 'About'],
  );
  const stale = await gateway.save(editor, [{ document: { ...about, name: 'Old' }, openedAt: about.dateModified }]);
  assert.equal(stale.error.code, 'conflict');
});

test("on a GitHub site, a page the build can't read, or that a page file can't keep, is refused and writes nothing", async () => {
  const timed = (text) => `---\ntitle: "Timed"\n${text}publishAt: "2999-01-01T08:00:00.000Z"\n---\n\nSoon\n`;
  const { files, gateway } = onGithub({
    "src/content/pages/what's-new_1.0.md": '---\ntitle: "New"\npath: /new/\n---\n',
    'src/content/pages/aaa.md': '---\ntitle: "Named"\nslug: named\n---\n',
    'src/content/pages/ny/team.md': '---\ntitle: "Team"\n---\n',
    'src/content/pages/wide.md': '--- \ntitle: "Wide"\nslug: loose\n+++\n',
    'src/data/redirects.json': '{ "/before/": "/about/" }',
    'src/data/old-addresses.json': '{ "ids": {}, "paths": { "/first/": "/about/" } }',
    'public/_redirects': '# Rules\n/ruled/ /about/ 301\n',
    'src/content/pages/marked.md': '\uFEFF---\ntitle: "Marked"\npath: /mark/\n---\n',
    'src/content/pages/quoted.md': '---\nid: quoted\ntitle: "Quoted"\n"status": scheduled\npublishAt: "2020-01-01T00:00:00.000Z"\n---\n',
    'src/content/blog/summer/index.md': '---\ntitle: "Summer"\ndate: 2026-01-01\n---\n',
    'src/content/blog/Loud News.md': '---\ntitle: "Loud"\ndate: 2026-01-01\n---\n',
    'src/content/pages/About-us.md': '---\ntitle: "Us"\npath: /us/\n---\n',
    'src/content/pages/Our team.md': '---\ntitle: "Team"\npath: /team/\n---\n',
    'src/content/pages/work/index.md': '---\ntitle: "Work"\npath: /cases/\n---\n',
    'src/content/pages/odd.md': '---\ntitle: "Odd"\npath: /odd-address/\nunknown: 1\n---\n',
    'src/content/pages/hero.md':
      '---\nid: hero\ntitle: "Hero"\n---\n\n:::block{#shared}\n{ "@type": "ItemList", "blockType": "cards" }\n:::\n\n![](/a.jpg)\n',
    'src/content/pages/timed.md': timed('status: scheduled\n'),
    'src/content/pages/later.md': '---\ntitle: "Later"\n---\n',
    'src/drafts/pages/later.md': timed(''),
    'src/drafts/pages/about/autumn.md': timed(''),
    'src/drafts/pages/gone/spring.md': '---\ntitle: "Spring"\n---\n',
  });
  const at = async (url) => (await gateway.get(writer, { url })).value;
  const [timedPage, later, quoted] = [await at('/timed/'), await at('/later/'), await at('/quoted/')];
  const odd = { '@type': 'WebPage', '@id': idMaker(new Set())('page:odd'), url: '/odd-address/', name: 'Odd', text: 'Changed' };
  const page = (id, more) => ({ '@type': 'WebPage', '@id': id, url: `/${id}/`, name: id, ...more });
  const refused = {
    'no date': [post('n')],
    'no real date': [post('n', { datePublished: 'tomorrow' })],
    'no name': [dated('n', { name: undefined })],
    'a field of another kind': [dated('n', { seoTitle: 5 })],
    'a field with no place': [dated('n', { author: { '@id': 'u5n2' } })],
    'a time the file has no place for': [dated('n', { dateCreated: '2026-01-01' })],
    'an old address': [dated('n', { previousUrls: [{ '@id': 'o', url: '/old/' }] })],
    'a private document in a block': [dated('n', { text: '::block{#b}' }), list('b', { about: { '@type': 'Message', text: 'secret' } })],
    'a block written into the text': [dated('n', { text: ':::block{#b}\n{ "@type": "ItemList", "blockType": "cards" }\n:::' })],
    'an editor block written into the text': [dated('n', { text: '<div data-block="cookies"></div>' })],
    'an image the build looks for beside the page': [dated('n', { text: '![x](photo.jpg)' })],
    'an image the build looks for by its label': [dated('n', { text: '![x][Photo]\n\n[photo]: ../photo.jpg' })],
    'an image address the build cannot decode': [dated('n', { text: '![x](/a%zz.jpg)' })],
    'half a block in the text': [dated('n', { text: ':::block{#shared}\nand no end' })],
    "another page's block": [page('n', { text: '::block{#shared}' })],
    'a block in a block': [page('n', { text: '::block{#a}' }), list('a', { text: '::block{#b}' }), list('b')],
    'a block with no page': [list('b')],
    'a block the page does not place': [page('n'), list('b')],
    'a video': [page('n', { video: { '@id': 'v' } }), { '@type': 'VideoObject', '@id': 'v', contentUrl: '/v.mp4' }],
    'a file name that is taken but for case': [page('n', { url: '/about-us/' })],
    'a file name the build reads as the same': [page('n', { url: '/our-team/' })],
    'a file name the build reads as the same without its marks': [page('n', { url: '/whats-new_10/' })],
    'the name of a folder with a page': [page('n', { url: '/work/' })],
    'an address that is no file name': [page('n', { url: '/Nyheder/' })],
    'an id that starts with another character': [page('_n', { url: '/n/' })],
    'a block id that starts with another character': [page('n', { text: '::block{#_b}' }), list('_b')],
    'a long id': [page('n'.repeat(101), { url: '/n/' })],
    'two ids that differ only in case': [page('Abc', { url: '/n/' }), page('abc', { url: '/m/' })],
    'a page and an event whose ids differ only in case': [page('Abc', { url: '/n/' }), { '@type': 'Event', '@id': 'abc', name: 'E' }],
    'an id that differs only in case from one on another page': [page('Shared', { url: '/n/' })],
    'the slug of a page': [page('n', { url: '/named/' })],
    'the address of a file that starts with a byte order mark': [page('n', { url: '/mark/' })],
    "the address of a post's folder": [page('n', { url: '/summer/' })],
    'the address the build gives a post': [page('n', { url: '/loud-news/' })],
    'a page whose status only the build can read': [{ ...quoted, text: 'Changed' }],
    'an index': [page('n', { url: '/n/index/' })],
    'the address of the site itself': [page('n', { url: '/' })],
    'an address in the folder new pages had before': [page('n', { url: '/new/team/' })],
    'an address the build moves to that folder': [page('n', { url: '/ny/crew/' })],
    'an address the build reads after a loose front matter line': [page('n', { url: '/loose/' })],
    'an address the site keeps for itself': [page('n', { url: '/new/' })],
    "an address of the site's tag pages": [page('n', { url: '/blog/tags/news/' })],
    'an old address that redirects': [page('n', { url: '/before/' })],
    'an address the site had before Morpheme': [page('n', { url: '/first/' })],
    'an address a redirect rule sends on': [page('n', { url: '/ruled/' })],
    'a deep address': [page('n', { url: '/a/b/c/d/e/' })],
    "the place of a page's timed version": [page('n', { url: '/about/autumn/' })],
    'the place of a waiting version': [page('n', { url: '/gone/' })],
    'a page with a stored time': [{ ...timedPage, name: 'Changed' }],
    'a page whose waiting version has a time': [{ ...later, name: 'Changed' }],
  };
  const all = app(...['BlogPosting', 'WebPage', 'ItemList', 'VideoObject', 'ImageObject', 'Event'].map((type) => [type, 'save']));
  for (const [what, documents] of Object.entries(refused)) {
    const answer = await save(gateway, all, ...documents);
    assert.equal(answer.error?.code, 'denied', `${what}: ${answer.error?.message}`);
  }
  assert.equal((await save(gateway, all, odd)).error.code, 'failed');
  const toml = onGithub({ 'src/content/pages/toml.md': '+++\ntitle = "News"\nslug = "news"\n+++\n\nHello\n' });
  assert.equal((await save(toml.gateway, all, page('n', { url: '/news/' }))).error.code, 'failed');
  assert.equal((await save(gateway, all, page('n', { text: 'x'.repeat(600_000) }))).error.code, 'failed');
  assert.equal(files.commits.length, 0);
});

test('on a GitHub site, an app takes no ID or address of an archived page', async () => {
  const front = (id, title) => `---\nid: ${id}\ntitle: ${title}\n---\n\nHello\n`;
  const block = ':::block{#b}\n{ "@type": "ItemList", "blockType": "cards" }\n:::\n';
  const files = repository({
    'src/content/pages/old.md': front('gone', 'Old') + block,
    'src/content/pages/about.md': front('about', 'About'),
  });
  const gateway = gatewayStorage(githubProvider(files));
  assert.equal((await gateway.archive(writer, 'gone')).ok, true);
  const before = new Map(files.store);
  const reader = app(['WebPage', 'save'], ['BlogPosting', 'save'], ['Event', 'save'], ['ItemList', 'save']);
  const page = (id, url) => ({ '@type': 'WebPage', '@id': id, name: 'New', url, text: 'New' });
  await refuses(gateway, reader, page('gone', '/new/'));
  await refuses(gateway, reader, { ...page('gone', '/new/'), '@type': 'BlogPosting', datePublished: '2026-12-01' });
  await refuses(gateway, reader, { '@type': 'Event', '@id': 'gone', name: 'New' });
  await refuses(gateway, reader, { '@type': 'Event', '@id': 'GONE', name: 'New' });
  await refuses(gateway, reader, { ...page('new', '/new/'), text: '::block{#b}' }, list('b'));
  await refuses(gateway, reader, page('new', '/old/'));
  assert.deepEqual(files.store, before);
  assert.equal((await gateway.restore(writer, 'gone')).ok, true);
  assert.equal((await stored(gateway, 'gone')).name, 'Old');

  await files.commit('Rename', [
    { path: 'src/content/pages/old.md', text: null },
    { path: 'src/content/pages/renamed.md', text: files.store.get('src/content/pages/old.md') },
  ]);
  const [renamed, b] = [await stored(gateway, 'gone'), await stored(gateway, 'b')];
  assert.equal((await save(gateway, reader, { ...renamed, text: 'Hello' })).ok, true);
  const again = await save(gateway, reader, { ...(await stored(gateway, 'gone')), text: renamed.text }, { ...b, dateModified: undefined });
  assert.equal(again.ok, true, again.error?.message);
});

test('on a GitHub site, an app saves a page under /blog/, with links and images that need no file beside it', async () => {
  const { files, gateway } = onGithub({ 'src/content/pages/old.md': '---\nid: old\ntitle: Old\n---\n\n![x](photo.jpg)\n' });
  const text = '    npm install\n\n![x](/a%20b.jpg) ![x](https://example.com/a.jpg) [y][about]\n\n[about]: about\n\n`![x](code.jpg)`';
  const sent = { '@type': 'WebPage', '@id': 'team', url: '/blog/team/', name: 'Team', text };
  const answer = await save(gateway, editor, sent);
  assert.equal(answer.ok, true, answer.error?.message);
  assert.ok(files.store.has('src/content/pages/blog/team.md'));
  const { '@type': type, url, text: kept } = await stored(gateway, 'team');
  assert.deepEqual([type, url, kept], ['WebPage', '/blog/team/', text]);
  const changed = await save(gateway, editor, { ...(await stored(gateway, 'team')), name: 'New', text: `${text}\n\nBye` });
  assert.equal(changed.value?.[0].text, `${text}\n\nBye`, changed.error?.message);
  assert.equal((await save(gateway, editor, { ...(await stored(gateway, 'old')), name: 'New' })).ok, true);
});

test("on a GitHub site, an app's text is never read as a field of the page file, so its change waits for a person", async () => {
  const time = 'publishAt: "2020-01-01T00:00:00.000Z"';
  const about = { 'src/content/pages/about.md': '---\nid: about\ntitle: About\n---\n\nHello\n' };
  const image = (description) => ({ '@type': 'ImageObject', '@id': 'photo', contentUrl: '/a.jpg', description });
  const texts = [`\n${time}`, `${time}\n# x`, `a\n${time}\nb`, `Hi\u2028${time}`, `Hi\u2029${time}`];
  for (const text of texts) {
    const ways = [
      [{ description: text }],
      [{ name: text }],
      [{ image: { '@id': 'photo' } }, image(text)],
      [{ image: { '@id': 'photo' } }, dated('other', { image: { '@id': 'photo' } }), image(text)],
    ];
    for (const [fields, ...rest] of ways) {
      const { files, gateway } = onGithub(about);
      const answer = await save(gateway, editor, { ...(await stored(gateway, 'about')), ...fields, text: 'Changed' }, ...rest);
      assert.equal(answer.ok, true, answer.error?.message);
      const waiting = files.store.get('src/drafts/pages/about.md');
      assert.equal(isWaitingDue(waiting), false, waiting);
      assert.equal(files.store.get('src/content/pages/about.md'), about['src/content/pages/about.md']);
      const { image: used, ...page } = await stored(gateway, 'about');
      assert.equal(used ? (await stored(gateway, used['@id'])).description : page[Object.keys(fields)[0]], text);
    }
  }

  const past = { 'src/content/pages/about.md': `---\nid: about\ntitle: About\n${time}\n---\n\nHello\n` };
  const old = onGithub(past);
  assert.equal((await save(old.gateway, editor, { ...(await stored(old.gateway, 'about')), text: 'Changed' })).ok, true);
  assert.equal(isWaitingDue(old.files.store.get('src/drafts/pages/about.md')), false);

  const { files, gateway } = onGithub();
  await save(gateway, editor, dated('news', { seoDescription: 'Hi\n\u2028status: "draft"\nmore' }));
  await gateway.publish(writer, 'news');
  const live = files.store.get('src/content/blog/news.md');
  assert.equal((await save(gateway, editor, { ...(await stored(gateway, 'news')), text: 'Changed' })).ok, true);
  assert.equal(files.store.get('src/content/blog/news.md'), live);
});

test("on a GitHub site, an app's files stay small enough to read back, and no more of them than the limit", async () => {
  const full = Object.fromEntries(
    Array.from({ length: 500 }, (_, n) => [`src/data/events/e${n}.json`, JSON.stringify({ '@graph': [event(`e${n}`)] })]),
  );
  const { files, gateway } = onGithub(full);
  assert.equal((await save(gateway, planner, event('one-more'))).error.code, 'denied');
  assert.equal((await save(gateway, planner, { ...(await stored(gateway, 'e1')), description: 'x'.repeat(600_000) })).error.code, 'failed');
  assert.equal(files.commits.length, 0);
  assert.equal((await save(gateway, planner, { ...(await stored(gateway, 'e1')), name: 'Renamed' })).ok, true);
});

test("a GitHub site's save rules see a scheduled change and a page it can't read, and refuse all on an unreadable data file", async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const { files } = onGithub({
    'src/drafts/pages/about/autumn.md': '---\ntitle: "About"\npath: /autumn/\npublishAt: "2999-01-01T08:00:00.000Z"\n---\n\nSoon\n',
    'src/content/pages/Our team.md': '---\ntitle: "Team"\npath: /team/\n---\n',
    'src/content/pages/work/index.md': '---\ntitle: "Work"\npath: /cases/\n---\n',
    'src/content/pages/odd.md': '---\ntitle: "Odd"\npath: /odd-address/\nunknown: 1\n---\n\nHello\n',
  });
  const gateway = gatewayStorage(withFallback(storage, githubProvider(files)));
  for (const url of ['/autumn/', '/odd-address/'])
    assert.equal((await save(gateway, blog, post('mine', { url }))).error.code, 'denied', url);
  files.store.set('src/data/events/broken.json', '{');
  assert.equal((await save(gateway, blog, post('mine'))).error.code, 'failed');
  assert.deepEqual(await storage.held(['mine']), []);
});

test("an app can't save a page that shares its ID with another page's file until a person names the original", async () => {
  const page = (title, image) => `---\nid: shared\ntitle: ${title}\nimage: /media/${image}.png\n---\n\nHello\n`;
  const { files, gateway } = onGithub({
    'src/content/pages/plans.md': page('Plans', 'lamp'),
    'src/content/pages/copy.md': page('Copy', 'logo'),
    'src/content/pages/about.md': '---\nid: about\ntitle: About\nimage: /media/logo.png\n---\n\nHello\n',
  });
  files.repairCopies = () => assert.fail('a save reads the commits a second time');
  const reader = app(['WebPage', 'save'], ['ImageObject', 'save']);
  const pages = (await gateway.list(writer, { type: 'WebPage' })).value;
  const before = new Map(files.store);
  for (const { dateModified, ...document } of pages.filter(({ name }) => name !== 'About')) {
    const answer = await gateway.save(reader, [{ document: { ...document, name: 'New' }, openedAt: dateModified }]);
    assert.equal(answer.error?.code, 'denied');
    assert.match(answer.error.message, /names the original/);
  }
  const images = (await gateway.list(writer, { type: 'ImageObject' })).value;
  const image = images.find(({ contentUrl }) => contentUrl === '/media/logo.png');
  const { dateModified, ...lamp } = images.find(({ contentUrl }) => contentUrl === '/media/lamp.png');
  const answer = await gateway.save(reader, [{ document: { ...lamp, description: 'A red lamp' }, openedAt: dateModified }]);
  assert.match(answer.error?.message ?? '', /names the original/);
  assert.deepEqual(files.store, before);
  assert.equal((await save(gateway, reader, { ...(await stored(gateway, 'about')), name: 'New' }, image)).ok, true);

  files.store.delete('src/content/pages/copy.md');
  assert.equal((await save(gateway, reader, { ...(await stored(gateway, 'shared')), name: 'New' })).ok, true);
});
