import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { blobId } from '../git.mjs';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { colorFile } from './colorFiles.mjs';
import { cookieFields } from './cookieList.mjs';
import { sqliteConnection } from './connection.mjs';
import { repository } from './fixtures/repository.mjs';
import { footerFile } from './footerFile.mjs';
import { batched, githubProvider } from './githubProvider.mjs';
import { blockHtml, parseBlock } from '../blocks.mjs';
import { LAST_PUBLISHED, PROMOTIONS } from '../promotions.mjs';
import { editorTextOf } from './pageFileBlocks.mjs';
import { openStorage } from './storage.mjs';
import { defineSite } from '../../site/defineSite.mjs';
import { bucketProblems, storageProblems, withFallback } from './providers.mjs';

const WRITER = { kind: 'account', id: 'editor' };
const VISITOR = { kind: 'visitor' };
const ABOUT = 'src/content/pages/about.md';
const ABOUT_SOURCE = '---\nid: abt1\ntitle: "About"\ntemplate: wide\nkeywords: "a, b"\n---\n\nHello\n';

const open = (initial = { [ABOUT]: ABOUT_SOURCE }) => {
  const files = { ...repository(initial), versionText: async () => ABOUT_SOURCE };
  return { files, gateway: gatewayStorage(githubProvider(files)) };
};

const aboutOf = async (gateway, reader = WRITER) => (await gateway.list(reader, { type: 'WebPage' })).value[0];

test('a page file is a document whose dateModified is its git id, and a visitor sees only what is published', async () => {
  const { gateway } = open({
    [ABOUT]: ABOUT_SOURCE,
    'src/content/pages/hidden.md': '---\ntitle: "Hidden"\nstatus: draft\n---\n\nSecret\n',
  });
  const pages = (await gateway.list(WRITER, { type: 'WebPage' })).value;
  assert.deepEqual(pages.map((page) => page.name).sort(), ['About', 'Hidden']);
  assert.match(pages[0].dateModified, /^[0-9a-f]{40}$/);
  assert.deepEqual(
    (await gateway.list(VISITOR, { type: 'WebPage' })).value.map((page) => page.name),
    ['About'],
  );
  assert.equal((await gateway.get(WRITER, { url: '/about/' })).value.name, 'About');
});

test('a save of a live page is its waiting version and changes only what changed; Publish makes it the page file', async () => {
  const { files, gateway } = open();
  const page = await aboutOf(gateway);
  const saved = await gateway.save(WRITER, [{ document: { ...page, name: 'About us' }, openedAt: page.dateModified }]);
  assert.equal(saved.ok, true);
  assert.equal(files.store.get(ABOUT), ABOUT_SOURCE);
  assert.equal(files.store.get('src/drafts/pages/about.md'), ABOUT_SOURCE.replace('title: "About"', 'title: "About us"'));
  assert.deepEqual(
    (await gateway.list(VISITOR, { type: 'WebPage' })).value.map((document) => document.name),
    ['About'],
  );

  assert.equal((await gateway.publish(WRITER, page['@id'])).ok, true);
  assert.equal(files.store.get(ABOUT), ABOUT_SOURCE.replace('title: "About"', 'title: "About us"'));
  assert.equal(files.store.has('src/drafts/pages/about.md'), false);
});

test('a save over a file someone else changed is a conflict, and a new page is saved as a draft file', async () => {
  const { files, gateway } = open();
  const page = await aboutOf(gateway);
  const stale = await gateway.save(WRITER, [{ document: { ...page, name: 'Mine' }, openedAt: 'an-older-id' }]);
  assert.equal(stale.ok, false);
  assert.equal(stale.error.code, 'conflict');
  assert.equal(files.commits.length, 0);

  const made = await gateway.save(WRITER, [
    { document: { '@type': 'WebPage', '@id': 'newp1', url: '/news/', name: 'News', creativeWorkStatus: 'Draft' } },
  ]);
  assert.equal(made.ok, true);
  assert.match(files.store.get('src/content/pages/news.md'), /^---\nid: newp1\ntitle: News\nstatus: "draft"\n---/);
});

test('unpublish makes the page file a draft with the text that waited', async () => {
  const { files, gateway } = open();
  const page = await aboutOf(gateway);
  await gateway.save(WRITER, [{ document: { ...page, name: 'About us' }, openedAt: page.dateModified }]);
  assert.equal((await gateway.unpublish(WRITER, page['@id'], { redirect: 'p2' })).ok, false, 'a file cannot send its visitors on');
  const { value } = await gateway.unpublish(WRITER, page['@id']);
  assert.deepEqual([value.name, value.creativeWorkStatus], ['About us', 'Draft']);
  assert.deepEqual((await gateway.list(VISITOR, { type: 'WebPage' })).value, []);
  assert.equal(files.store.has('src/drafts/pages/about.md'), false);
  assert.equal((await gateway.unpublish(WRITER, page['@id'])).ok, false);
});

test('a page file has a time to publish its changes, and no time to unpublish', async () => {
  const { files, gateway } = open();
  const schedule = gatewaySchedule(githubProvider(files));
  const publishTime = '2099-01-01T08:00:00.000Z';
  const page = await aboutOf(gateway);
  assert.equal((await schedule.save(WRITER, 'abt1', { publishTime, unpublishTime: '2099-02-01T08:00:00.000Z' })).ok, false);
  assert.equal((await schedule.save(WRITER, 'abt1', { publishTime }, [{ document: page, openedAt: page.dateModified }])).ok, false);
  assert.equal(files.commits.length, 0);
  assert.equal((await schedule.save(WRITER, 'abt1', { publishTime })).value.publishTime, publishTime);
  assert.equal(files.store.get(ABOUT), ABOUT_SOURCE);
  assert.deepEqual((await schedule.list(WRITER)).value, [{ id: 'abt1', publishTime }]);
  assert.equal((await schedule.save(WRITER, 'abt1', { publishTime: null })).ok, true);
  assert.deepEqual((await schedule.list(WRITER)).value, []);
  const ownTime = open({ [ABOUT]: ABOUT_SOURCE.replace('---\n', `---\nstatus: scheduled\npublishAt: "${publishTime}"\n`) });
  const timed = gatewaySchedule(githubProvider(ownTime.files));
  assert.equal((await timed.list(WRITER)).value[0].publishTime, publishTime);
  assert.equal((await timed.save(WRITER, 'abt1', { publishTime: null })).ok, true);
  assert.deepEqual((await timed.list(WRITER)).value, [], 'a time in the page file itself goes away too');
});

