import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { manifestProblems } from './appManifest.mjs';
import { openGateway, WRITE_NEVER } from './gateway.mjs';
import { sqliteConnection } from './storage/connection.mjs';
import { openStorage } from './storage/storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', text: '## Plans' };

async function setup(apps = {}) {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const lines = [];
  const gateway = openGateway({ apps, secretOf: async () => null, storage, log: (line) => lines.push(line) });
  return {
    gateway,
    lines,
    site: (work, reader = writer) => gateway.runAsSite({}, work, reader),
    app: (work) => gateway.runAs('blog', {}, work),
    as: (id, work) => gateway.runAs(id, {}, work),
  };
}

describe('gateway.storage', () => {
  it('saves and publishes for a signed-in account, and gives visitors and apps only what is published', async () => {
    const { gateway, site, app } = await setup();
    const saved = await site(() => gateway.storage.save([{ document: page, openedAt: null }]));
    assert.deepEqual([saved.ok, saved.documents.length], [true, 1]);
    assert.equal((await app(() => gateway.storage.get({ url: '/pricing/' }))).document, null);
    assert.equal((await site(() => gateway.storage.get({ url: '/pricing/' }), { kind: 'visitor' })).document, null);
    assert.equal((await site(() => gateway.storage.get({ url: '/pricing/' }))).document.name, 'Pricing');
    await site(() => gateway.storage.publish('p3k9w'));
    assert.equal((await app(() => gateway.storage.get({ url: '/pricing/' }))).document.name, 'Pricing');
    assert.deepEqual(
      (await app(() => gateway.storage.list({ type: 'WebPage' }))).documents.map((d) => d['@id']),
      ['p3k9w'],
    );
  });

  it('refuses a write by an app, by a visitor and by a call outside the site, and a bad input, with nothing saved', async () => {
    const { gateway, site, app } = await setup();
    const change = [{ document: page, openedAt: null }];
    assert.equal((await app(() => gateway.storage.save(change))).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.save(change), { kind: 'visitor' })).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.save(change), null)).error.code, 'denied');
    assert.equal((await gateway.storage.save(change)).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.save([{ document: { name: 'no id' }, openedAt: null }]))).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.get({ id: 'a', url: '/b/' }))).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.list({ type: 'WebPage' }))).documents.length, 0);
  });

  it('answers a stale save with a conflict that names the documents, and never a provider error', async () => {
    const { gateway, site } = await setup();
    const first = await site(() => gateway.storage.save([{ document: page, openedAt: null }]));
    const opened = first.documents[0].dateModified;
    await site(() => gateway.storage.save([{ document: { ...page, name: 'First' }, openedAt: opened }]));
    const stale = await site(() => gateway.storage.save([{ document: { ...page, name: 'Second' }, openedAt: opened }]));
    assert.deepEqual([stale.ok, stale.error.code, stale.documents], [false, 'conflict', ['p3k9w']]);
    const broken = openGateway({
      apps: {},
      secretOf: async () => null,
      storage: {
        get: async () => {
          throw new Error('SQLITE_CORRUPT at /var/db/secret.sqlite');
        },
      },
      log: () => {},
    });
    const failed = await broken.runAsSite({}, () => broken.storage.get({ id: 'site' }));
    assert.deepEqual([failed.error.code, failed.error.message], ['failed', 'The storage could not do that.']);
  });

  it('logs the caller, the operation and the result, never the document', async () => {
    const { gateway, lines, site } = await setup();
    await site(() => gateway.storage.save([{ document: page, openedAt: null }]));
    const line = JSON.parse(lines.at(-1));
    assert.deepEqual([line.app, line.contract, line.operation, line.result], ['site', 'storage', 'save', 'ok']);
    assert.ok(!lines.join('').includes('Pricing'));
  });

  it('limits an app to 600 calls a minute', async () => {
    const { gateway, app } = await setup();
    let last;
    for (let i = 0; i < 601; i++) last = await app(() => gateway.storage.get({ id: 'site' }));
    assert.equal(last.error.code, 'rate-limited');
  });
});

