import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { blobId } from '../git.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { githubProvider } from './githubProvider.mjs';
import { defineSite } from '../../site/defineSite.mjs';
import { storageProblems, withFallback } from './providers.mjs';

const WRITER = { kind: 'account', id: 'editor' };
const VISITOR = { kind: 'visitor' };
const ABOUT = 'src/content/pages/about.md';
const ABOUT_SOURCE = '---\ntitle: "About"\ntemplate: wide\nkeywords: "a, b"\n---\n\nHello\n';

const repository = (initial) => {
  const store = new Map(Object.entries(initial));
  const removed = new Map();
  const commits = [];
  return {
    store,
    commits,
    list: async () => [...store.keys()],
    read: async (paths) => new Map(paths.map((path) => [path, store.get(path)])),
    async commit(message, changes) {
      commits.push({ message, paths: changes.map((change) => change.path) });
      const id = `commit-${commits.length}`;
      for (const { path, text } of changes) {
        if (text === null) {
          removed.set(path, store.get(path));
          store.delete(path);
        } else store.set(path, text);
      }
      return id;
    },
    history: async () => [{ id: 'c1', savedAt: '2026-12-01T10:00:00Z', savedBy: 'Sam' }],
    versionText: async () => ABOUT_SOURCE,
    removed: async () => [...removed.keys()],
    removedText: async (path) => removed.get(path) ?? null,
  };
};

const open = (initial = { [ABOUT]: ABOUT_SOURCE }) => {
  const files = repository(initial);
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
    (await gateway.list(VISITOR, {})).value.map((document) => document.name),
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
  assert.match(files.store.get('src/content/pages/news.md'), /^---\ntitle: News\nstatus: "draft"\n---/);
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
  const filtered = await gateway.list(WRITER, { query: 'x' });
  assert.match(filtered.error.message, /does not do a searched list/);
  assert.match((await gateway.usage(WRITER)).error.message, /does not do a space report/);
  const set = await gateway.save(WRITER, [{ document: page, openedAt: page.dateModified }], { changeSet: 'set1' });
  assert.match(set.error.message, /does not do change sets/);
});

test('a demo page saved unchanged leaves the repository alone', async () => {
  const source = await readFile(new URL('../../demo/src/content/pages/contact.md', import.meta.url), 'utf8');
  const { files, gateway } = open({ 'src/content/pages/contact.md': source });
  const page = await aboutOf(gateway);
  assert.equal((await gateway.save(WRITER, [{ document: page, openedAt: page.dateModified }])).ok, true);
  assert.equal(files.commits.length, 0);
  assert.equal(files.store.get('src/content/pages/contact.md'), source);
});

test('saveText writes the Markdown the editor sent as it is, refuses a file that changed, and deletes', async () => {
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
  assert.equal(files.store.get(ABOUT), odd);
  assert.deepEqual(Object.keys(done.saved), [ABOUT, 'src/content/pages/new.md']);
  assert.equal(done.commit, 'commit-1');
  assert.equal(files.commits.length, 1);
  await provider.saveText('Remove', [{ path: ABOUT, text: null, oid: done.saved[ABOUT] }]);
  assert.equal(files.store.has(ABOUT), false);
  await assert.rejects(() => provider.saveText('Code', [{ path: 'src/site/config.ts', text: 'x', oid: null }]), /page and post files only/);
});

test('a site has one database provider, and the GitHub provider is the only fallback', () => {
  assert.deepEqual(storageProblems({ content: 'd1', fallback: 'github' }), []);
  assert.deepEqual(storageProblems({ content: 'd1' }), []);
  assert.match(storageProblems({ content: 'd1', fallback: 'turso' })[0], /only "github" may be a fallback/);
  assert.match(storageProblems({ content: 'github', fallback: 'github' })[0], /both "github"/);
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
