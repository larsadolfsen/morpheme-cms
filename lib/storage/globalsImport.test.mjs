import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { importGlobals } from './globalsImport.mjs';
import { openStorage } from './storage.mjs';
import { WRITER } from './transfer.mjs';

const VISITOR = { kind: 'visitor' };
const about = { '@type': 'WebPage', '@id': 'p1', url: '/about/', name: 'About', creativeWorkStatus: 'Published' };
const blog = { '@type': 'WebPage', '@id': 'p2', url: '/blog/', name: 'Blog', creativeWorkStatus: 'Published' };

const site = async (files) => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    WRITER,
    [about, blog].map((document) => ({ document, openedAt: null })),
  );
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-globals-'));
  for (const [name, data] of Object.entries(files)) await writeFile(join(folder, name), JSON.stringify(data));
  return { gateway, folder };
};

const files = {
  'menu.json': {
    enabled: true,
    items: [
      { label: 'Product', href: '/about/', children: [{ label: 'Writing', href: '/blog/' }] },
      { label: 'Docs', href: 'https://example.com/docs/' },
    ],
  },
  'footer.json': {
    text: 'A short text.',
    contactHeading: 'Contact',
    linksHeading: 'Explore',
    links: [{ label: 'About', href: '/about/' }],
  },
};

test('the menu points to pages by @id, and the footer is text with a list block of its links', async () => {
  const { gateway, folder } = await site(files);
  const { notes } = await importGlobals(gateway, folder);
  const menu = (await gateway.get(VISITOR, { id: 'menu' })).value;
  const [product, docs] = menu.hasPart;
  assert.deepEqual(product.about, { '@id': 'p1' });
  assert.equal(product.name, 'Product');
  assert.deepEqual(product.hasPart[0].about, { '@id': 'p2' });
  assert.equal(product.hasPart[0].name, 'Writing');
  assert.equal(docs.url, 'https://example.com/docs/');
  const footer = (await gateway.get(VISITOR, { id: 'footer' })).value;
  const [, heading, line] = footer.text.split('\n\n');
  assert.equal(heading, '## Explore');
  const block = (await gateway.get(VISITOR, { id: line.match(/#(\w+)\}/)[1] })).value;
  assert.deepEqual(
    block.itemListElement.map(({ item }) => [item.name, item.url]),
    [['About', '/about/']],
  );
  assert.equal(notes.length, 2);
});

test('importing the same files again keeps every id and adds no row', async () => {
  const { gateway, folder } = await site(files);
  await importGlobals(gateway, folder);
  const first = await gateway.list(WRITER, {});
  const menu = (await gateway.get(WRITER, { id: 'menu' })).value.hasPart.map((item) => item['@id']);
  await importGlobals(gateway, folder);
  assert.equal((await gateway.list(WRITER, {})).value.length, first.value.length);
  assert.deepEqual(
    (await gateway.get(WRITER, { id: 'menu' })).value.hasPart.map((item) => item['@id']),
    menu,
  );
});

test('a link to an address with no page saves nothing', async () => {
  const { gateway, folder } = await site({ 'menu.json': { items: [{ label: 'Gone', href: '/gone/' }] } });
  await assert.rejects(importGlobals(gateway, folder), /no page at that address/);
  assert.equal((await gateway.get(WRITER, { id: 'menu' })).value.hasPart, undefined);
});

test('the business, the site and the header keep what they had, and the site row keeps its other fields', async () => {
  const { gateway, folder } = await site({
    'contact.json': { name: 'Harbor Café', phone: '12 34 56 78', email: 'hi@harbor.example', street: 'Street 1', city: '1234 Harbor Town' },
    'social.json': { profiles: [{ id: 'x', url: 'https://x.com/harbor' }], shareX: true },
    'theme.json': { theme: 'saturn' },
    'colors.json': { light: {}, dark: {}, dynamic: { source: '#006397', variant: 'vibrant', contrast: 'standard' } },
    'mobile-menu.json': { enabled: true, items: [{ label: 'Blog', href: '/blog/' }] },
    'header.json': { button: { enabled: false, to: 'booking' }, readingProgress: true },
  });
  const before = (await gateway.get(WRITER, { id: 'site' })).value;
  const { notes } = await importGlobals(gateway, folder);
  const business = (await gateway.get(VISITOR, { id: 'organization' })).value;
  assert.deepEqual(business.address, {
    '@type': 'PostalAddress',
    streetAddress: 'Street 1',
    postalCode: '1234',
    addressLocality: 'Harbor Town',
  });
  assert.deepEqual(business.sameAs, ['https://x.com/harbor']);
  const saved = (await gateway.get(VISITOR, { id: 'site' })).value;
  assert.equal(saved.schemaVersion, before.schemaVersion);
  assert.equal(saved.theme, 'saturn');
  assert.equal(saved.colorSource, '#006397');
  assert.ok(notes.includes('colors: variant is not stored'));
  assert.equal(saved.tokenValues, undefined);
  assert.equal(saved.mobileNavigation, 'tabs');
  assert.equal(saved.name, 'Harbor Café');
  assert.equal((await gateway.get(VISITOR, { id: 'header' })).value.readingProgress, true);
});
