import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { appShapes, blockHtml, parseBlock, splitBlocks } from '../blocks.mjs';
import { fromItemList, toItemList } from '../itemList.mjs';
import { heldBodyOf, isHeldRow, markdownFromDocuments } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';

const CONTENT = new URL('../../demo/src/content/', import.meta.url).pathname;

const imported = (source, kind, slug, media = new Map()) => documentsFromMarkdown(source, { kind, slug, newId: idMaker(new Set()), media });

const exported = (made, kind, slug, media) => {
  const [page, ...rest] = made.documents;
  const rows = new Map([...rest, ...media.values()].map((row) => [row['@id'], row]));
  return markdownFromDocuments(page, rows, { slug });
};

test('a page with front matter and a block comes back as the same documents', () => {
  const source = `---\ntitle: "About"\npath: "/about-us/"\nseoTitle: "About | Site"\nnoindex: true\nkeyword: "story"\nimage: "/images/a.webp"\nimageAlt: "A"\nimageCrop: [0.1, 0.05, 0.8, 0.75]\n---\n\nHello\n\n${blockHtml('cards', { items: [{ title: 'Fast', image: '/images/a.webp', alt: 'B' }] })}\n\nBye\n`;
  const media = new Map();
  const first = imported(source, 'page', 'about', media);
  assert.deepEqual(first.problems, []);
  assert.deepEqual(first.documents[0].image.crop, [0.1, 0.05, 0.8, 0.75]);
  const again = exported(first, 'page', 'about', media);
  const media2 = new Map();
  const second = imported(again, 'page', 'about', media2);
  assert.deepEqual(second.documents, first.documents);
  assert.deepEqual([...media2.values()], [...media.values()]);
  assert.equal(exported(second, 'page', 'about', media2), again);
});

test('a Site title block comes back with its switches', () => {
  const source = `---\ntitle: "About"\n---\n\n${blockHtml('sitetitle', { showSubtitle: false })}\n`;
  const media = new Map();
  const first = imported(source, 'page', 'about', media);
  assert.deepEqual(first.problems, []);
  const { '@id': _id, creativeWorkStatus: _status, ...block } = first.documents[1];
  assert.deepEqual(block, { '@type': 'WebPageElement', componentType: 'SiteTitle', showSubtitle: false });
  assert.match(exported(first, 'page', 'about', media), /data-block="sitetitle" data-props="[^"]*showSubtitle&quot;:false/);
});

test('a Tabs block comes back with its menu, variant, drop-downs and own tabs', () => {
  const items = [{ label: 'Overview', href: '/overview/' }];
  for (const [props, componentType] of [
    [{ entryMode: 'dynamic', menu: 'k7d2', dropDownsFrom: 'expanded', showIcons: false }, 'PrimaryTabs'],
    [{ design: 'secondary', entryMode: 'dynamic', menu: 'k7d2', dropDownsFrom: 'expanded', items }, 'SecondaryTabs'],
  ]) {
    const source = `---\ntitle: "About"\n---\n\n${blockHtml('tabs', props)}\n`;
    const media = new Map();
    const first = imported(source, 'page', 'about', media);
    assert.deepEqual(first.problems, []);
    const { '@id': _id, creativeWorkStatus: _status, itemListElement, ...block } = first.documents[1];
    assert.deepEqual(block, {
      '@type': 'ItemList',
      componentType,
      entryMode: 'dynamic',
      source: { '@id': 'k7d2' },
      dropDowns: false,
      breakpoints: { expanded: { dropDowns: true } },
      ...(props.showIcons === false ? { showIcons: false } : {}),
    });
    assert.deepEqual(
      itemListElement?.map(({ name }) => name),
      props.items?.map(({ label }) => label),
    );
    const { type, props: back } = splitBlocks(exported(first, 'page', 'about', media), ['tabs']).find((part) => part.type);
    assert.equal(type, 'tabs');
    assert.deepEqual({ ...back, items: back.items?.map(({ label, href }) => ({ label, href })) }, { items: undefined, ...props });
  }
});

