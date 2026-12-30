import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { blobId } from '../git.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { colorFile } from './colorFiles.mjs';
import { sqliteConnection } from './connection.mjs';
import { repository } from './fixtures/repository.mjs';
import { footerFile } from './footerFile.mjs';
import { githubProvider } from './githubProvider.mjs';
import { editorTextOf } from './pageFileBlocks.mjs';
import { idsOfPage, pagesIn, sharedIdProblems, writtenIds } from './pageFileIds.mjs';
import { openStorage } from './storage.mjs';
import { defineSite } from '../../site/defineSite.mjs';
import { storageProblems, withFallback } from './providers.mjs';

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

test('two files with the same IDs stay two pages, and neither has the ID or takes a save from an app until one is changed', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const [original, copy] = [`${PAGES}pricing.md`, `${PAGES}faq.md`];
  const { files, gateway } = open({ [original]: source, [copy]: source });
  const all = await documentsIn(gateway);
  assert.equal(new Set(idsOf(all)).size, 4);
  assert.deepEqual(
    idsOf(all).filter((id) => ['pge1', 'blk1'].includes(id)),
    [],
  );
  for (const url of ['/pricing/', '/faq/']) {
    const document = all.find((each) => each.url === url);
    const saved = await gateway.save(WRITER, [{ document: { ...document, name: 'New' }, openedAt: document.dateModified }]);
    assert.match(saved.error?.message ?? '', /holds the ID pge1, and so does/);
  }
  const taken = { '@type': 'WebPage', '@id': 'pge1', url: '/third/', name: 'Third' };
  assert.equal((await gateway.save(WRITER, [{ document: taken, openedAt: null }])).ok, false);
  assert.deepEqual(
    [...files.store],
    [
      [original, source],
      [copy, source],
    ],
  );

  await githubProvider(files).saveText('Edit', [
    { path: 'src/drafts/pages/pricing.md', text: inEditor(files, original, (text) => text.replace('Buy', 'Buy now')), oid: null },
  ]);
  assert.equal(files.store.get('src/drafts/pages/pricing.md'), pageOf('pge1', 'Pricing', button('Buy now', 'blk1')));
  assert.deepEqual([files.store.get(original), files.store.get(copy)], [source, source]);

  const text = inEditor(files, original);
  await githubProvider(files).saveText('Copy', [{ path: `${PAGES}new.md`, text, oid: null }]);
  assert.doesNotMatch(files.store.get(`${PAGES}new.md`), /id: pge1|blk1/);
});

test('no app can save a document with an ID two page files share', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const app = {
    kind: 'app',
    id: 'app_1',
    permissions: ['WebPage', 'LocalBusiness'].map((type) => ({ contract: 'storage', type, operations: ['read', 'save'] })),
  };
  const { files } = open({ [`${PAGES}pricing.md`]: source, [`${PAGES}faq.md`]: source });
  const github = githubProvider(files);
  const database = openStorage(sqliteConnection(':memory:'));
  await database.setup();
  const onGithub = gatewayStorage(github);
  for (const gateway of [onGithub, gatewayStorage(withFallback(database, github))])
    for (const [id, type] of [
      ['pge1', 'WebPage'],
      ['pge1', 'LocalBusiness'],
      ['blk1', 'LocalBusiness'],
      ['PGE1', 'LocalBusiness'],
      ['BLK1', 'LocalBusiness'],
    ]) {
      if (gateway !== onGithub && id !== id.toLowerCase()) continue;
      const document = { '@type': type, '@id': id, name: 'Mine', ...(type === 'WebPage' ? { url: '/mine/' } : {}) };
      const saved = await gateway.save(app, [{ document, openedAt: null }]);
      assert.equal(saved.error?.code, 'denied', `${type} ${id}`);
    }
});

