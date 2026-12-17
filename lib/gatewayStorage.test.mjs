import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { openGateway } from './gateway.mjs';
import { sqliteConnection } from './storage/connection.mjs';
import { openStorage } from './storage/storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', text: '## Plans' };

async function setup() {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const lines = [];
  const gateway = openGateway({ apps: {}, secretOf: async () => null, storage, log: (line) => lines.push(line) });
  return {
    gateway,
    lines,
    site: (work, reader = writer) => gateway.runAsSite({}, work, reader),
    app: (work) => gateway.runAs('blog', {}, work),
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