test('a Tabs block stores no menu before one is chosen, and keeps a content type as its source', () => {
  const tabs = (props) => toItemList('tabs', { items: [{ label: 'Overview', href: '/overview/' }], ...props });
  assert.deepEqual(tabs({ entryMode: 'static', menu: '', dropDownsFrom: 'expanded' }), tabs({ entryMode: 'static' }));
  const stored = tabs({ entryMode: 'dynamic', from: '/blog/', howMany: 3 });
  assert.equal(stored.source, '/blog/');
  assert.deepEqual(toItemList('tabs', fromItemList('tabs', stored)), stored);
});

test('a Tabs block keeps drop-downs that a larger size turns off again, until its drop-downs are turned off', () => {
  const stored = {
    '@type': 'ItemList',
    componentType: 'PrimaryTabs',
    entryMode: 'dynamic',
    source: { '@id': 'k7d2' },
    dropDowns: false,
    breakpoints: { medium: { dropDowns: true }, large: { dropDowns: false } },
  };
  const props = fromItemList('tabs', stored);
  assert.deepEqual(toItemList('tabs', props), stored);
  const { breakpoints: _breakpoints, ...off } = stored;
  assert.deepEqual(toItemList('tabs', { ...props, dropDownsFrom: '' }), off);
});

test('a Sidebar block comes back with its menu, side and way with sub-pages', () => {
  const props = { menu: 'k7d2', side: 'Trailing', foldOutFrom: 'compact' };
  const source = `---\ntitle: "About"\n---\n\n${blockHtml('navigationsidebar', props)}\n`;
  const media = new Map();
  const first = imported(source, 'page', 'about', media);
  assert.deepEqual(first.problems, []);
  const { '@id': _id, creativeWorkStatus: _status, ...block } = first.documents[1];
  assert.deepEqual(block, {
    '@type': 'ItemList',
    componentType: 'NavigationSidebar',
    entryMode: 'dynamic',
    source: { '@id': 'k7d2' },
    side: 'Trailing',
    nesting: 'FoldOut',
  });
  assert.ok(exported(first, 'page', 'about', media).includes(source.split('\n\n')[1].trim()));
});

test('a Sidebar block keeps the changes of its breakpoints', () => {
  const stored = {
    '@type': 'ItemList',
    componentType: 'NavigationSidebar',
    entryMode: 'dynamic',
    source: { '@id': 'k7d2' },
    breakpoints: { medium: { nesting: 'FoldOut' }, large: { nesting: 'DrillDown', tabs: 'Rail' } },
  };
  const props = fromItemList('navigationsidebar', stored);
  assert.equal(props.foldOutFrom, 'medium');
  assert.deepEqual(toItemList('navigationsidebar', props), stored);
  assert.deepEqual(toItemList('navigationsidebar', { ...props, foldOutFrom: '' }).breakpoints, { large: { tabs: 'Rail' } });
});

test('a menu chosen on a sidebar with its own entries is stored, and the entries are kept', () => {
  const props = { menu: 'k7d2', items: [{ title: 'About', href: '/about/' }] };
  const stored = toItemList('navigationsidebar', props);
  assert.deepEqual(stored.source, { '@id': 'k7d2' });
  const { menu, items } = fromItemList('navigationsidebar', stored);
  assert.equal(menu, 'k7d2');
  assert.deepEqual(items, props.items);
});