test('a copied page file without its id line gets new IDs, also with the shorter name, and the original keeps its own', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const [original, copy] = [`${PAGES}pricing.md`, `${PAGES}faq.md`];
  const start = () => open({ [original]: source, [copy]: source.replace('id: pge1\n', '') });
  const { files, gateway } = start();
  const all = await documentsIn(gateway);
  assert.deepEqual([(await gateway.get(WRITER, { id: 'pge1' })).value.url, new Set(idsOf(all)).size], ['/pricing/', 4]);
  const document = all.find(({ url }) => url === '/faq/');
  assert.equal((await gateway.save(WRITER, [{ document: { ...document, name: 'FAQ' }, openedAt: document.dateModified }])).ok, true);
  const editor = start().files;
  await githubProvider(editor).saveText('Edit', [
    { path: 'src/drafts/pages/faq.md', text: inEditor(editor, copy, (text) => text.replace('Pricing', 'FAQ')), oid: null },
  ]);
  for (const { store } of [files, editor]) {
    assert.match(store.get('src/drafts/pages/faq.md'), new RegExp(`^---\nid: ${document['@id']}\n`));
    assert.doesNotMatch(store.get('src/drafts/pages/faq.md'), /pge1|blk1/);
    assert.equal(store.get(original), source);
  }

  const draft = editor.store.get('src/drafts/pages/faq.md');
  const again = [{ path: 'src/drafts/pages/faq.md', text: inEditor(editor, 'src/drafts/pages/faq.md'), oid: await oidOf(draft) }];
  await githubProvider(editor).saveText('Edit', again);
  assert.equal(editor.store.get('src/drafts/pages/faq.md'), draft);
  const pricing = (await gateway.get(WRITER, { id: 'pge1' })).value;
  assert.equal(pricing.text.match(/#(\w+)/)?.[1], 'blk1');
  assert.equal((await gateway.save(WRITER, [{ document: { ...pricing, name: 'Prices' }, openedAt: pricing.dateModified }])).ok, true);
  assert.equal((await gateway.publish(WRITER, document['@id'])).ok, true);
  await githubProvider(editor).saveText('Publish', [
    { path: copy, text: inEditor(editor, 'src/drafts/pages/faq.md'), oid: await oidOf(editor.store.get(copy)) },
    { path: 'src/drafts/pages/faq.md', text: null, oid: await oidOf(draft) },
  ]);
  for (const { store } of [files, editor]) {
    assert.match(store.get(copy), new RegExp(`^---\nid: ${document['@id']}\n`));
    assert.doesNotMatch(store.get(copy), /pge1|blk1/);
  }
});

test('a waiting page with the ID of a live one gets its own when it is published', async () => {
  const live = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const waiting = pageOf('pge1', 'Plans', button('Buy', 'blk1'));
  const start = () => open({ [`${PAGES}pricing.md`]: live, 'src/drafts/pages/plans.md': waiting });
  const { files } = start();
  await githubProvider(files).saveText('Publish', [
    { path: `${PAGES}plans.md`, text: inEditor(files, 'src/drafts/pages/plans.md'), oid: null },
    { path: 'src/drafts/pages/plans.md', text: null, oid: await oidOf(waiting) },
  ]);
  const app = start();
  const read = (await documentsIn(app.gateway)).filter((document) => !['pge1', 'blk1'].includes(document['@id']));
  assert.equal((await app.gateway.publish(WRITER, read[0]['@id'])).ok, true);
  for (const { store } of [files, app.files]) {
    assert.doesNotMatch(store.get(`${PAGES}plans.md`), /pge1|blk1/);
    assert.equal(store.get(`${PAGES}pricing.md`), live);
  }
  const after = (await documentsIn(app.gateway)).filter((document) => !['pge1', 'blk1'].includes(document['@id']));
  assert.deepEqual(idsOf(after), idsOf(read));
});

test('a page without an id line and one with it that waits are both named, and a page without one gets IDs that stay', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const copy = source.replace('id: pge1\n', '');
  const waiting = 'src/drafts/pages/pricing.md';
  const unclear = open({ [waiting]: source, [`${PAGES}faq.md`]: copy });
  const problems = sharedIdProblems(pagesIn(unclear.files.store).map(idsOfPage));
  assert.deepEqual(
    problems.map(({ paths }) => paths),
    [[`${PAGES}faq.md`, waiting]],
  );
  const edited = { [`${PAGES}a.md`]: source, [`${PAGES}b.md`]: source, 'src/drafts/pages/a.md': source, 'src/drafts/pages/b.md': source };
  assert.deepEqual(
    sharedIdProblems(pagesIn(open(edited).files.store).map(idsOfPage)).map(({ paths }) => paths),
    [[`${PAGES}a.md`, `${PAGES}b.md`]],
  );
  const text = inEditor(unclear.files, waiting, (each) => each.replace('Buy', 'Ask'));
  await githubProvider(unclear.files).saveText('Edit', [{ path: waiting, text, oid: await oidOf(source) }]);
  assert.deepEqual(writtenIds(unclear.files.store.get(waiting)), ['pge1', 'blk1']);

  const { files } = open({ [`${PAGES}pricing.md`]: copy, [`${PAGES}faq.md`]: copy });
  const draft = 'src/drafts/pages/faq.md';
  const live = `${PAGES}faq.md`;
  const save = async (path, text, ...others) => {
    const change = async (each) => ({ ...each, oid: files.store.has(each.path) ? await oidOf(files.store.get(each.path)) : null });
    await githubProvider(files).saveText('Edit', await Promise.all([{ path, text }, ...others].map(change)));
    return writtenIds(files.store.get(path));
  };
  const first = await save(draft, inEditor(files, live));
  assert.ok(!first.includes('blk1'));
  assert.deepEqual(
    await save(
      draft,
      inEditor(files, draft, (text) => text.replace('Buy', 'Ask')),
    ),
    first,
  );
  assert.deepEqual(
    await save(
      draft,
      inEditor(files, draft, (text) => text.replace('Ask', 'Buy')),
    ),
    first,
  );
  assert.deepEqual(await save(live, inEditor(files, draft), { path: draft, text: null }), first);
});