test('archive takes the file away and restore writes it back from its history', async () => {
  const { files, gateway } = open();
  const page = await aboutOf(gateway);
  await gateway.archive(WRITER, page['@id']);
  assert.equal(files.store.has(ABOUT), false);
  assert.equal((await gateway.restore(WRITER, page['@id'])).ok, true);
  assert.equal(files.store.get(ABOUT), ABOUT_SOURCE);
  assert.equal((await gateway.history(WRITER, page['@id'])).value[0].savedBy, 'Sam');
});

test('a list filters by type and keyword, sorts and limits in memory, like the database does', async () => {
  const page = (title, keywords) => `---\ntitle: "${title}"\nkeywords: "${keywords}"\n---\n\nText\n`;
  const { gateway } = open({
    [ABOUT]: page('About', 'a, b'),
    'src/content/pages/pancakes.md': page('Pancakes', 'recipes, vegan'),
    'src/content/pages/stew.md': page('Stew', 'recipes'),
  });
  const names = async (options) => (await gateway.list(VISITOR, { type: 'WebPage', ...options })).value.map((document) => document.name);
  const tagged = { match: 'all', rules: [{ field: 'keywords', comparison: 'contains', value: 'recipes' }] };
  assert.deepEqual(await names({ filter: tagged, sort: { field: 'name', direction: 'asc' } }), ['Pancakes', 'Stew']);
  assert.deepEqual(await names({ filter: tagged, sort: { field: 'name', direction: 'desc' }, limit: 1 }), ['Stew']);
  const either = { match: 'any', rules: [...tagged.rules, { field: 'keywords', comparison: 'contains', value: 'a' }] };
  assert.deepEqual(await names({ filter: either, sort: { field: 'name', direction: 'asc' } }), ['About', 'Pancakes', 'Stew']);
});

test('what does not work on page files says so', async () => {
  const { gateway } = open();
  const page = await aboutOf(gateway);
  assert.match((await gateway.usage(WRITER)).error.message, /does not do a space report/);
  const set = await gateway.save(WRITER, [{ document: page, openedAt: page.dateModified }], { changeSet: 'set1' });
  assert.match(set.error.message, /does not do change sets/);
});

const header = (name) => [
  { '@type': 'WPHeader', '@id': 'h1', name, text: '::block{#bar1}', creativeWorkStatus: 'Published' },
  { '@type': 'WebPageElement', '@id': 'bar1', componentType: 'SmallAppBar', creativeWorkStatus: 'Published' },
];
const database = () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  return storage.setup().then(() => gatewayStorage(storage));
};

for (const [provider, make] of Object.entries({ database, github: async () => open().gateway }))
  test(`a header is saved, published, found, archived, restored and deleted the same way on ${provider}`, async () => {
    const gateway = await make();
    const must = async (answer) => {
      const { ok, value, error } = await answer;
      assert.ok(ok, error?.message);
      return value;
    };
    const names = async (reader, options = {}) =>
      (await must(gateway.list(reader, { type: 'WPHeader', ...options }))).map((document) => document.name);
    const created = await must(
      gateway.save(
        WRITER,
        header('Main header').map((document) => ({ document, openedAt: null })),
      ),
    );
    assert.deepEqual(await names(VISITOR), []);
    await must(gateway.publish(WRITER, 'h1'));
    assert.deepEqual(await names(VISITOR), ['Main header']);

    const site = await must(gateway.get(WRITER, { id: 'site' }));
    await must(gateway.save(WRITER, [{ document: { ...site, header: { '@id': 'h1' } }, openedAt: site.dateModified }]));
    assert.equal((await must(gateway.get(VISITOR, { id: 'site' }))).header, undefined);
    await must(gateway.publish(WRITER, 'site'));
    assert.deepEqual((await must(gateway.get(VISITOR, { id: 'site' }))).header, { '@id': 'h1' });

    const stale = await gateway.save(WRITER, [{ document: created[0], openedAt: 'an-older-id' }]);
    assert.equal(stale.error.code, 'conflict');
    const [now] = await must(gateway.list(WRITER, { type: 'WPHeader' }));
    await must(gateway.save(WRITER, [{ document: { ...now, name: 'New name' }, openedAt: now.dateModified }]));
    assert.deepEqual([await names(WRITER), await names(VISITOR)], [['New name'], ['Main header']]);
    assert.deepEqual(await names(WRITER, { query: '::block{#bar1}' }), ['New name']);

    await must(gateway.archive(WRITER, 'h1'));
    assert.deepEqual(await names(VISITOR), []);
    assert.equal((await must(gateway.list(WRITER, { type: 'WPHeader' })))[0].creativeWorkStatus, 'Archived');
    await must(gateway.restore(WRITER, 'h1'));
    assert.deepEqual(await names(VISITOR), ['Main header']);
    assert.equal((await gateway.delete(WRITER, 'h1')).ok, false);
    await must(gateway.archive(WRITER, 'h1'));
    await must(gateway.delete(WRITER, 'h1'));
    assert.deepEqual(await names(WRITER), []);
  });

test('a header is one file with its blocks, its waiting version is a draft file, and a bad id is never a path', async () => {
  const { files, gateway } = open();
  await gateway.save(
    WRITER,
    header('Main header').map((document) => ({ document, openedAt: null })),
  );
  await gateway.publish(WRITER, 'h1');
  assert.deepEqual(
    [...files.store.keys()].filter((path) => path.endsWith('.json')),
    ['src/data/headers/h1.json'],
  );
  assert.deepEqual(
    JSON.parse(files.store.get('src/data/headers/h1.json'))['@graph'].map((document) => document['@id']),
    ['h1', 'bar1'],
  );
  const commits = files.commits.length;
  const bad = await gateway.save(WRITER, [{ document: { '@type': 'WPHeader', '@id': '../../site/x', name: 'x' } }]);
  assert.equal(bad.ok, false);
  assert.equal(files.commits.length, commits);
});