test('every demo page and post that has a data model form goes to documents and back to the same documents', async () => {
  const stay = [];
  let moved = 0;
  for (const [kind, folder] of [
    ['page', 'pages'],
    ['post', 'blog'],
  ]) {
    for (const name of (await readdir(join(CONTENT, folder))).filter((n) => n.endsWith('.md'))) {
      const slug = name.slice(0, -'.md'.length);
      const media = new Map();
      const first = imported(await readFile(join(CONTENT, folder, name), 'utf8'), kind, slug, media);
      if (first.problems.length) {
        stay.push(`${folder}/${name}`);
        continue;
      }
      const again = exported(first, kind, slug, media);
      const media2 = new Map();
      const second = imported(again, kind, slug, media2);
      assert.deepEqual(second.problems, [], name);
      assert.deepEqual(second.documents, first.documents, name);
      assert.deepEqual([...media2.values()], [...media.values()], name);
      moved++;
    }
  }
  assert.ok(moved > 0);
});

test('a block of an app from the store, whose folder is its ID, is read from the page and saved under its name', () => {
  const type = 'app_7c1e4a9b2d5f8036/agenda';
  const html = blockHtml(type, { name: 'Agenda' });
  assert.equal(parseBlock(html)?.type, type);
  const { problems, documents } = imported(`---\ntitle: "About"\n---\n\n${html}\n`, 'page', 'about', new Map());
  assert.deepEqual(problems, []);
  assert.equal(documents[1].blockType, type);
});

test("an app block is saved under its name, comes back as itself, and keeps what its settings don't name", () => {
  appShapes.set('events/agenda', { componentType: 'StandardList', itemType: 'Event' });
  const typed = blockHtml('events/agenda', {
    itemListElement: [{ item: { name: 'Open house' } }, { item: { '@type': 'MusicEvent', name: 'Spring market', offers: { price: 5 } } }],
  });
  const { type, props } = parseBlock(typed);
  const without = parseBlock(blockHtml(type, { ...props, itemListElement: props.itemListElement.slice(1) })).props;
  appShapes.clear();
  assert.deepEqual(
    without.itemListElement.map(({ position }) => position),
    [1],
  );
  const media = new Map();
  const first = imported(`---\ntitle: "About"\n---\n\n${typed}\n`, 'page', 'about', media);
  assert.deepEqual(first.problems, []);
  const block = first.documents[1];
  assert.deepEqual([block['@type'], block.blockType, block.componentType], ['ItemList', 'events/agenda', 'StandardList']);
  assert.deepEqual(
    block.itemListElement.map((entry) => [entry['@type'], entry.position, entry.item['@type']]),
    [
      ['ListItem', 1, 'Event'],
      ['ListItem', 2, 'MusicEvent'],
    ],
  );
  assert.equal(block.itemListElement[1].item.offers.price, 5);
  const again = exported(first, 'page', 'about', media);
  assert.match(again, /data-block="events\/agenda"/);
  assert.deepEqual(imported(again, 'page', 'about', new Map()).documents, first.documents);
});

test('the page editor holds the place of each block the page has, also one no renderer knows, and a line for no block is text', () => {
  const rows = new Map([
    ['cards', { componentType: 'FilledCard', itemListElement: [] }],
    ['event', { '@type': 'Event', name: 'Party' }],
    ['empty', {}],
    ['embed', { '@type': 'WebPageElement', blockType: 'my-app/embed', url: 'https://example.com/film' }],
    ['concert', { '@type': 'Event', name: 'Concert', url: 'https://example.com/concert' }],
    ['page', { '@type': 'WebPage', url: '/about/' }],
    ['image', { '@type': 'ImageObject', contentUrl: '/a.png' }],
  ]);
  const typeIn = (id) => heldBodyOf(`::block{#${id}}`, rows).match(/^<div data-block="([^"]+)"/)?.[1];
  const ids = [...rows.keys(), 'none'];
  assert.deepEqual(ids.map(typeIn), ['cards', 'unknown', 'unknown', 'my-app/embed', 'unknown', undefined, undefined, undefined]);
  assert.deepEqual(
    ids.filter((id) => isHeldRow(rows.get(id))),
    ['cards', 'event', 'empty', 'embed', 'concert'],
  );
});
