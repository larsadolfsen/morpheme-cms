import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { readDynamic } from '../dynamicBlock.mjs';
import { buildGateway, typeOfAddress } from './buildGateway.mjs';

const root = mkdtempSync(join(tmpdir(), 'morpheme-build-'));
after(() => rmSync(root, { recursive: true, force: true }));

const post = (slug, title, date, categories, extra = '') => {
  mkdirSync(join(root, 'src/content/blog'), { recursive: true });
  writeFileSync(
    join(root, `src/content/blog/${slug}.md`),
    `---\ntitle: "${title}"\ndate: ${date}\ncategories: [${categories}]\n${extra}---\n\nText\n`,
  );
};
post('lasagne', 'Vegan lasagne', '2026-12-01', '"recipes", "vegan"', 'image: /images/pot.jpg\n');
post('stew', 'Stew', '2026-12-05', '"recipes"', 'image: /images/pot.jpg\nimageAlt: A stew\n');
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

test('two posts that share a picture each keep their own alt text', async () => {
  const block = { '@type': 'ItemList', componentType: 'FilledCard', entryMode: 'dynamic', source: '/blog/', numberOfItems: 3 };
  const read = await readDynamic(buildGateway(root), block, { typeOf: typeOfAddress });
  assert.deepEqual(
    read.itemListElement.slice(1).map(({ item }) => [item.image.contentUrl, item.image.description]),
    [
      ['/images/pot.jpg', 'A stew'],
      ['/images/pot.jpg', undefined],
    ],
  );
});