describe('what an app may write', () => {
  const post = { '@type': 'BlogPosting', '@id': 'a1b2c', url: '/blog/hello/', name: 'Hello', text: '::block{#blk1}' };
  const blockOf = (type) => ({ '@type': type, '@id': 'blk1', componentType: 'StandardList', itemListElement: [] });
  const apps = {
    blog: { hosts: [], secrets: [], writes: [{ type: 'BlogPosting' }, { type: 'ItemList' }] },
    redirects: { hosts: [], secrets: [], writes: [{ type: 'WebPage', fields: ['previousUrls'] }] },
    sneaky: { hosts: [], secrets: [], writes: [{ type: 'SoftwareApplication' }, { type: 'Person' }] },
  };

  it('lets an app save, read and publish the types it lists, drafts included, and nothing of another type', async () => {
    const { gateway, as, site } = await setup(apps);
    const saved = await as('blog', () =>
      gateway.storage.save([
        { document: post, openedAt: null },
        { document: blockOf('ItemList'), openedAt: null },
      ]),
    );
    assert.deepEqual([saved.ok, saved.documents.length], [true, 2]);
    assert.equal((await as('blog', () => gateway.storage.get({ id: 'a1b2c' }))).document.name, 'Hello');
    assert.equal((await as('redirects', () => gateway.storage.get({ id: 'a1b2c' }))).document, null);
    assert.equal((await as('blog', () => gateway.storage.list({ type: 'BlogPosting' }))).documents.length, 1);
    assert.equal((await as('blog', () => gateway.storage.publish('a1b2c'))).ok, true);
    assert.equal((await as('redirects', () => gateway.storage.get({ id: 'a1b2c' }))).document.name, 'Hello');
    assert.equal(
      (await as('redirects', () => gateway.storage.save([{ document: { ...post, name: 'X' }, openedAt: null }]))).error.code,
      'denied',
    );
    assert.equal((await as('blog', () => gateway.storage.save([{ document: { ...page }, openedAt: null }]))).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.history('a1b2c'))).revisions[0].savedBy, 'app:blog');
  });

  it('keeps an app that only edits fields to those fields of a page that exists', async () => {
    const { gateway, as, site } = await setup(apps);
    const first = await site(() => gateway.storage.save([{ document: page, openedAt: null }]));
    const opened = first.documents[0].dateModified;
    const make = (change) => as('redirects', () => gateway.storage.save([{ document: { ...page, ...change }, openedAt: opened }]));
    assert.equal((await make({ name: 'Hacked' })).error.code, 'denied');
    assert.equal((await make({ text: 'new' })).error.code, 'denied');
    assert.equal(
      (await as('redirects', () => gateway.storage.save([{ document: { ...page, '@id': 'new1', previousUrls: ['/a/'] }, openedAt: null }])))
        .error.code,
      'denied',
    );
    assert.equal((await as('redirects', () => gateway.storage.publish('p3k9w'))).error.code, 'denied');
    assert.equal((await as('redirects', () => gateway.storage.delete('p3k9w'))).error.code, 'denied');
    const ok = await make({ previousUrls: ['/old/'] });
    assert.deepEqual([ok.ok, ok.documents[0].previousUrls], [true, ['/old/']]);
    assert.equal((await site(() => gateway.storage.get({ id: 'p3k9w' }))).document.name, 'Pricing');
  });

  it("refuses to publish or delete another type's blocks through a document of its own", async () => {
    const { gateway, as, site } = await setup(apps);
    await site(() => gateway.storage.save([{ document: blockOf('SpecialAnnouncement'), openedAt: null }]));
    await as('blog', () => gateway.storage.save([{ document: post, openedAt: null }]));
    assert.equal((await as('blog', () => gateway.storage.publish('a1b2c'))).error.code, 'denied');
    assert.equal((await as('blog', () => gateway.storage.archive('a1b2c'))).error.code, 'denied');
    assert.equal((await site(() => gateway.storage.get({ id: 'blk1' }), { kind: 'visitor' })).document, null);
  });

  it('never lets an app write an install record, what a visitor made, or an account, and the manifest refuses the same', async () => {
    const { gateway, as } = await setup(apps);
    const record = { '@type': 'SoftwareApplication', '@id': 'app1', name: 'x' };
    assert.equal((await as('sneaky', () => gateway.storage.save([{ document: record, openedAt: null }]))).error.code, 'denied');
    assert.equal((await as('sneaky', () => gateway.storage.usage())).error.code, 'denied');
    const base = { api: 8, role: 'plugin', label: 'A', publisher: 'P', license: 'MIT', icon: 'home', hint: 'h', version: '1.0.0' };
    for (const type of WRITE_NEVER)
      assert.match(manifestProblems({ ...base, writes: [{ type }] }, ['app.json']).join(' '), /can never write/);
    assert.deepEqual(
      manifestProblems({ ...base, writes: [{ type: 'WebPage', fields: ['previousUrls'] }, { type: 'Product' }] }, ['app.json']),
      [],
    );
    for (const bad of [
      [],
      [{ type: 'webpage' }],
      [{ type: 'WebPage', fields: [] }],
      [{ type: 'WebPage', fields: ['@id'] }],
      [{ type: 'WebPage', fields: ['dateModified'] }],
      [{ type: 'WebPage' }, { type: 'WebPage' }],
    ])
      assert.notDeepEqual(manifestProblems({ ...base, writes: bad }, ['app.json']), [], JSON.stringify(bad));
  });
});
