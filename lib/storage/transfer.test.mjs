import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { openStorage } from './storage.mjs';
import { exportDocuments, importDocuments } from './transfer.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', creativeWorkStatus: 'Published' };
const draft = { '@type': 'WebPage', '@id': 'p4d2x', url: '/soon/', name: 'Soon', creativeWorkStatus: 'Draft' };
const consent = { '@type': 'AgreeAction', '@id': 'a9c3', creativeWorkStatus: 'Published' };

const open = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  return gatewayStorage(storage);
};

test('an export moves to a new site with drafts still hidden, and leaves private documents out', async () => {
  const from = await open();
  await from.save(
    writer,
    [page, draft, consent].map((document) => ({ document, openedAt: null })),
  );
  await from.publish(writer, 'p3k9w');
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));

  assert.equal(await exportDocuments(from, folder), 11);
  assert.deepEqual((await readdir(folder)).includes('a9c3.json'), false);
  assert.equal(JSON.parse(await readFile(join(folder, 'p3k9w.json'), 'utf8')).name, 'Pricing');

  const to = await open();
  await importDocuments(to, folder);
  assert.equal((await to.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
  assert.equal((await to.get(visitor, { url: '/soon/' })).value, null);
  assert.equal((await to.get(writer, { url: '/soon/' })).value.name, 'Soon');
});

test('importing again over saved documents changes them without a conflict', async () => {
  const site = await open();
  await site.save(writer, [{ document: page, openedAt: null }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(site, folder);
  await importDocuments(site, folder);
  assert.equal((await site.get(writer, { id: 'p3k9w' })).ok, true);
});

test('--private adds private documents to the export', async () => {
  const site = await open();
  await site.save(writer, [{ document: consent, openedAt: null }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(site, folder, { includePrivate: true });
  assert.equal((await readdir(folder)).includes('a9c3.json'), true);
});
