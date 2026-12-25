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
    text: 'A short text.\n\n## Explore\n\n<div data-block="list" data-props="{&quot;items&quot;:[{&quot;title&quot;:&quot;About&quot;,&quot;href&quot;:&quot;/about/&quot;}]}"></div>',
  },
};

const menuOf = async (gateway, name = 'Main menu') =>
  (await gateway.list(WRITER, { type: 'SiteNavigationElement' })).value.find((menu) => menu.name === name);

test('the menu points to pages by @id, and the footer is text with a list block of its links', async () => {
  const { gateway, folder } = await site(files);
  const { notes } = await importGlobals(gateway, folder);
  const menu = await menuOf(gateway);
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
  assert.deepEqual(notes, []);
});

test('importing the same files again keeps every id and adds no row', async () => {
  const { gateway, folder } = await site(files);
  await importGlobals(gateway, folder);
  const first = await gateway.list(WRITER, {});
  const menu = await menuOf(gateway);
  await importGlobals(gateway, folder);
  assert.equal((await gateway.list(WRITER, {})).value.length, first.value.length);
  const again = await menuOf(gateway);
  assert.equal(again['@id'], menu['@id']);
  assert.deepEqual(
    again.hasPart.map((item) => item['@id']),
    menu.hasPart.map((item) => item['@id']),
  );
});

test('a link to a page that is not in the database is stored as its address', async () => {
  const { gateway, folder } = await site({ 'menu.json': { items: [{ label: 'Contact', href: '/contact/' }] } });
  const { notes } = await importGlobals(gateway, folder);
  assert.equal((await menuOf(gateway)).hasPart[0].url, '/contact/');
  assert.equal(notes.length, 1);
});

test('a mobile menu item outside the site saves nothing', async () => {
  const { gateway, folder } = await site({ 'mobile-menu.json': { items: [{ label: 'Call', href: 'tel:123' }] } });
  await assert.rejects(importGlobals(gateway, folder), /must be a page of the site/);
  assert.equal(await menuOf(gateway, 'Mobile menu'), undefined);
});

test('the business, the site and the header keep what they had, and the site row keeps its other fields', async () => {
  const { gateway, folder } = await site({
    'contact.json': {
      name: 'Harbor Café',
      role: 'Coffee by the harbor',
      phone: '12 34 56 78',
      email: 'hi@harbor.example',
      street: 'Street 1',
      city: '1234 Harbor Town',
    },
    'social.json': { profiles: [{ id: 'x', url: 'https://x.com/harbor' }], shareX: true },
    'theme.json': { theme: 'saturn' },
    'colors.json': {
      light: { 'on-primary': '#ffffff' },
      dark: {},
      dynamic: { source: '#006397', variant: 'vibrant', contrast: 'standard', sourceLocked: true },
    },
    'mobile-menu.json': { items: [{ label: 'Blog', href: '/blog/' }] },
    'header.json': {
      text: [
        '<div data-block="buttons" data-props="{&quot;items&quot;:[{&quot;href&quot;:&quot;tel:12345678&quot;,&quot;label&quot;:&quot;Call&quot;}]}"></div>',
        '<div data-block="search" data-props="{&quot;@type&quot;:&quot;SearchAction&quot;,&quot;componentType&quot;:&quot;SearchBar&quot;}"></div>',
      ].join('\n\n'),
      menuSide: 'end',
      readingProgress: true,
      breakpoints: { extraLarge: { scrollBehavior: 'Static' } },
    },
    'menu.json': { items: [{ label: 'Blog', href: '/blog/' }] },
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
  assert.equal(saved.alternativeHeadline, 'Coffee by the harbor');
  const scheme = (await gateway.get(VISITOR, { id: saved.activeColorScheme['@id'] })).value;
  assert.equal(scheme.colorSource, '#006397');
  assert.equal(scheme.variant, 'vibrant');
  assert.equal(scheme.sourceLocked, true);
  assert.deepEqual(scheme.colors.light, { onPrimary: '#ffffff' });
  assert.deepEqual(notes, ['social: the share settings are not stored']);
  assert.equal(saved.tokenValues, undefined);
  assert.equal(saved.name, 'Harbor Café');
  const read = async (reference) => (await gateway.get(VISITOR, { id: reference.match(/\w+(?=\}|$)/)[0] })).value;
  const header = await read(saved.header['@id']);
  assert.equal(header.readingProgress, true);
  const bar = await read(header.text);
  assert.equal((await read(bar.leading)).componentType, 'SiteTitle');
  assert.equal(bar.center, undefined);
  assert.equal(bar.scrollBehavior, undefined);
  assert.equal((await read(bar.breakpoints.large.center)).componentType, 'MenuTabs');
  assert.deepEqual(bar.breakpoints.extraLarge, { scrollBehavior: 'Static' });
  const trailing = await Promise.all(bar.trailing.split('\n\n').map(read));
  assert.deepEqual(
    trailing.map((block) => block['@type']),
    ['SearchAction', 'ItemList'],
  );
  assert.equal(header.openFrom, 'Trailing');
  const menu = await menuOf(gateway);
  assert.match(menu['@id'], /^[a-z]\w{4}$/);
  assert.deepEqual(header.source, { '@id': menu['@id'] });
  assert.deepEqual((await read(bar.breakpoints.large.center)).source, { '@id': menu['@id'] });
});
