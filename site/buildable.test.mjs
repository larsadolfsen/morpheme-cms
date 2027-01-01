import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBuildable, isBuildableTag } from './buildable.mjs';

test('a page is left out of a build where the site has files of its own', () => {
  for (const path of ['/', '/about/', '/docs/rss.xml/', '/releases/0.20.1/', '/editorial/']) assert.ok(isBuildable(path), path);
  for (const path of [
    '/rss.xml/',
    '/robots.txt/x/',
    '/sitemap-0.xml/',
    '/search.json/x/',
    '/editor/sw.js/x/',
    '/404/',
    '/_headers/',
    '/.assetsignore/',
  ])
    assert.ok(!isBuildable(path), path);
  for (const slug of ['Node.js', '404', '_x', 'rss.xml']) assert.ok(isBuildableTag(slug), slug);
  for (const slug of ['AC/DC', '50%', 'main.html']) assert.ok(!isBuildableTag(slug), slug);
});