test('a promotion is one file with the block inside it, and unpublishing it leaves only its waiting version', async () => {
  const { files, gateway } = open();
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up', text: '::block{#g6b1}' };
  const list = { '@type': 'ItemList', '@id': 'g6b1', componentType: 'StandardList', itemListElement: [] };
  const read = async (reader, id) => (await gateway.get(reader, { id })).value;
  await gateway.save(
    WRITER,
    [promotion, list].map((document) => ({ document, openedAt: null })),
  );
  await gateway.publish(WRITER, 'g6p1');
  const file = 'src/data/promotions/g6p1.json';
  assert.deepEqual(
    JSON.parse(files.store.get(file))['@graph'].map((document) => document['@id']),
    ['g6p1', 'g6b1'],
  );
  assert.equal((await read(VISITOR, 'g6p1')).name, 'Sign up');

  const { ok, error } = await gateway.unpublish(WRITER, 'g6p1');
  assert.ok(ok, error?.message);
  assert.equal(files.store.has(file), false);
  assert.deepEqual([await read(VISITOR, 'g6p1'), await read(VISITOR, 'g6b1')], [null, null]);
  assert.equal((await read(WRITER, 'g6p1')).creativeWorkStatus, 'Draft');
  await gateway.publish(WRITER, 'g6p1');
  assert.equal((await read(VISITOR, 'g6p1')).name, 'Sign up');
  await gateway.archive(WRITER, 'g6p1');
  assert.equal((await gateway.unpublish(WRITER, 'g6p1')).ok, false);
  assert.equal((await read(WRITER, 'g6p1')).creativeWorkStatus, 'Archived');
});

test('of the promotions kept in files, the one published last comes first', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-01T08:00:00Z') });
  const { gateway } = open();
  const promotion = { '@type': 'WebPageElement', componentType: 'BasicDialog', openOn: 'exit', isPartOf: { '@id': 'site' } };
  for (const id of ['g6p1', 'g6p2', 'g6p3']) {
    await gateway.save(WRITER, [{ document: { ...promotion, '@id': id, name: id }, openedAt: null }]);
    await gateway.publish(WRITER, id);
    t.mock.timers.tick(1000);
  }
  const { ok, error } = await gateway.publish(WRITER, 'g6p2');
  assert.ok(ok, error?.message);
  const { value } = await gateway.list(VISITOR, { type: 'WebPageElement', filter: PROMOTIONS, sort: LAST_PUBLISHED });
  assert.deepEqual(
    value.map((each) => each['@id']),
    ['g6p2', 'g6p3', 'g6p1'],
  );
});