test('a page without an id line is saved again after its first save', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1')).replace('id: pge1\n', '');
  const { gateway } = open({ [`${PAGES}pricing.md`]: source });
  for (const name of ['Prices', 'Plans']) {
    const page = (await documentsIn(gateway)).find(({ url }) => url === '/pricing/');
    assert.match(page.text, /#blk1/);
    assert.equal((await gateway.save(WRITER, [{ document: { ...page, name }, openedAt: page.dateModified }])).ok, true);
  }
});

test('of two waiting pages with the same ID, the one published keeps the ID it was read with', async () => {
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const { gateway } = open({ 'src/drafts/pages/pricing.md': source, 'src/drafts/pages/faq.md': source });
  const { '@id': id } = (await documentsIn(gateway)).find(({ url }) => url === '/faq/');
  assert.equal((await gateway.publish(WRITER, id)).ok, true);
  assert.equal((await gateway.get(WRITER, { id })).value?.url, '/faq/');
});

test('the check names the files that hold the same ID, and says what to change in the copy', () => {
  const page = (path, text) => [`${PAGES}${path}.md`, text];
  const problems = (...files) => sharedIdProblems(pagesIn(new Map(files)).map(idsOfPage)).map(({ problem }) => problem);
  const source = pageOf('pge1', 'Pricing', button('Buy', 'blk1'));
  const [same, ...rest] = problems(page('pricing', source), page('faq', source), page('about', pageOf('pge2', 'About')));
  assert.match(same, /^src\/content\/pages\/pricing\.md and src\/content\/pages\/faq\.md .*pge1.*"id" line/);
  assert.deepEqual(rest, []);
  assert.deepEqual(problems(page('pricing', source), page('faq', source.replace('id: pge1\n', ''))), []);
  const [block] = problems(page('pricing', source), page('about', pageOf('pge2', 'About', button('Buy', 'blk1'))));
  assert.match(block, /pricing\.md and .*about\.md .*blk1/);
  const [twice] = problems(page('pricing', pageOf('pge1', 'Pricing', button('Buy', 'blk1'), button('Buy', 'blk1'))));
  assert.match(twice, /^src\/content\/pages\/pricing\.md .*blk1/);
  const waiting = ['src/drafts/pages/plans.md', source];
  assert.deepEqual(problems(page('pricing', source), waiting, ['src/drafts/pages/pricing.md', source]), []);
  const [unpublished] = problems(waiting, ['src/drafts/pages/faq.md', source]);
  assert.match(unpublished, /^src\/drafts\/pages\/plans\.md and src\/drafts\/pages\/faq\.md .*pge1/);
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
  const source = pageOf('pge1', 'Plans', `:::block{#blk1}\n${JSON.stringify(block, null, 2)}\n:::`, 'Hi');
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
  assert.throws(() => defineSite({ ...own, storage: { content: 'd1' }, deploy: { provider: 'cloudflare', pages: 'html' } }), /is built/);
  assert.doesNotThrow(() => defineSite({ ...own, storage: { content: 'd1' }, deploy: { provider: 'cloudflare' } }));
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
