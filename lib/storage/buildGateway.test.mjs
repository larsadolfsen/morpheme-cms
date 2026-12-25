import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { headerLayout } from '../../site/header.mjs';
import { readDynamic } from '../dynamicBlock.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { buildGateway, bundledGateway, typeOfAddress } from './buildGateway.mjs';
import { repository } from './fixtures/repository.mjs';
import { githubProvider } from './githubProvider.mjs';
import { headerList } from './headerList.mjs';
import { headerRows } from './pageBody.mjs';

const root = mkdtempSync(join(tmpdir(), 'morpheme-build-'));
after(() => rmSync(root, { recursive: true, force: true }));

const post = (slug, title, date, categories) => {
  mkdirSync(join(root, 'src/content/blog'), { recursive: true });
  writeFileSync(
    join(root, `src/content/blog/${slug}.md`),
    `---\nid: ${slug}\ntitle: "${title}"\ndate: ${date}\ncategories: [${categories}]\n---\n\nText\n`,
  );
};
post('lasagne', 'Vegan lasagne', '2026-12-01', '"recipes", "vegan"');
post('stew', 'Stew', '2026-12-05', '"recipes"');
post('news', 'News', '2026-12-09', '"news"');

test('a dynamic block over the site folder reads the posts by tag, the newest first', async () => {
  const block = {
    '@type': 'ItemList',
    componentType: 'FilledCard',
    entryMode: 'dynamic',
    source: '/blog/',
    filter: { match: 'all', rules: [{ field: 'keywords', comparison: 'contains', value: 'recipes' }] },
    numberOfItems: 5,
  };
  const read = await readDynamic(buildGateway(root), block, { typeOf: typeOfAddress });
  assert.deepEqual(
    read.itemListElement.map(({ item }) => item.name),
    ['Stew', 'Vegan lasagne'],
  );
});

test("a build draws the header GitHub storage has as the site's default, or the page's own", async () => {
  const files = repository({});
  const list = headerList(gatewayStorage(githubProvider(files)));
  await list.create({ name: 'Plain', readyMade: 'small' });
  const { headers } = await list.create({ name: 'Large', readyMade: 'largeFlexible' });
  const idOf = (name) => headers.find((header) => header.name === name).id;
  await list.makeDefault({ id: idOf('Large') });

  const build = bundledGateway(Object.fromEntries([...files.store].map(([path, text]) => [`/${path}`, async () => text])));
  const shown = async (pageHeader) => {
    const { header, rows } = await headerRows(build, pageHeader);
    return headerLayout(header, rows, (text) => text).map((bar) => bar.componentType);
  };
  assert.deepEqual(await shown(), ['LargeFlexibleAppBar', 'SmallAppBar']);
  assert.deepEqual(await shown(idOf('Plain')), ['SmallAppBar']);
});