test('a promotion written by hand is unpublished too, and the version that was live stays in its history', async () => {
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up', text: '::block{#g6b1}' };
  const list = { '@type': 'ItemList', '@id': 'g6b1', componentType: 'StandardList', itemListElement: [] };
  const files = repository({ 'src/data/promotions/g6p1.json': JSON.stringify({ '@graph': [list, promotion] }) });
  const changes = async (path) => {
    const found = [];
    for await (const change of files.changesOf([path])[0]) found.push(change);
    return found;
  };
  files.history = async (path) => (await changes(path)).map(({ id, savedAt }) => ({ id, savedAt, savedBy: 'Sam' }));
  files.versionText = async (path, version) => (await changes(path)).find(({ id }) => id === version).text;
  const gateway = gatewayStorage(githubProvider(files));
  const names = async () => (await gateway.history(WRITER, 'g6p1')).value.map(({ data }) => data.name);

  const { dateModified, ...now } = (await gateway.get(WRITER, { id: 'g6p1' })).value;
  await gateway.save(WRITER, [{ document: { ...now, name: 'New' }, openedAt: dateModified }]);
  const { ok, value, error } = await gateway.unpublish(WRITER, 'g6p1');
  assert.ok(ok, error?.message);
  assert.equal(value['@id'], 'g6p1');
  assert.equal((await gateway.get(VISITOR, { id: 'g6p1' })).value, null);
  assert.deepEqual(await names(), ['New', 'New', 'Sign up']);
  await gateway.publish(WRITER, 'g6p1');
  assert.deepEqual(await names(), ['New', 'Sign up']);
});

test('a block stays in the one file that holds it, so unpublishing a promotion takes down only its own', async () => {
  const banner = { '@type': 'WebPageElement', '@id': 'old1', componentType: 'Banner', creativeWorkStatus: 'Published' };
  const old = { '@type': 'WPHeader', '@id': 'h0', name: 'Old', text: '::block{#old1}', creativeWorkStatus: 'Published' };
  const { files, gateway } = open({ [ABOUT]: ABOUT_SOURCE, 'src/data/headers/h0.json': JSON.stringify({ '@graph': [old, banner] }) });
  const bar = { '@type': 'WebPageElement', '@id': 'bar1', componentType: 'CookieList' };
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up', text: '::block{#bar3}' };
  const header = { '@type': 'WPHeader', '@id': 'h1', name: 'Main', text: '::block{#bar2}' };
  const save = (documents) =>
    gateway.save(
      WRITER,
      documents.map(({ dateModified = null, ...document }) => ({ document, openedAt: dateModified })),
    );
  assert.ok((await save([{ ...(await aboutOf(gateway)), text: '::block{#bar1}' }, bar])).ok);
  assert.ok((await save([header, { ...bar, '@id': 'bar2' }])).ok);
  assert.ok((await save([promotion, { ...bar, '@id': 'bar3' }])).ok);
  const stored = async (id) => (await gateway.get(WRITER, { id })).value;
  const commits = files.commits.length;
  for (const id of ['bar1', 'bar2'])
    assert.match((await save([{ ...(await stored(id)), componentType: 'Banner' }])).error.message, /promotion/);
  assert.match((await save([{ ...(await stored('g6p1')), componentType: 'CookieList' }])).error.message, /promotion/);
  for (const [id, block] of [
    ['h1', 'bar3'],
    ['g6p1', 'bar2'],
    ['g6p1', 'bar1'],
  ]) {
    const sharing = { ...(await stored(id)), text: `::block{#${block}}` };
    assert.match((await save([sharing])).error.message, /another file holds/);
    assert.match((await save([sharing, await stored(block)])).error.message, /another file holds/);
  }
  const both = [
    { ...(await stored('h1')), text: '::block{#bar2}\n\n::block{#bar4}' },
    { ...promotion, '@id': 'g6p2', text: '::block{#bar4}' },
  ];
  for (const each of [both, both.toReversed()])
    assert.match((await save([...each, { ...bar, '@id': 'bar4' }])).error.message, /another file holds/);
  assert.equal((await gateway.unpublish(WRITER, 'old1')).ok, false);
  assert.equal(files.commits.length, commits);
  assert.equal((await gateway.get(VISITOR, { id: 'h0' })).value.name, 'Old');
  assert.ok(
    (
      await save([
        { ...(await stored('h1')), text: '' },
        { ...header, '@id': 'h2' },
      ])
    ).ok,
    'a block moves from one header to another',
  );
});

test('a save never drops what it says it saved, and publishing an archived header brings it back', async () => {
  const { files, gateway } = open();
  const page = await aboutOf(gateway);
  const menu = {
    '@type': 'SiteNavigationElement',
    '@id': 'm1',
    name: 'Main menu',
    hasPart: [{ '@id': 'i1', about: { '@id': page['@id'] } }],
  };
  const saved = await gateway.save(WRITER, [{ document: menu }, { document: { ...page, name: 'About us' }, openedAt: page.dateModified }]);
  assert.equal(saved.ok, true);
  assert.equal((await aboutOf(gateway)).name, 'About us');

  const site = (await gateway.get(WRITER, { id: 'site' })).value;
  const named = await gateway.save(WRITER, [{ document: { ...site, name: 'My site' }, openedAt: site.dateModified }]);
  assert.match(named.error.message, /can't keep all of site/);
  assert.equal((await gateway.publish(WRITER, 'site')).ok, true);

  const footer = { '@type': 'WPFooter', '@id': 'footer', text: '::block{#mine1}' };
  const block = { '@type': 'ItemList', '@id': 'mine1', componentType: 'ButtonGroup', itemListElement: [] };
  assert.equal((await gateway.save(WRITER, [{ document: footer }, { document: block }])).ok, false);
  assert.equal(files.store.has('src/drafts/data/footer.json'), false);

  await gateway.publish(WRITER, 'm1');
  await gateway.archive(WRITER, 'm1');
  await gateway.publish(WRITER, 'm1');
  assert.equal((await gateway.get(VISITOR, { id: 'm1' })).value?.creativeWorkStatus, 'Published');
});

test('the footer and colors files read and save as the database keeps them', async () => {
  const footer = JSON.stringify({ text: 'Hello\n\n<div data-block="buttons" data-props="{&quot;items&quot;:[]}"></div>' });
  const colors = await readFile(new URL('../../starter/src/data/colors.json', import.meta.url), 'utf8');
  const files = repository({ 'src/data/footer.json': footer, 'src/data/colors.json': colors });
  const gateway = gatewayStorage(githubProvider(files, { colors: 'src/data/colors.json' }));

  const held = footerFile(gateway);
  const before = await held.read();
  await held.save({ text: 'Bye' }, before.oid);
  assert.deepEqual(JSON.parse(files.store.get('src/data/footer.json')), { text: 'Bye' });

  const scheme = (await colorFile(gateway).read()).text;
  assert.deepEqual(JSON.parse(scheme).light, JSON.parse(colors).light);
  const next = JSON.parse(colors);
  next.light.primary = '#000000';
  await colorFile(gateway).save(next, (await colorFile(gateway).read()).oid);
  assert.equal(JSON.parse(files.store.get('src/data/colors.json')).light.primary, '#000000');
  assert.equal(files.store.has('src/drafts/data/colors.json'), false);
});

test('the files of the cookie list are one document, as the database keeps it, without a file that cannot be read', async () => {
  const { gateway } = open({
    'src/data/cookie-list/ga.json': JSON.stringify({ name: '_ga', category: 'statistics', new: false }),
    'src/data/cookie-list/broken.json': '{ "name": ',
  });
  const { value: list } = await gateway.get({ kind: 'app', id: 'any', permissions: [] }, { id: 'cookieList' });
  assert.deepEqual(list.itemListElement.map(cookieFields), [{ name: '_ga', category: 'statistics' }]);
  assert.deepEqual((await gateway.list(VISITOR, { type: 'ItemList' })).value, [list]);
  assert.deepEqual((await open({}).gateway.get(VISITOR, { id: 'cookieList' })).value.itemListElement, []);
});

test('a demo page saved unchanged leaves the repository alone', async () => {
  const source = await readFile(new URL('../../demo/src/content/pages/contact.md', import.meta.url), 'utf8');
  const { files, gateway } = open({ 'src/content/pages/contact.md': source });
  const page = await aboutOf(gateway);
  assert.equal((await gateway.save(WRITER, [{ document: page, openedAt: page.dateModified }])).ok, true);
  assert.equal(files.commits.length, 0);
  assert.equal(files.store.get('src/content/pages/contact.md'), source);
});

test('saveText writes the Markdown the editor sent with the ID of its page, refuses a file that changed, and deletes', async () => {
  const files = repository({ [ABOUT]: ABOUT_SOURCE });
  const provider = githubProvider(files);
  const oid = await blobId(new TextEncoder().encode(ABOUT_SOURCE));
  const odd = '---\ntitle: "About"\ntemplate: wide\ncategories: "a"\nkeywords: "b"\n---\n\n<div data-block="posts"></div>\n';
  const stale = await provider.saveText('Edit about', [{ path: ABOUT, text: odd, oid: '0'.repeat(40) }]);
  assert.deepEqual(stale, { conflicts: [{ path: ABOUT, code: 'changed' }] });
  assert.equal(files.commits.length, 0);
  const taken = await provider.saveText('Add about', [{ path: ABOUT, text: odd, oid: null }]);
  assert.deepEqual(taken, { conflicts: [{ path: ABOUT, code: 'exists' }] });
  const done = await provider.saveText('Edit about', [
    { path: ABOUT, text: odd, oid },
    { path: 'src/content/pages/new.md', text: 'New\n', oid: null },
  ]);
  assert.equal(files.store.get(ABOUT), odd.replace('title:', 'id: abt1\ntitle:'));
  assert.match(files.store.get('src/content/pages/new.md'), /^---\nid: [a-z][a-z0-9]{4}\n---\n\nNew\n$/);
  assert.deepEqual(Object.keys(done.saved), [ABOUT, 'src/content/pages/new.md']);
  assert.equal(done.commit, 'commit-1');
  assert.equal(files.commits.length, 1);
  await provider.saveText('Remove', [{ path: ABOUT, text: null, oid: done.saved[ABOUT] }]);
  assert.equal(files.store.has(ABOUT), false);
  await assert.rejects(
    () => provider.saveText('Code', [{ path: 'src/site/config.ts', text: 'x', oid: null }]),
    /post, footer and colors files only/,
  );
});

const PAGES = 'src/content/pages/';
const button = (name, id) =>
  `:::block{#${id}}\n${JSON.stringify(
    {
      '@type': 'ItemList',
      componentType: 'FilledButton',
      itemListElement: [
        { '@type': 'ListItem', '@id': `${id}e`, position: 1, componentType: 'FilledButton', item: { '@type': 'Thing', name }, url: '/a/' },
      ],
    },
    null,
    2,
  )}\n:::`;
const pageOf = (id, title, ...blocks) => `---\nid: ${id}\ntitle: ${title}\n---\n\n${blocks.join('\n\n')}\n`;
const documentsIn = async (gateway) => (await gateway.list(WRITER, {})).value.filter((document) => document['@id'] !== 'site');
const idsOf = (documents) => documents.map((document) => document['@id']);
const inEditor = (files, path, change = (text) => text) => change(editorTextOf(files.store.get(path)));
const oidOf = (text) => blobId(new TextEncoder().encode(text));

test('a page and its blocks keep their IDs when their file is renamed on GitHub', async () => {
  const source = pageOf('pge1', 'Plans', button('Buy', 'blk1'));
  const before = open({ [`${PAGES}plans.md`]: source });
  const after = open({ [`${PAGES}pricing.md`]: source });
  const [was, now] = await Promise.all([before, after].map(({ gateway }) => documentsIn(gateway)));
  assert.deepEqual(idsOf(now), idsOf(was));
  assert.deepEqual(idsOf(now), ['pge1', 'blk1']);
  assert.equal(now[1].itemListElement[0]['@id'], 'blk1e');
});

test('an editor save keeps the IDs of the page, its blocks and their entries: edited, moved, copied, renamed and published', async () => {
  const live = `${PAGES}plans.md`;
  const draft = 'src/drafts/pages/plans.md';
  const files = repository({ [live]: pageOf('pge1', 'Plans', button('Buy', 'blk1'), button('Call', 'blk2')) });
  const provider = githubProvider(files);
  const sent = inEditor(files, live, (text) => text.replace('Buy', 'Buy now'));
  assert.match(sent, /<div data-block=/);
  assert.doesNotMatch(sent, /:::block/);
  await provider.saveText('Edit', [{ path: draft, text: sent, oid: null }]);
  assert.equal(files.store.get(draft), pageOf('pge1', 'Plans', button('Buy now', 'blk1'), button('Call', 'blk2')));

  const [front, first, second] = inEditor(files, draft).split(/\n+(?=<div)/);
  await provider.saveText('Move and copy', [
    { path: draft, text: [front, second.trim(), first, first].join('\n\n') + '\n', oid: await oidOf(files.store.get(draft)) },
  ]);
  const moved = [...files.store.get(draft).matchAll(/:::block\{#([^}]+)\}/g)].map((match) => match[1]);
  assert.deepEqual(moved.slice(0, 2), ['blk2', 'blk1']);
  assert.equal(new Set(moved).size, 3);
  assert.equal(files.store.get(draft).match(/blk1e/g).length, 1);

  const waiting = files.store.get(draft);
  await provider.saveText('Publish', [
    { path: live, text: inEditor(files, draft), oid: await oidOf(files.store.get(live)) },
    { path: draft, text: null, oid: await oidOf(waiting) },
  ]);
  assert.equal(files.store.get(live), waiting);

  const renamed = `${PAGES}pricing.md`;
  await provider.saveText('Rename', [
    { path: renamed, text: inEditor(files, live).replace('id: pge1\n', ''), oid: null },
    { path: live, text: null, oid: await oidOf(waiting) },
  ]);
  assert.equal(files.store.get(renamed), waiting);
});

test('a page file without IDs gets on its first save the IDs it was read with', async () => {
  const { files, gateway } = open({ [ABOUT]: '---\ntitle: About\n---\n\nHi\n\n<div data-block="buttons"></div>\n' });
  const read = await documentsIn(gateway);
  const save = { document: { ...read[0], name: 'Us' }, openedAt: read[0].dateModified };
  assert.equal((await gateway.save(WRITER, [save])).ok, true);
  const draft = files.store.get('src/drafts/pages/about.md');
  assert.match(draft, new RegExp(`^---\nid: ${read[0]['@id']}\n[^]*Hi\n\n:::block\\{#${read[1]['@id']}\\}\n`));
  assert.deepEqual(idsOf(await documentsIn(gateway)), idsOf(read));
});

test('two files with the same IDs stay two pages, and a save of one never writes in the other', async () => {
  const source = pageOf('pge1', 'Plans', button('Buy', 'blk1'));
  const [first, copy] = [`${PAGES}plans.md`, `${PAGES}plans-copy.md`];
  const { files, gateway } = open({ [copy]: source, [first]: source });
  const all = await documentsIn(gateway);
  assert.equal(new Set(idsOf(all)).size, 4);
  const [page, other] = ['/plans/', '/plans-copy/'].map((url) => all.find((document) => document.url === url));
  assert.equal(page['@id'], 'pge1');
  const saved = await gateway.save(WRITER, [{ document: { ...other, name: 'Copy' }, openedAt: other.dateModified }]);
  assert.equal(saved.ok, true);
  assert.deepEqual([...files.store.keys()].sort(), [copy, first, 'src/drafts/pages/plans-copy.md'].sort());
  assert.match(files.store.get('src/drafts/pages/plans-copy.md'), /title: Copy/);
  assert.deepEqual([files.store.get(first), files.store.get(copy)], [source, source]);

  const text = inEditor(files, first);
  await githubProvider(files).saveText('Copy', [{ path: `${PAGES}new.md`, text, oid: null }]);
  assert.doesNotMatch(files.store.get(`${PAGES}new.md`), /id: pge1|blk1/);
});

test('an archived page that was renamed comes back by the ID in its file', async () => {
  const { files, gateway } = open({ [`${PAGES}pricing.md`]: pageOf('pge1', 'Plans') });
  assert.equal((await gateway.archive(WRITER, 'pge1')).ok, true);
  assert.equal((await gateway.restore(WRITER, 'pge1')).ok, true);
  assert.equal(files.store.get(`${PAGES}pricing.md`), pageOf('pge1', 'Plans'));
});

test('a copy that shares its ID with another page comes back after it was archived', async () => {
  const source = pageOf('pge1', 'Plans');
  const { files, gateway } = open({ [`${PAGES}plans.md`]: source, [`${PAGES}plans-copy.md`]: source });
  const { '@id': id } = (await documentsIn(gateway)).find(({ url }) => url === '/plans-copy/');
  assert.equal((await gateway.archive(WRITER, id)).ok, true);
  assert.equal((await gateway.restore(WRITER, id)).ok, true);
  assert.equal(files.store.get(`${PAGES}plans-copy.md`), source);
});

test('a deleted page file that is put back keeps the IDs of its blocks and entries', async () => {
  const files = repository({});
  const source = pageOf('pge1', 'Plans', button('Buy', 'blk1'));
  await githubProvider(files).saveText('Restore', [{ path: `${PAGES}plans.md`, text: source, oid: null }]);
  assert.equal(files.store.get(`${PAGES}plans.md`), source);
});

test('a page file with front matter that is not valid can be repaired in the editor', async () => {
  const path = `${PAGES}plans.md`;
  const files = repository({ [path]: '---\nid: pge1\ntitle: "Plans\n---\n\nHi\n' });
  const fixed = '---\nid: pge1\ntitle: "Plans"\n---\n\nHi\n';
  await githubProvider(files).saveText('Repair', [{ path, text: fixed, oid: await oidOf(files.store.get(path)) }]);
  assert.equal(files.store.get(path), fixed);
});

test('an entry added in the editor keeps the ID its first save gave it', async () => {
  const path = `${PAGES}plans.md`;
  const files = repository({ [path]: pageOf('pge1', 'Plans', button('Buy', 'blk1')) });
  const provider = githubProvider(files);
  const added = (name) =>
    inEditor({ store: new Map([[path, pageOf('pge1', 'Plans', button('Buy', 'blk1'))]]) }, path, (text) =>
      text.replace(
        '}]}"></div>',
        `},{&quot;@type&quot;:&quot;ListItem&quot;,&quot;position&quot;:2,&quot;item&quot;:{&quot;@type&quot;:&quot;Thing&quot;,&quot;name&quot;:&quot;${name}&quot;}}]}"></div>`,
      ),
    );
  const save = async (text) => {
    await provider.saveText('Edit', [{ path, text, oid: await oidOf(files.store.get(path)) }]);
    return [...files.store.get(path).matchAll(/"@id": "([^"]+)"/g)].map((match) => match[1]);
  };
  const first = await save(added('Call'));
  assert.equal(first.length, 2);
  assert.equal(first[0], 'blk1e');
  assert.deepEqual(await save(added('Call us')), first);
});

test('a copied block gets an ID of its own, and the original keeps its ID and entries', async () => {
  const path = `${PAGES}plans.md`;
  const files = repository({ [path]: pageOf('pge1', 'Plans', button('Buy', 'blk1'), button('Call', 'blk2')) });
  const save = async (change) => {
    const oid = await oidOf(files.store.get(path));
    await githubProvider(files).saveText('Edit', [{ path, text: inEditor(files, path, change), oid }]);
    const now = files.store.get(path);
    return [...now.matchAll(/block\{#(\w+)\}[^]*?"@id": "(\w+)"[^]*?"name": "(\w+)"/g)].map(([, ...found]) => found);
  };
  const { props } = parseBlock(inEditor(files, path).match(/<div data-block.*<\/div>/)[0]);
  const copy = blockHtml('buttons', { ...props, '@id': 'made-in-the-editor' });
  const edited = (text) => text.replace('Buy', 'Order').replace(/<div data-block/, `${copy}\n\n<div data-block`);
  const opened = inEditor(files, path);
  const [ours, ...others] = await save(edited);
  assert.deepEqual(others, [
    ['blk1', 'blk1e', 'Order'],
    ['blk2', 'blk2e', 'Call'],
  ]);
  assert.equal(new Set([...ours, ...others.flat()]).size, 9);
  assert.deepEqual(await save(() => edited(opened)), [ours, ...others]);
  assert.deepEqual(await save((text) => text.replace('Buy', 'Rent')), [[ours[0], ours[1], 'Rent'], ...others]);
});

test('a copied block never gets an ID that another page or its block has', async () => {
  const [path, other] = [`${PAGES}plans.md`, `${PAGES}another.md`];
  const source = pageOf('pge1', 'Plans', 'Hi');
  const copyId = async (more) => {
    const files = repository({ [path]: source, ...more });
    const text = inEditor(files, path, (now) => `${now}\n${blockHtml('buttons', { items: [], '@id': 'made-in-the-editor' })}\n`);
    await githubProvider(files).saveText('Edit', [{ path, text, oid: await oidOf(source) }]);
    return files.store.get(path).match(/block\{#(\w+)\}/)[1];
  };
  const free = await copyId({});
  assert.equal(await copyId({}), free);
  assert.notEqual(await copyId({ [other]: pageOf(free, 'Another', 'Hi') }), free);
  assert.notEqual(await copyId({ [other]: pageOf('pge2', 'Another', button('Buy', free)) }), free);
});

test('copies in a quote, and copies sent with one ID, have the same IDs after each save', async () => {
  const path = `${PAGES}plans.md`;
  const files = repository({ [path]: pageOf('pge1', 'Plans', button('Buy', 'blk1')) });
  const opened = inEditor(files, path);
  const [div] = opened.match(/<div data-block.*<\/div>/);
  const copy = blockHtml('buttons', { items: [{ label: 'Buy' }], '@id': 'made-in-the-editor' });
  const text = opened.replace(div, [div, `> ${copy}`, copy, copy].join('\n\n'));
  const save = async () => {
    await githubProvider(files).saveText('Edit', [{ path, text, oid: await oidOf(files.store.get(path)) }]);
    return files.store.get(path).match(/block\{#\w+|@id(\W|quot)+\w+/g);
  };
  const first = await save();
  assert.equal(new Set(first).size, 7);
  assert.deepEqual([await save(), await save()], [first, first]);
});

test('an editor save keeps what a block holds and the editor has no field for, and a reference in an entry', async () => {
  const path = `${PAGES}plans.md`;
  const block = {
    '@type': 'ItemList',
    componentType: 'FilledCard',
    itemListElement: [
      {
        '@type': 'ListItem',
        '@id': 'e1',
        position: 1,
        item: {
          '@type': 'Product',
          '@id': 'p8x2k',
          name: 'Lamp',
          image: { '@type': 'ImageObject', contentUrl: '/media/lamp.webp', caption: 'A lamp' },
        },
      },
    ],
  };
  const unknown = {
    '@type': 'WebPageElement',
    componentType: 'Beacon',
    image: { '@type': 'ImageObject', contentUrl: '/b.webp', caption: 'B' },
  };
  const sections = Object.entries({ blk1: block, blk2: unknown }).map(
    ([id, each]) => `:::block{#${id}}\n${JSON.stringify(each, null, 2)}\n:::`,
  );
  const source = pageOf('pge1', 'Plans', sections.join('\n\n'), 'Hi');
  const files = repository({ [path]: source });
  await githubProvider(files).saveText('Edit', [
    { path, text: inEditor(files, path, (text) => text.replace('Hi', 'Hello')), oid: await oidOf(source) },
  ]);
  assert.equal(files.store.get(path), source.replace('Hi', 'Hello'));

  const draft = 'src/drafts/pages/plans.md';
  const live = files.store.get(path);
  files.store.set(draft, live.replace('A lamp', 'Not published'));
  const save = async (word, ...changes) =>
    githubProvider(files).saveText('Edit', [
      { path, text: inEditor(files, path, (text) => text.replace(/Hello|Hey/, word)), oid: await oidOf(files.store.get(path)) },
      ...changes,
    ]);
  await save('Hey');
  assert.equal(files.store.get(path), live.replace('Hello', 'Hey'));
  await save('Bye', { path: draft, text: null, oid: await oidOf(files.store.get(draft)) });
  assert.equal(files.store.get(path), live.replace('Hello', 'Bye').replace('A lamp', 'Not published'));
});

test('a live page without IDs reads the same while it has unpublished changes, and its versions share one ID', async () => {
  const { files, gateway } = open({ [ABOUT]: '---\ntitle: About\n---\n\nHi\n\n<div data-block="buttons"></div>\n' });
  const visitor = async () => idsOf((await gateway.list({ kind: 'visitor' }, {})).value.filter((each) => each['@id'] !== 'site'));
  const [before, read] = [await visitor(), await documentsIn(gateway)];
  await gateway.save(WRITER, [{ document: { ...read[0], name: 'Us' }, openedAt: read[0].dateModified }]);
  assert.deepEqual(await visitor(), before);

  const draft = files.store.get('src/drafts/pages/about.md').replace(/^id: .*$/m, 'id: abt9');
  files.store.set('src/drafts/pages/about/summer.md', draft);
  files.store.delete('src/drafts/pages/about.md');
  await githubProvider(files).saveText('Edit', [{ path: ABOUT, text: inEditor(files, ABOUT), oid: await oidOf(files.store.get(ABOUT)) }]);
  assert.match(files.store.get(ABOUT), /^id: abt9$/m);
});

test('a live page keeps its ID when only its file is renamed on GitHub while changes wait', async () => {
  const source = pageOf('pge1', 'Plans', button('Buy', 'blk1'));
  const { gateway } = open({ [`${PAGES}plans-and-pricing.md`]: source, 'src/drafts/pages/plans.md': source.replace('Plans', 'New plans') });
  const all = await documentsIn(gateway);
  assert.equal(all.find(({ url }) => url === '/plans-and-pricing/')['@id'], 'pge1');
  assert.equal(new Set(idsOf(all)).size, 4);
});

test('a page saved with any ID the contract takes is read back by it', async () => {
  for (const id of ['p.1', 'ab:c', 'émil', '0012', 'a b']) {
    const { gateway } = open({});
    const page = { '@type': 'WebPage', '@id': id, url: '/a/', name: 'A', creativeWorkStatus: 'Draft' };
    assert.equal((await gateway.save(WRITER, [{ document: page }])).ok, true);
    assert.equal((await gateway.get(WRITER, { id })).value?.name, 'A', id);
  }
});

test('a site has one database provider, and the GitHub provider is the only fallback', () => {
  assert.deepEqual(storageProblems({ content: 'd1', fallback: 'github' }), []);
  assert.deepEqual(storageProblems({ content: 'd1' }), []);
  assert.match(storageProblems({ content: 'd1', fallback: 'turso' })[0], /only "github" may be a fallback/);
  assert.match(storageProblems({ content: 'github', fallback: 'github' })[0], /both "github"/);
  assert.match(storageProblems({ content: 'my-database-app' })[0], /"d1", "sqlite" or "github"/);
  for (const media of ['r2', 'folder']) assert.deepEqual(storageProblems({ content: 'd1', media }), []);
  assert.match(storageProblems({ content: 'd1', media: 'dropbox' })[0], /"r2" or "folder"/);
});

test('a site that keeps its files in R2 without a bucket is told so', () => {
  assert.match(bucketProblems({ content: 'd1', media: 'r2' }, [])[0], /"binding": "MEDIA"/);
  assert.deepEqual(bucketProblems({ content: 'd1', media: 'r2' }, [{ binding: 'MEDIA' }]), []);
  assert.deepEqual(bucketProblems({ content: 'd1' }, []), []);
});

test('a site config must name its storage, and two cloud providers fail it', () => {
  const own = {
    name: 'A',
    description: 'A',
    locale: 'en',
    domain: 'a.example',
    siteDescription: 'A',
    repo: { owner: 'a', name: 'a', branch: 'main' },
  };
  assert.throws(() => defineSite(own), /storage\.content is missing/);
  assert.deepEqual(defineSite({ ...own, storage: { content: 'github' } }).storage, { content: 'github' });
  assert.throws(() => defineSite({ ...own, storage: { content: 'github', fallback: 'github' } }), /both "github"/);
  assert.throws(() => defineSite({ ...own, storage: { content: 'd1', fallback: 'turso' } }), /only "github" may be a fallback/);
  assert.throws(() => defineSite({ ...own, storage: { content: 'd1' } }), /deploy is missing/);
  assert.throws(
    () => defineSite({ ...own, storage: { content: 'd1' }, deploy: { provider: 'cloudflare', pages: 'fast' } }),
    /must be "cached" or "html"/,
  );
  assert.doesNotThrow(() => defineSite({ ...own, storage: { content: 'd1' }, deploy: { provider: 'cloudflare', pages: 'html' } }));
  assert.equal(defineSite({ ...own, storage: { content: 'd1' }, deploy: { provider: 'cloudflare' } }).deploy.pages, 'html');
});

test('with a fallback, a document is saved where it lives, a new one goes to the database, and a read finds both', async () => {
  const { files, gateway: github } = open();
  const database = new Map();
  const primary = {
    get: async (_reader, { id }) => database.get(id) ?? null,
    list: async () => [...database.values()],
    save: async (_reader, changes) => {
      for (const { document } of changes) database.set(document['@id'], document);
      return { saved: changes.map((change) => change.document) };
    },
  };
  const router = gatewayStorage(withFallback(primary, githubProvider(files)));
  const page = await aboutOf(github);
  await router.save(WRITER, [{ document: { ...page, name: 'In git' }, openedAt: page.dateModified }]);
  await router.save(WRITER, [{ document: { '@type': 'WebPage', '@id': 'dbp01', url: '/db/', name: 'In the database' } }]);
  assert.equal(files.store.has('src/drafts/pages/about.md'), true);
  assert.deepEqual([...database.keys()], ['dbp01']);
  assert.deepEqual((await router.list(WRITER, { type: 'WebPage' })).value.map((document) => document.name).sort(), [
    'In git',
    'In the database',
  ]);
});

test('a header that shows a picture of a page keeps its image record, though only that save reads the pages', async () => {
  const { files, gateway } = open({ [ABOUT]: ABOUT_SOURCE.replace('template: wide', 'image: /media/logo.png') });
  const [image] = (await gateway.list(WRITER, { type: 'ImageObject' })).value;
  const header = { '@type': 'WPHeader', '@id': 'h1', name: 'Main', logo: { '@id': image['@id'] } };
  assert.equal((await gateway.save(WRITER, [{ document: header, openedAt: null }])).ok, true);
  const graph = JSON.parse(files.store.get('src/drafts/data/headers/h1.json'))['@graph'];
  assert.deepEqual(
    graph.map((document) => document['@type']),
    ['WPHeader', 'ImageObject'],
  );
});

const PLANS = 'src/content/pages/plans.md';
const COPIED = 'src/content/pages/a.md';
const cards = (page, block, entry, name = 'One') =>
  `---\nid: ${page}\ntitle: Plans\n---\n\nText\n\n:::block{#${block}}\n${JSON.stringify(
    {
      '@type': 'ItemList',
      componentType: 'FilledCard',
      itemListElement: [{ '@type': 'ListItem', '@id': entry, position: 1, item: { '@type': 'Thing', name } }],
    },
    null,
    2,
  )}\n:::\n`;
const copiedPlans = async () => {
  const files = repository({ [PLANS]: cards('pge1', 'blk1', 'ent1') });
  await files.commit('Copy', [{ path: COPIED, text: files.store.get(PLANS) }]);
  return { files, provider: githubProvider(files), source: files.store.get(PLANS) };
};
const fileIds = (text) => [text.match(/^id: (.+)$/m)[1], text.match(/block\{#(.+)\}/)[1], text.match(/"@id": "(.+)"/)[1]];

test('a copy someone had open when it got its own IDs is saved with those, and not over what another person wrote', async () => {
  const { files, provider, source } = await copiedPlans();
  const oid = await blobId(new TextEncoder().encode(source));
  await files.repairCopies();
  const ids = fileIds(files.store.get(COPIED));
  for (const id of ids) assert.ok(!source.includes(id));

  const sent = editorTextOf(source).replace('One', 'Two').replace('Text', 'New text');
  assert.equal((await provider.saveText('Edit', [{ path: COPIED, text: sent, oid }])).conflicts, undefined);
  assert.equal(files.store.get(COPIED), cards(...ids, 'Two').replace('Text', 'New text'));
  assert.equal(files.store.get(PLANS), source);
  assert.deepEqual((await provider.saveText('Late', [{ path: COPIED, text: sent, oid }])).conflicts, [{ path: COPIED, code: 'changed' }]);
});

test('a copy someone had open when it got its own IDs keeps those when they rename it', async () => {
  const { files, provider, source } = await copiedPlans();
  const oid = await blobId(new TextEncoder().encode(source));
  await files.repairCopies();
  const own = files.store.get(COPIED);
  const renamed = `${PAGES}renamed.md`;
  const answer = await provider.saveText('Rename', [
    { path: renamed, text: editorTextOf(source), oid: null },
    { path: COPIED, text: null, oid },
  ]);
  assert.equal(answer.conflicts, undefined);
  assert.equal(files.store.get(renamed), own);
  assert.equal(files.store.get(PLANS), source);
});

test('copied pages get their IDs in a commit of its own, also before an app saves', async () => {
  const { files } = await copiedPlans();
  const save = batched(files);
  await save.repairCopies();
  assert.deepEqual(files.commits.at(-1).paths, [COPIED]);
  const before = files.commits.length;
  await save.flush('Save from an app');
  assert.equal(files.commits.length, before);
});

test('an app that read a copy before it got its own IDs is refused, and nothing is overwritten', async () => {
  const { files, provider } = await copiedPlans();
  const gateway = gatewayStorage(provider);
  const pages = (await gateway.list(WRITER, { type: 'WebPage' })).value;
  await files.repairCopies();
  const now = new Map(files.store);
  const copy = pages.find((page) => page['@id'] !== 'pge1');
  const answer = await gateway.save(WRITER, [{ document: { ...copy, name: 'Late' }, openedAt: copy.dateModified }]);
  assert.equal(answer.ok, false);
  assert.deepEqual(files.store, now);
});

test('a new page file never takes the ID of another page’s block', async () => {
  const source = cards('pge1', 'blk1', 'ent1');
  const files = repository({ [PLANS]: source });
  await githubProvider(files).saveText('Add', [{ path: COPIED, text: source.replace('pge1', 'pge2'), oid: null }]);
  const [page, block] = fileIds(files.store.get(COPIED));
  assert.equal(page, 'pge2');
  assert.notEqual(block, 'blk1');
  assert.equal(files.store.get(PLANS), source);
});
