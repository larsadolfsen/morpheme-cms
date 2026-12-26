import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { MOVED_PREFIXES, movedAddress } from './movedAddresses.js';

const PREFIXES = [
  ['/blog/kategori/', '/blog/tags/'],
  ['/ny/', '/new/'],
];

describe('movedAddress', () => {
  test('a path under an old prefix gets the new prefix', () => {
    assert.equal(movedAddress('/blog/kategori/news/', PREFIXES), '/blog/tags/news/');
    assert.equal(movedAddress('/ny/about/', PREFIXES), '/new/about/');
  });
  test('the overview itself moves', () => {
    assert.equal(movedAddress('/blog/kategori/', PREFIXES), '/blog/tags/');
    assert.equal(movedAddress('/ny/', PREFIXES), '/new/');
  });
  test('a nested slug and a ? and # part are kept', () => {
    assert.equal(movedAddress('/ny/a/b/', PREFIXES), '/new/a/b/');
    assert.equal(movedAddress('/blog/kategori/x/?page=2#top', PREFIXES), '/blog/tags/x/?page=2#top');
  });
  test('no match leaves it alone', () => {
    const paths = ['/', '/blog/', '/blog/tags/x/', '/new/x/', '/nyheder/', '/blog/kategorier/x/', '/blog/kategori'];
    for (const path of paths) assert.equal(movedAddress(path, PREFIXES), undefined, path);
  });
  test('a path that only contains the word in the middle is not moved', () => {
    assert.equal(movedAddress('/om/ny/', PREFIXES), undefined);
    assert.equal(movedAddress('/blog/a/blog/kategori/x/', PREFIXES), undefined);
    assert.equal(movedAddress('/pages/ny/', PREFIXES), undefined);
  });
  test('a new address is never moved again, so there is no loop', () => {
    for (const [, now] of PREFIXES) assert.equal(movedAddress(`${now}x/`, PREFIXES), undefined);
  });
  test('the shipped table sends the old tag pages and the old new-version pages to the new ones', () => {
    assert.deepEqual(MOVED_PREFIXES, PREFIXES);
    assert.equal(movedAddress('/blog/kategori/x/'), '/blog/tags/x/');
    assert.equal(movedAddress('/ny/x/'), '/new/x/');
  });
});

describe('onward and redirectFor with the table', () => {
  let onward;
  let redirectFor;
  let worker;
  before(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'moved-addresses-'));
    writeFileSync(join(dir, 'config.js'), "export const config = { repo: { owner: 'o', name: 'n', branch: 'main' } };");
    writeFileSync(
      join(dir, 'worker.js'),
      `export const apps = [], appTexts = {}, appWorkers = {}, contact = {};
       export const standard = { front: '/home/', blog: '/journal/' };
       export const moved = { '/old/': '/blog/kategori/x/', '/old-two/': '/old/', '/old-hash/': '/ny/a/#part', '/old-front/': '/home/' };  // language-ok: an old public address
       export const oldAddresses = { ids: { 7: '/blog/kategori/seven/' }, paths: { '/wp/': '/ny/wp/' } };`,
    );
    const outfile = join(dir, 'index.mjs');
    await build({
      entryPoints: [fileURLToPath(new URL('./index.js', import.meta.url))],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile,
      banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
      alias: {
        '@site/config': join(dir, 'config.js'),
        '@site/worker': join(dir, 'worker.js'),
        '@data': fileURLToPath(new URL('../demo/src/data', import.meta.url)),
      },
      plugins: [
        {
          name: 'cloudflare-workers-stub',
          setup(b) {
            b.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'cloudflare:workers', namespace: 'stub' }));
            b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const env = {};', loader: 'js' }));
          },
        },
      ],
      logLevel: 'silent',
    });
    ({ onward, redirectFor, default: worker } = await import(pathToFileURL(outfile).href));
  });
  const to = (path) => redirectFor(new URL(`https://site.test${path}`), PREFIXES);

  test('an address under an old prefix goes to the new one, with the query string kept', () => {
    assert.equal(to('/blog/kategori/news/'), '/blog/tags/news/');
    assert.equal(to('/blog/kategori/news/?page=2'), '/blog/tags/news/?page=2');
    assert.equal(to('/ny/a/b/'), '/new/a/b/');
  });
  test('the exact maps win, and a chain ends at the new address in one hop', () => {
    assert.equal(to('/old/'), '/blog/tags/x/');
    assert.equal(to('/old-two/'), '/blog/tags/x/');
    assert.equal(to('/old-hash/'), '/new/a/#part');
    assert.equal(to('/wp/'), '/new/wp/');
    assert.equal(to('/?p=7'), '/blog/tags/seven/');
  });
  test('the front page and the blog page still go to / and /blog/', () => {
    assert.equal(to('/home/'), '/');
    assert.equal(to('/old-front/'), '/');
    assert.equal(to('/journal/'), '/blog/');
  });
  test('an address with no match has no redirect', () => {
    assert.equal(to('/contact/'), undefined);
    assert.equal(to('/blog/tags/x/'), undefined);
    assert.equal(to('/about/ny/'), undefined);
  });
  test('an address is asked for with a slash too, but not a file of the dev server itself, which would open as a page', async () => {
    const asked = async (path) => {
      const paths = [];
      const ASSETS = { fetch: async (request) => (paths.push(new URL(request.url).pathname), new Response(null, { status: 404 })) };
      await worker.fetch(new Request(`https://site.test${path}`), { ASSETS }, { waitUntil: () => {} });
      return paths;
    };
    assert.deepEqual(await asked('/contact'), ['/contact/', '/contact']);
    assert.deepEqual(await asked('/@team'), ['/@team/', '/@team']);
    for (const file of ['/@vite/client', '/@id/astro/client', '/@fs/site/client', '/@react-refresh'])
      assert.deepEqual(await asked(file), [file]);
  });
  test('onward moves the end of a chain, keeps # and leaves other addresses', () => {
    assert.equal(onward('/blog/kategori/x/', {}, undefined, PREFIXES), '/blog/tags/x/');
    assert.equal(onward('/blog/kategori/x/#top', {}, undefined, PREFIXES), '/blog/tags/x/#top');
    assert.equal(onward('/a/', { '/a/': '/b/', '/b/': '/ny/c/' }, undefined, PREFIXES), '/new/c/');
    assert.equal(onward('/about/', {}, undefined, PREFIXES), '/about/');
  });
  test('with an empty table nothing is redirected', () => {
    assert.equal(redirectFor(new URL('https://site.test/blog/kategori/x/'), []), undefined);
    assert.equal(onward('/blog/kategori/x/', {}, undefined, []), '/blog/kategori/x/');
  });
  test('the shipped table is the default', () => {
    assert.equal(redirectFor(new URL('https://site.test/blog/kategori/x/?a=1')), '/blog/tags/x/?a=1');
  });
  test('an address without the trailing slash is one hop to the new address with it', () => {
    assert.equal(to('/blog/kategori/x'), '/blog/tags/x/');
    assert.equal(to('/blog/kategori/x?a=1'), '/blog/tags/x/?a=1');
  });
});
