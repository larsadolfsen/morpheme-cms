import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';
import sharp from 'sharp';
import { workerModules } from '../scripts/worker-modules.mjs';
import { blockHtml, blockIdsOf, unescape } from '../lib/blocks.mjs';
import { gatewaySchedule } from '../lib/gateway/schedule.mjs';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { PAGES_TAG } from '../lib/storage/cacheTags.mjs';
import { d1Connection, sqliteConnection } from '../lib/storage/connection.mjs';
import { repository } from '../lib/storage/fixtures/repository.mjs';
import { githubProvider } from '../lib/storage/githubProvider.mjs';
import { mediaBucket } from '../lib/storage/mediaBucket.mjs';
import { entriesWithRows, headerRows } from '../lib/storage/pageBody.mjs';
import { filledImage, wholeImage } from '../src/imageAlt.mjs';
import { mainMenuId } from '../site/header.mjs';
import { oidOf } from '../lib/storage/pageFiles.mjs';
import { pageList } from '../lib/storage/pageList.mjs';
import { promotionList } from '../lib/storage/promotionList.mjs';
import { withFallback } from '../lib/storage/providers.mjs';
import { idsIn, openStorage } from '../lib/storage/storage.mjs';
import { importDocuments } from '../lib/storage/transfer.mjs';
import { d1 } from './fixtures/d1.mjs';

const png = new Uint8Array(
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
);
const NEW = 'a'.repeat(40);
const STALE = 'b'.repeat(40);
const COMMIT = 'c'.repeat(40);
const writer = { kind: 'account', id: 'u5n2' };
const versionOf = ({ page, rows }) => ({
  id: page['@id'],
  openedAt: page.dateModified,
  blocks: Object.fromEntries(rows.map((row) => [row['@id'], row.dateModified])),
});

describe('/api/content', () => {
  let handleContent;
  let contentGateway;
  let folderFiles;
  let mediaUses;
  let runPageTasks;
  let setUpContent;
  before(async () => {
    [{ contentGateway, handleContent, mediaUses, runPageTasks, setUpContent }, { folderFiles }] = await workerModules(
      'editor-content.js',
      'folderFiles.js',
    );
  });

  const site = async (published = []) => {
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const gateway = {
      ...gatewayStorage(storage, {
        promotionBlock: async ({ blockType }) => ({ promotion: blockType === 'sheet', allowedBlocks: ['events/list'] }),
        onLiveChange: async (ids) => void published.push(...ids),
      }),
      schedule: gatewaySchedule(storage, { promotionBlock: async ({ blockType }) => ({ promotion: blockType === 'sheet' }) }),
    };
    const folder = await mkdtemp(join(tmpdir(), 'morpheme-content-'));
    await mkdir(join(folder, 'pages'));
    await writeFile(join(folder, 'pages', 'about.md'), '---\ntitle: About\npath: /about/\n---\n\nHello\n');
    await importDocuments(gateway, folder);
    const ask = (route, body, may = { push: true }, router = null) =>
      handleContent(
        new Request(`https://site.test/api/content/${route}`, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
        {},
        {},
        { mayEdit: async () => may, gateway, router, uses: storage },
      );
    return { storage, gateway, ask };
  };

  describe('upload', () => {
    const bucket = () => {
      const kept = new Map();
      return {
        kept,
        async put(key, bytes, { onlyIf }) {
          if (onlyIf.get('if-none-match') === '*' && kept.has(key)) return null;
          kept.set(key, bytes);
          return { key };
        },
        delete: async (key) => void kept.delete(key),
      };
    };
    const upload = async ({ body = png, sizes = [], may = { push: true }, files, gateway, by = writer }) => {
      const form = new FormData();
      form.append('file', new Blob([body]), 'Harbor at Dawn.png');
      for (const size of sizes) form.append('sizes', new Blob([size]));
      return handleContent(
        new Request('https://site.test/api/content/upload', { method: 'POST', body: form }),
        {},
        {},
        { mayEdit: async () => may, gateway, files, writer: by },
      );
    };

    test('an uploaded file holds who was signed in', async () => {
      const { gateway } = await site();
      const answer = await upload({ gateway, files: mediaBucket(bucket()), may: { push: true, login: 'anna' }, by: null });
      const { file } = await answer.json();
      const { value } = await gateway.history(writer, file['@id']);
      assert.deepEqual([...new Set(value.map((revision) => revision.savedBy))], ['anna']);
    });

    test('a file is kept in the file storage, and the answer is its media record', async () => {
      const { gateway } = await site();
      const held = bucket();
      const answer = await upload({ gateway, files: mediaBucket(held) });
      assert.equal(answer.status, 200);
      const { file, files } = await answer.json();
      assert.deepEqual(
        files.map(({ path }) => path),
        [`public${file.contentUrl}`, `src/data/files/${file['@id']}.json`],
      );
      assert.match(file.contentUrl, /^\/media\/\d{4}\/\d\d\/harbor-at-dawn-.+\.png$/);
      assert.deepEqual([file['@type'], file.creativeWorkStatus, file.width, file.height], ['ImageObject', 'Draft', 1, 1]);
      const path = file.contentUrl.slice('/media/'.length);
      assert.deepEqual([...held.kept.keys()], [path]);
      assert.equal((await gateway.get(writer, { id: file['@id'] })).value.contentUrl, file.contentUrl);
      assert.equal((await gateway.get({ kind: 'visitor' }, { id: file['@id'] })).value, null);
    });

    test('the smaller sizes of a picture come in the same request', async () => {
      const { gateway } = await site();
      const held = bucket();
      const webp = (width, height) =>
        sharp({ create: { width, height, channels: 3, background: '#246' } })
          .webp()
          .toBuffer();
      const answer = await upload({ gateway, files: mediaBucket(held), body: await webp(600, 400), sizes: [await webp(480, 320)] });
      const { file } = await answer.json();
      assert.equal(file.encoding[0].width, 480);
      assert.ok(held.kept.has(file.encoding[0].contentUrl.slice('/media/'.length)));
    });

    test('a request without a file is refused', async () => {
      const { gateway } = await site();
      for (const body of [new FormData(), 'not a form']) {
        const request = new Request('https://site.test/api/content/upload', { method: 'POST', body });
        const answer = await handleContent(
          request,
          {},
          {},
          { mayEdit: async () => ({ push: true }), gateway, files: mediaBucket(bucket()), writer },
        );
        assert.equal(answer.status, 422);
      }
    });

    test('a person who may not edit, a wrong type, a file over 10 MB and a site without file storage keep nothing', async () => {
      const { gateway } = await site();
      const held = bucket();
      const files = mediaBucket(held);
      assert.equal((await upload({ gateway, files, may: null })).status, 401);
      assert.equal((await upload({ gateway, files, may: { push: false } })).status, 403);
      for (const [body, says] of [
        ['<script>alert(1)</script>', /this type/],
        [new Uint8Array(10 * 1024 * 1024 + 1), /10 MB/],
      ]) {
        const answer = await upload({ gateway, files, body });
        assert.equal(answer.status, 422);
        assert.match((await answer.json()).error, says);
      }
      const without = await upload({ gateway, files: null });
      assert.equal(without.status, 422);
      assert.match((await without.json()).error, /no file storage/);
      const noDatabase = await upload({ gateway: null, files });
      assert.equal(noDatabase.status, 422);
      assert.match((await noDatabase.json()).error, /needs a database/);
      assert.equal(held.kept.size, 0);
    });

    test('a new file never takes the place of one that is there', async () => {
      const held = bucket();
      const files = mediaBucket(held);
      await files.put('2026/12/a.png', png);
      await assert.rejects(files.put('2026/12/a.png', new Uint8Array(1)), /already/);
      assert.equal(held.kept.get('2026/12/a.png'), png);
      await files.delete('2026/12/a.png');
      assert.equal(held.kept.size, 0);
    });
  });

  describe('uploaded files', () => {
    const PHOTO = '/media/2026/12/harbor-k3p9x.webp';
    const FILE = `public${PHOTO}`;
    const RECORD = 'src/data/files/k3p9x.json';
    const uploaded = async () => {
      const live = [];
      const { gateway, ask } = await site(live);
      await gateway.save(writer, [
        {
          document: { '@type': 'ImageObject', '@id': 'k3p9x', creativeWorkStatus: 'Draft', contentUrl: PHOTO, width: 9, height: 6 },
          openedAt: null,
        },
        { document: { '@type': 'ImageObject', '@id': 'old1', contentUrl: '/images/old.png' }, openedAt: null },
      ]);
      const held = async (path) => (await (await ask('list', {})).json()).files.find((file) => file.path === path);
      const save = async (changes) => {
        const answer = await ask('save', { changes });
        return { status: answer.status, ...(await answer.json()) };
      };
      const record = async () => (await gateway.get(writer, { id: 'k3p9x' })).value;
      return { gateway, ask, live, held, save, record };
    };
    const told = (fields) => JSON.stringify({ src: PHOTO, categories: [], removed: [], ...fields });

    test('the editor gets an uploaded file and its record, and a file of the repository stays there', async () => {
      const { ask, held } = await uploaded();
      assert.equal((await held(FILE)).text, '');
      assert.deepEqual(JSON.parse((await held(RECORD)).text), { src: PHOTO, categories: [], removed: [] });
      assert.equal(await held('public/images/old.png'), undefined);
      const { files } = await (await ask('get', { paths: [RECORD] })).json();
      assert.deepEqual(
        files.map((file) => file.path),
        [RECORD],
      );
    });

    test('alt text and tags are saved in the media record, and go live when the file is on the site', async () => {
      const { gateway, live, held, save, record } = await uploaded();
      const { oid } = await held(RECORD);
      const content = told({ categories: ['sea'], removed: ['boats'], alt: 'A harbor' });
      const first = await save([{ path: RECORD, content, oid }]);
      const saved = await record();
      assert.deepEqual([saved.keywords, saved.description, saved.width, live.includes('k3p9x')], [['sea'], 'A harbor', 9, false]);
      assert.deepEqual(JSON.parse((await held(RECORD)).text), JSON.parse(content));
      assert.equal((await save([{ path: RECORD, content: told({}), oid }])).status, 409);
      assert.equal((await save([{ path: RECORD, content: '{}', oid: first.saved[RECORD] }])).status, 422);
      await save([{ path: RECORD, content: told({ categories: ['sea'], alt: 'A harbor', caption: 'At dawn' }), oid: first.saved[RECORD] }]);
      assert.equal((await record()).caption, undefined, 'a caption belongs to one use of the image');

      await gateway.publish(writer, 'k3p9x');
      await save([{ path: RECORD, content: told({ decorative: true }), oid: (await held(RECORD)).oid }]);
      const shown = (await gateway.get({ kind: 'visitor' }, { id: 'k3p9x' })).value;
      assert.deepEqual([shown.decorative, shown.description, shown.keywords], [true, undefined, undefined]);
    });

    test('a new alt text doesn’t make a page that shows the picture look changed', async () => {
      const { gateway, held, save } = await uploaded();
      const path = 'src/content/pages/pier.md';
      const page = `---\ntitle: Pier\nimage: ${PHOTO}\n---\n\nHello\n`;
      const { saved } = await save([{ path, content: page, oid: null }]);
      await save([{ path: RECORD, content: told({ alt: 'A harbor' }), oid: (await held(RECORD)).oid }]);
      assert.equal((await held(path)).oid, saved[path]);
      assert.equal((await save([{ path, content: page.replace('Hello', 'Hi'), oid: saved[path] }])).status, 200);
      const { image } = (await gateway.get(writer, { url: '/pier/' })).value;
      assert.deepEqual(image, { '@id': 'k3p9x' });
    });

    test('a new alt text doesn’t make an open footer look changed', async () => {
      const { gateway, held, save } = await uploaded();
      const path = 'src/data/footer.json';
      const items = JSON.stringify({ items: [{ title: 'Pier', image: PHOTO }] }).replaceAll('"', '&quot;');
      const footer = (text) => JSON.stringify({ text: `${text}\n\n<div data-block="cards" data-props="${items}"></div>` });
      const { saved } = await save([{ path, content: footer('Hello'), oid: null }]);
      await save([{ path: RECORD, content: told({ alt: 'A harbor' }), oid: (await held(RECORD)).oid }]);
      assert.equal((await held(path)).oid, saved[path]);
      assert.equal((await save([{ path, content: footer('Hi'), oid: saved[path] }])).status, 200);
      assert.equal((await gateway.get(writer, { id: 'k3p9x' })).value.description, 'A harbor');
    });

    test('the record of a file someone else deleted can’t be saved', async () => {
      const { held, save, record } = await uploaded();
      const { oid } = await held(RECORD);
      await save([
        { path: FILE, content: null, oid: (await held(FILE)).oid },
        { path: RECORD, content: null, oid },
      ]);
      assert.equal((await save([{ path: RECORD, content: told({ alt: 'A harbor' }), oid }])).status, 409);
      assert.equal((await record()).description, undefined);
    });

    test('a file is an upload only when its name holds the id of its record, and a swap of two files is a change', async () => {
      const { gateway, ask, held, save } = await uploaded();
      const image = (id, contentUrl) => ({ document: { '@type': 'ImageObject', '@id': id, contentUrl }, openedAt: null });
      await gateway.save(writer, [image('logo1', '/media/logo.png'), image('b2c3d', '/media/2026/12/pier-b2c3d.webp')]);
      assert.equal(await held('public/media/logo.png'), undefined);
      assert.equal((await save([{ path: 'public/media/logo.png', content: null, oid: STALE }])).git.length, 1);
      const token = async () => (await (await ask('head')).json()).token;
      await gateway.archive(writer, 'b2c3d');
      const before = await token();
      await gateway.restore(writer, 'b2c3d');
      await gateway.archive(writer, 'k3p9x');
      assert.notEqual(await token(), before);
    });

    test('a deleted file is archived with its record, and restored with it', async () => {
      const { ask, held, save, record } = await uploaded();
      const { oid } = await held(RECORD);
      const content = told({ alt: 'A harbor' });
      const { saved } = await save([{ path: RECORD, content, oid }]);
      const gone = await save([
        { path: FILE, content: null, oid: (await held(FILE)).oid },
        { path: RECORD, content: null, oid: saved[RECORD] },
      ]);
      assert.deepEqual([gone.git, await held(FILE), await held(RECORD)], [[], undefined, undefined]);
      assert.equal((await record()).creativeWorkStatus, 'Archived');
      const { archived } = await (await ask('list', { deleted: 'public/images/uploads' })).json();
      const [file, about] = [FILE, RECORD].map((path) => archived.find((each) => each.path === path));
      assert.equal(file.at, about.at);
      const back = await save([
        { path: FILE, content: '', oid: null, restore: file.id },
        { path: RECORD, content: about.text, oid: null },
      ]);
      assert.equal(back.status, 200);
      assert.deepEqual([(await held(FILE)).oid, (await held(RECORD)).text], [back.saved[FILE], about.text]);
    });

    test('a file is deleted only when no page, waiting version or header uses it', async () => {
      const { gateway, held, save, record } = await uploaded();
      const remove = async () => save([{ path: FILE, content: null, oid: (await held(FILE)).oid }]);
      const refuses = async (name) => {
        const { status, error } = await remove();
        assert.deepEqual([status, error], [422, `harbor-k3p9x.webp is used by ${name}.`]);
        assert.equal((await record()).creativeWorkStatus === 'Archived', false);
      };
      const path = 'src/content/pages/pier.md';
      const waiting = 'src/drafts/pages/pier.md';
      const page = '---\ntitle: Pier\n---\n\nHello\n';
      await save([{ path, content: page, oid: null }]);
      await save([{ path: waiting, content: page.replace('Hello', `![](${PHOTO})`), oid: null }]);
      await refuses('Pier');
      await save([{ path: waiting, content: null, oid: (await held(waiting)).oid }]);
      for (const [block, props] of [
        ['cards', { items: [{ title: 'Pier', image: PHOTO }] }],
        ['quotes/quote', { name: 'Quote', image: PHOTO }],
        ['quotes/quote', { '@type': 'Quotation', name: 'Quote', image: PHOTO }],
      ]) {
        const html = `<div data-block="${block}" data-props="${JSON.stringify(props).replaceAll('"', '&quot;')}"></div>`;
        await save([{ path: waiting, content: page.replace('Hello', html), oid: null }]);
        await refuses('Pier');
        await save([{ path: waiting, content: null, oid: (await held(waiting)).oid }]);
      }
      const header = { '@type': 'WPHeader', '@id': 'head1', name: 'Summer', text: '::block{#bar}' };
      const bar = { '@type': 'WebPageElement', '@id': 'bar', leading: '::block{#logo}', trailing: '::block{#badge}' };
      const parts = ['logo', 'badge'].map((id) => ({ '@type': 'WebPageElement', '@id': id, image: { '@id': 'k3p9x' } }));
      await gateway.save(
        writer,
        [header, bar, ...parts].map((document) => ({ document, openedAt: null })),
      );
      await refuses('Summer');
      await gateway.archive(writer, 'head1');
      assert.equal((await remove()).status, 200);
      assert.equal((await record()).creativeWorkStatus, 'Archived');
    });

    test('a refused save deletes nothing, and a save that failed to go live can be sent again', async () => {
      const { gateway, held, save, record } = await uploaded();
      const pier = { '@type': 'ImageObject', '@id': 'b2c3d', creativeWorkStatus: 'Draft', contentUrl: '/media/2026/12/pier-b2c3d.webp' };
      await gateway.save(writer, [{ document: pier, openedAt: null }]);
      const stale = { path: 'src/data/files/b2c3d.json', content: JSON.stringify({ src: pier.contentUrl, alt: 'A pier' }), oid: STALE };
      assert.equal((await save([{ path: FILE, content: null, oid: (await held(FILE)).oid }, stale])).status, 409);
      assert.equal((await record()).creativeWorkStatus, 'Draft');

      await gateway.publish(writer, 'k3p9x');
      const { publish } = gateway;
      gateway.publish = async () => ({ ok: false, error: { code: 'failed', message: 'down' } });
      const change = { path: RECORD, content: told({ alt: 'A harbor' }), oid: (await held(RECORD)).oid };
      assert.equal((await save([change])).status, 502);
      gateway.publish = publish;
      assert.equal((await save([change])).status, 200);
      assert.equal((await gateway.get({ kind: 'visitor' }, { id: 'k3p9x' })).value.description, 'A harbor');
    });

    test('a file and a record the database doesn’t have are left to git', async () => {
      const { save } = await uploaded();
      const other = 'src/data/files/abcd1234.json';
      const answer = await save([
        { path: other, content: JSON.stringify({ src: '/images/old.png', categories: ['sea'], removed: [] }), oid: null },
        { path: 'public/media/logo.png', content: null, oid: STALE },
      ]);
      assert.deepEqual(answer.git.sort(), ['public/media/logo.png', other]);
    });
  });

  test('a saved menu waits until it is published, keeps only its own fields, refuses a script address, and stays while a block shows it', async () => {
    const { gateway, ask } = await site();
    const act = async (action, input) => {
      const answer = await ask('documents', { type: 'SiteNavigationElement', action, ...input });
      return { status: answer.status, ...(await answer.json()) };
    };
    const { id } = await act('create', { name: 'Main menu' });
    const { menu, openedAt, pages, tabs } = await act('open', { id });
    assert.deepEqual(tabs, [], 'no Tabs block shows the new menu');
    assert.deepEqual((await act('links')).menus, {}, 'a new menu is a draft');
    const about = { '@id': pages.find((page) => page.name === 'About').id };
    const items = (hasPart) => ({ menu: { ...menu, hasPart }, openedAt });
    assert.equal((await act('save', items([{ name: 'Run', url: 'javascript:alert(1)' }]))).status, 422);
    assert.equal((await act('save', items([{ name: 'Away', url: '/\\evil.example' }]))).status, 422);
    const saved = await act('save', items([{ '@id': 'new-1', about, extra: true, hasPart: [{ name: 'Call', url: 'tel:123' }] }]));
    const [item] = saved.menu.hasPart;
    assert.deepEqual(Object.keys(item), ['@type', '@id', 'about', 'hasPart']);
    assert.ok(!item['@id'].startsWith('new-'));
    const live = async () => (await gateway.get({ kind: 'visitor' }, { id })).value?.hasPart;
    assert.deepEqual([saved.state, await live()], ['draft', undefined]);
    assert.equal((await act('publish', items([]))).status, 409);
    const published = await act('publish', saved);
    assert.deepEqual([published.state, await live()], ['published', saved.menu.hasPart]);
    const emptied = await act('save', { ...published, menu: { ...published.menu, hasPart: [] } });
    assert.deepEqual([emptied.state, await live()], ['waiting', saved.menu.hasPart]);
    assert.equal((await act('list')).menus[0].state, 'waiting');
    const { name, items: shown } = (await act('links')).menus[id];
    const [drawn] = shown;
    assert.equal(name, 'Main menu');
    assert.deepEqual([drawn.name, drawn.hasPart], ['About', [{ name: 'Call', url: 'tel:123' }]]);

    await gateway.archive(writer, id);
    assert.equal((await act('publish', emptied)).status, 422, 'a deleted menu is restored before it is changed');
    assert.equal((await act('rename', { id, name: 'Other' })).status, 422);
    await gateway.restore(writer, id);

    await gateway.save(writer, [
      ...[
        ['tabs1', 'dynamic'],
        ['tabs2', 'dynamic'],
        ['tabs3', 'static'],
      ].map(([tabs, entryMode]) => ({
        document: {
          ...{ '@type': 'ItemList', '@id': tabs, componentType: 'PrimaryTabs', entryMode, source: { '@id': id } },
          ...{ showIcons: false, dropDowns: true },
        },
        openedAt: null,
      })),
      { document: { '@type': 'WPHeader', '@id': 'h1', name: 'Top', text: '::block{#tabs1}\n\n::block{#tabs3}' }, openedAt: null },
    ]);
    assert.deepEqual((await act('list')).menus[0].usedOn, [{ type: 'WPHeader', name: 'Top' }]);
    assert.deepEqual(
      (await act('open', { id })).tabs.map(({ showIcons, dropDownsFrom }) => [showIcons, dropDownsFrom]),
      [[false, 'compact']],
      'only the Tabs block that shows the menu, and that a page or a global holds',
    );
    assert.equal((await act('archive', { id })).status, 422);
  });

  test('a promotion is made by its first save, reaches the site when it is published, and is refused without the pages it needs', async () => {
    const { gateway, ask } = await site();
    const act = async (action, input) => {
      const answer = await ask('documents', { type: 'WebPageElement', action, ...input });
      return { status: answer.status, ...(await answer.json()) };
    };
    const { pages, promotions, timed } = await act('list');
    assert.deepEqual([promotions, timed], [[], true]);
    const about = pages.find((page) => page.name === 'About');
    const popup = {
      ...{ componentType: 'BasicDialog', name: 'Sale', isPartOf: [{ '@id': about.id }], openOn: 'time', openAt: 5 },
      ...{
        image: { contentUrl: '/images/sale.webp' },
        potentialAction: [{ name: 'Shop', target: '/shop/', componentType: 'FilledButton' }],
      },
    };
    for (const wrong of [
      { isPartOf: undefined },
      { isPartOf: [] },
      { openOn: undefined },
      { openOn: 'later' },
      { openAt: undefined },
      { componentType: 'Card' },
      { potentialAction: [{ name: 'Run', target: 'javascript:alert(1)' }] },
      { potentialAction: [{ name: 'Both', target: '/shop/', copyText: 'SALE' }] },
    ])
      assert.equal((await act('save', { promotion: { ...popup, ...wrong }, openedAt: null })).status, 422, JSON.stringify(wrong));
    assert.deepEqual((await act('list')).promotions, []);

    const live = async (id) => (await gateway.get({ kind: 'visitor' }, { id })).value;
    const made = await act('save', { promotion: popup, openedAt: null });
    const at = (answer) => answer.promotions.find(({ promotion }) => promotion['@id'] === made.id);
    assert.deepEqual([at(made).state, await live(made.id)], ['draft', null]);
    const { promotion } = at(made);
    assert.deepEqual(
      (await act('links')).promotions.map((each) => each['@id']),
      [made.id],
    );
    assert.ok(promotion.potentialAction[0]['@id']);
    assert.equal(promotion.image.contentUrl, '/images/sale.webp');
    assert.equal((await act('publish', { promotion, openedAt: null })).status, 409);
    const published = await act('publish', { promotion, openedAt: promotion.dateModified });
    assert.equal(at(published).state, 'published');
    assert.deepEqual((await live(made.id)).image, { '@id': promotion.image['@id'] });
    const changed = await act('save', { promotion: { ...promotion, name: 'Big sale' }, openedAt: at(published).promotion.dateModified });
    assert.deepEqual([at(changed).state, (await live(made.id)).name], ['waiting', 'Sale']);
    const second = await act('save', { promotion: { ...popup, name: 'Other' }, openedAt: null });
    assert.equal(second.promotions.find((each) => each.promotion['@id'] === second.id).promotion.image['@id'], promotion.image['@id']);

    const twin = { '@type': 'ImageObject', '@id': 'i2abc', contentUrl: '/images/sale.webp', description: 'Two' };
    await gateway.save(writer, [{ document: twin, openedAt: null }]);
    const other = second.promotions.find((each) => each.promotion['@id'] === second.id).promotion;
    const { dateModified: openedAt, ...row } = { ...other, image: { '@id': 'i2abc' } };
    await gateway.save(writer, [{ document: row, openedAt }]);
    const [same] = (await act('list')).promotions.filter((each) => each.promotion['@id'] === second.id);
    const resaved = await act('save', { promotion: { ...same.promotion, name: 'Same image' }, openedAt: same.promotion.dateModified });
    assert.equal(resaved.promotions.find((each) => each.promotion['@id'] === second.id).promotion.image['@id'], 'i2abc');

    const unpublished = await act('unpublish', { id: made.id });
    assert.deepEqual([at(unpublished).state, await live(made.id)], ['draft', null]);
    const [publishTime, unpublishTime] = ['2099-01-01T08:00:00.000Z', '2099-02-01T08:00:00.000Z'];
    const waiting = at(unpublished).promotion;
    const set = await act('schedule', { promotion: waiting, openedAt: waiting.dateModified, times: { publishTime, unpublishTime } });
    assert.deepEqual([at(set).publishTime, at(set).unpublishTime, await live(made.id)], [publishTime, unpublishTime, null]);

    assert.equal(at(await act('archive', { id: made.id })).archived, true);
    assert.equal((await act('publish', { promotion: waiting, openedAt: waiting.dateModified })).status, 422);
    assert.equal(at(await act('restore', { id: made.id })).archived, false);
    assert.equal((await act('unpublish', { id: about.id })).status, 422);
    assert.equal((await act('schedule', { promotion: popup, openedAt: null, times: { publishTime } })).status, 422);
    assert.equal(
      (await act('save', { promotion: { componentType: 'ModalBottomSheet', blockType: 'sheet', name: 'Sign up' }, openedAt: null })).status,
      200,
    );
  });

  test('a promotion uses its own block and the blocks inside it, as it is on the site and as it was last saved, until it is deleted', async () => {
    const { gateway, ask } = await site();
    const uses = async () => {
      const answer = await ask('documents', { type: 'WebPageElement', action: 'uses' });
      return (await answer.json()).promotions.map(({ promotion, blocks }) => [promotion['@id'], blocks.sort()]);
    };
    const save = async (document, openedAt = null) => assert.ok((await gateway.save(writer, [{ document, openedAt }])).ok);
    const offer = {
      ...{ '@type': 'WebPageElement', '@id': 'p1', componentType: 'BasicDialog', blockType: 'sheet' },
      ...{ name: 'Offer', openOn: 'button' },
    };
    await save({ '@type': 'ItemList', '@id': 'b1', blockType: 'events/list', itemListElement: [] });
    await save({ ...offer, text: '::block{#b1}' });
    assert.deepEqual(await uses(), [['p1', ['events/list', 'sheet']]]);
    await gateway.publish(writer, 'p1');
    const { dateModified } = (await gateway.get(writer, { id: 'p1' })).value;
    await save(offer, dateModified);
    assert.deepEqual(await uses(), [['p1', ['events/list', 'sheet']]]);
    await gateway.archive(writer, 'p1');
    assert.deepEqual(await uses(), []);
  });

  test('the header list creates, copies, picks and archives headers, goes back to the files, and never archives the default', async () => {
    const { gateway, ask } = await site();
    const act = async (action, input) => {
      const answer = await ask('documents', { type: 'WPHeader', action, ...input });
      return { status: answer.status, ...(await answer.json()) };
    };
    await gateway.save(writer, [
      { document: { '@type': 'SiteNavigationElement', '@id': 'm0', name: 'Main menu', creativeWorkStatus: 'Draft' }, openedAt: null },
      { document: { '@type': 'SiteNavigationElement', '@id': 'm1', name: 'Main menu', creativeWorkStatus: 'Published' }, openedAt: null },
    ]);
    await gateway.publish(writer, 'm1');
    const first = (await act('create', { name: 'Main header', header: { readingProgress: true } })).headers[0];
    const [firstBar] = blockIdsOf((await gateway.get(writer, { id: first.id })).value);
    const { dateModified: openedAt, ...withMenu } = (await gateway.get(writer, { id: firstBar })).value;
    const entry = { '@type': 'ListItem', '@id': 'call', position: 1, item: { '@type': 'Thing', name: 'Call' }, url: '/call/' };
    await gateway.save(writer, [
      { document: { '@type': 'ItemList', '@id': 'b1', componentType: 'FilledButton', itemListElement: [entry] }, openedAt: null },
      { document: { ...withMenu, text: `${withMenu.text}\n\n::block{#b1}` }, openedAt },
    ]);
    const copy = (await act('copy', { id: first.id, name: 'Main header' })).headers.find((header) => header.id !== first.id);
    assert.equal(copy.name, 'Main header 2');
    await act('makeDefault', { id: copy.id });
    await act('makeDefault', { id: null });
    assert.equal(await headerRows(gateway), undefined, 'the header of the files is the default again');
    await act('makeDefault', { id: copy.id });
    await gateway.save(writer, [
      { document: { '@type': 'WebPage', '@id': 'p1', name: 'Contact', header: { '@id': first.id } }, openedAt: null },
    ]);
    assert.deepEqual((await act('archive', { id: copy.id })).status, 422);
    assert.deepEqual(
      (await act('list')).headers.map((header) => [header.name, header.default, header.usedOn]),
      [
        ['Main header 2', true, []],
        ['Main header', false, ['Contact']],
      ],
    );

    const shown = await headerRows(gateway);
    const [bar] = blockIdsOf(shown.header);
    const before = blockIdsOf((await gateway.get(writer, { id: first.id })).value);
    assert.ok(shown.rows.has(bar) && !before.includes(bar), 'the copy has an app bar of its own');
    assert.equal(shown.header.readingProgress, true);
    assert.deepEqual(shown.header.source, { '@id': 'm1' });
    assert.equal(shown.rows.size, 5, 'the bar, the site title, the Tabs block, its menu and the button');
    const [button] = [...shown.rows.values()].filter((each) => each.componentType === 'FilledButton');
    const [{ '@id': entryId, ...copied }] = button.itemListElement;
    assert.ok(entryId && entryId !== 'call', "the copy's entries have IDs of their own");
    assert.deepEqual({ ...copied, '@id': 'call' }, entry);

    assert.equal((await act('archive', { id: first.id })).headers[1].archived, true);
    assert.equal((await headerRows(gateway, first.id)).header['@id'], copy.id, 'an archived header gives way to the default');
    assert.equal((await act('restore', { id: first.id })).headers[1].archived, false);
    assert.equal((await act('delete', { id: first.id })).status, 400);
    assert.equal((await act('create', {})).status, 422);

    const menuNamed = async (id, name) => {
      const { dateModified, ...menu } = (await gateway.get(writer, { id })).value ?? { '@type': 'SiteNavigationElement', '@id': id };
      await gateway.save(writer, [{ document: { ...menu, name, creativeWorkStatus: 'Published' }, openedAt: dateModified ?? null }]);
      await gateway.publish(writer, id);
    };
    await menuNamed('m1', 'Navigation');
    await menuNamed('a1', 'Footer links');
    const made = await act('create', { name: 'Search header', readyMade: 'search', searchName: 'Search' });
    const search = await headerRows(gateway, made.headers.find((header) => header.name === 'Search header').id);
    assert.deepEqual(
      blockIdsOf(search.header).map((id) => {
        const { leading, center } = search.rows.get(id);
        return [leading, center].map((line) => line && search.rows.get(blockIdsOf({ text: line })[0]).componentType);
      }),
      [
        ['SiteTitle', 'SearchBar'],
        [undefined, 'PrimaryTabs'],
      ],
    );
    assert.equal(mainMenuId(search.header, search.rows), 'm1', 'a renamed main menu is still the one a new header shows');

    await gateway.save(writer, [
      { document: { '@type': 'WPHeader', '@id': 'bare', name: 'Bare', text: '', creativeWorkStatus: 'Published' }, openedAt: null },
    ]);
    await gateway.publish(writer, 'bare');
    await act('makeDefault', { id: 'bare' });
    await menuNamed('m1', 'Main menu');
    await new Promise((resolve) => setTimeout(resolve, 5));
    await menuNamed('a1', 'More links');
    const beside = await act('create', { name: 'Beside a bare one', readyMade: 'search', searchName: 'Search' });
    const besideBare = await headerRows(gateway, beside.headers.find((header) => header.name === 'Beside a bare one').id);
    assert.equal(mainMenuId(besideBare.header, besideBare.rows), 'm1', 'a default header without a menu leaves it to the name');
    assert.equal(search.header.source, undefined);
    assert.equal((await act('create', { name: 'x', readyMade: 'none' })).status, 422);
    assert.equal((await ask('documents', { type: 'WebPage', action: 'list' })).status, 400);
  });

  test('on a GitHub site the header list makes a header the default in one commit each, and footer and colors are saved as sent', async () => {
    const menu = { '@type': 'SiteNavigationElement', '@id': 'm1', name: 'Main menu', creativeWorkStatus: 'Published' };
    const colors = await readFile(new URL('../demo/src/data/colors.json', import.meta.url), 'utf8');
    const files = repository({
      'src/data/menus/m1.json': JSON.stringify({ '@graph': [menu] }),
      'src/data/colors.json': colors,
      'src/drafts/data/colors.json': colors,
    });
    const ask = async (route, body) => {
      const request = new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) });
      const may = { mayEdit: async () => ({ push: true }), gateway: null, repository: files };
      const answer = await handleContent(request, {}, {}, may);
      return { status: answer.status, ...(await answer.json()) };
    };
    const act = (action, input) => ask('documents', { type: 'WPHeader', action, ...input });
    const [header] = (await act('create', { name: 'Main header', header: {} })).headers;
    assert.equal(files.commits.length, 1);
    assert.ok(files.store.has(`src/data/headers/${header.id}.json`));
    assert.deepEqual(
      [...files.store.keys()].filter((path) => path.startsWith('src/drafts/data/headers/')),
      [],
    );
    const chosen = (await act('makeDefault', { id: header.id })).headers[0];
    assert.equal(chosen.default, true);
    assert.equal(files.commits.length, 2);
    assert.equal(JSON.parse(files.store.get('src/data/site.json')).header['@id'], header.id);
    assert.equal((await act('archive', { id: header.id })).status, 422);
    assert.equal(files.commits.length, 2, 'a refused action commits nothing');
    const copy = (await act('copy', { id: header.id, name: 'Other header' })).headers.find((each) => each.id !== header.id);
    files.store.set('src/content/pages/contact.md', `---\ntitle: Contact\nheader: ${copy.id}\n---\n\nWrite to us\n`);
    assert.deepEqual(
      (await act('list')).headers.map((each) => [each.name, each.usedOn]),
      [
        ['Main header', []],
        ['Other header', ['Contact']],
      ],
    );

    const save = async (path, content) => {
      const now = files.store.get(path);
      const oid = now === undefined ? null : await oidOf(now);
      return ask('save', { message: 'Style', changes: [{ path, content, oid }] });
    };
    const red = JSON.stringify({ ...JSON.parse(colors), light: { ...JSON.parse(colors).light, primary: '#7a0000' } });
    const footer = JSON.stringify({ text: '## Explore' });
    assert.deepEqual((await save('src/data/colors.json', red)).git, []);
    assert.equal(files.store.get('src/data/colors.json'), red);
    assert.ok(!files.store.has('src/drafts/data/colors.json'), 'the waiting colors are dropped');
    assert.deepEqual((await save('src/data/footer.json', footer)).git, []);
    assert.equal(files.store.get('src/data/footer.json'), footer);
    assert.equal((await save('src/data/colors.json', '{"light":{}}')).status, 422);

    const menus = (action, input) => ask('documents', { type: 'SiteNavigationElement', action, ...input });
    const opened = await menus('open', { id: 'm1' });
    const saved = await menus('save', { menu: { ...opened.menu, hasPart: [{ name: 'Call', url: 'tel:1' }] }, openedAt: opened.openedAt });
    const live = () => JSON.parse(files.store.get('src/data/menus/m1.json'))['@graph'][0].hasPart;
    assert.deepEqual([saved.state, live()], ['waiting', undefined]);
    assert.deepEqual([(await menus('publish', saved)).state, live()], ['published', saved.menu.hasPart]);
    assert.ok(!files.store.has('src/drafts/data/menus/m1.json'));
    assert.equal((await menus('list')).menus[0].items, 1);
    const { id } = await menus('create', { name: 'Footer' });
    assert.ok(files.store.has(`src/drafts/data/menus/${id}.json`));
    assert.equal((await menus('archive', { id })).menus.find((each) => each.id === id).archived, true);

    const promotions = (action, input) => ask('documents', { type: 'WebPageElement', action, ...input });
    const bar = {
      ...{ componentType: 'StandardBottomSheet', isPartOf: { '@id': 'site' }, image: { contentUrl: '/images/bar.webp' } },
      potentialAction: [{ name: 'Call', target: 'tel:1' }],
    };
    const first = await promotions('publish', { promotion: bar, openedAt: null });
    assert.deepEqual([first.timed, first.promotions[0].state], [false, 'published']);
    assert.equal(first.promotions[0].promotion.image.contentUrl, '/images/bar.webp');
    assert.equal(JSON.parse(files.store.get(`src/data/promotions/${first.id}.json`))['@graph'][0].potentialAction[0].name, 'Call');

    const [plans, copied] = ['src/content/pages/z-plans.md', 'src/content/pages/copy.md'];
    const text = '---\nid: plans\ntitle: Plans\n---\n\nHello\n';
    await files.commit('Add', [{ path: plans, text }]);
    await files.commit('Copy', [{ path: copied, text }]);
    await menus('list');
    assert.equal(files.store.get(copied), text, 'reading a list changes no page file');
    assert.equal((await menus('rename', { id: 'm1', name: 'Legal' })).status, 200);
    assert.equal(files.store.get(plans), text);
    assert.notEqual(files.store.get(copied), text, 'a copied page gets an ID of its own before a menu is saved');
    assert.equal(files.store.get(copied).replace(/^id: .*$/m, 'id: plans'), text);

    const stale = await ask('save', { changes: [{ path: 'src/data/footer.json', content: footer, oid: STALE }] });
    assert.equal(stale.status, 409);
    assert.equal(files.store.get('src/data/colors.json'), red);
  });

  test('on a site with a database and files, a promotion takes the pages of both and is saved where it lives', async () => {
    const { storage, gateway } = await site();
    const kept = { '@type': 'WebPageElement', '@id': 'k1', componentType: 'BasicDialog', name: 'Kept', openOn: 'button' };
    const files = repository({
      'src/content/pages/news.md': '---\nid: news1\ntitle: News\n---\n\nHello\n',
      'src/data/promotions/k1.json': JSON.stringify({ '@graph': [kept] }),
    });
    const act = async (action, input) => {
      const body = JSON.stringify({ type: 'WebPageElement', action, ...input });
      const options = {
        mayEdit: async () => ({ push: true }),
        gateway,
        repository: files,
        router: withFallback(storage, githubProvider(files)),
      };
      const answer = await handleContent(new Request('https://site.test/api/content/documents', { method: 'POST', body }), {}, {}, options);
      return { status: answer.status, ...(await answer.json()) };
    };
    const { pages, promotions } = await act('list');
    assert.deepEqual([pages.map(({ name }) => name), promotions.map(({ promotion }) => promotion.name)], [['About', 'News'], ['Kept']]);
    const { dateModified: openedAt, ...stored } = promotions[0].promotion;
    assert.equal((await act('publish', { promotion: { ...stored, name: 'Changed' }, openedAt })).status, 200);
    assert.equal(JSON.parse(files.store.get('src/data/promotions/k1.json'))['@graph'][0].name, 'Changed');
    const made = await act('publish', {
      promotion: { ...kept, '@id': undefined, isPartOf: [{ '@id': 'news1' }], openOn: 'exit' },
      openedAt: null,
    });
    assert.deepEqual([made.promotions.map(({ promotion }) => promotion['@id']), made.promotions[0].state], [[made.id, 'k1'], 'published']);
    assert.ok((await gateway.get({ kind: 'visitor' }, { id: made.id })).value);
    const timed = await act('schedule', {
      promotion: made.promotions[1].promotion,
      openedAt: made.promotions[1].promotion.dateModified,
      times: { publishTime: '2099-01-01T08:00:00.000Z' },
    });
    assert.equal(timed.status, 502);

    const upload = { '@type': 'ImageObject', '@id': 'u1abc', creativeWorkStatus: 'Draft', contentUrl: '/media/2026/12/sale-u1abc.webp' };
    await gateway.save(writer, [{ document: upload, openedAt: null }]);
    const last = async (image) => {
      const promotion = (await act('list')).promotions.find((each) => each.promotion['@id'] === 'k1').promotion;
      return act('publish', { promotion: { ...promotion, image }, openedAt: promotion.dateModified });
    };
    const pictured = await last({ contentUrl: '/images/new.webp' });
    assert.deepEqual([pictured.promotions[0].promotion['@id'], pictured.promotions[0].state], ['k1', 'published'], 'published last');
    const held = JSON.parse(files.store.get('src/data/promotions/k1.json'))['@graph'];
    assert.equal(held.find((each) => each['@type'] === 'ImageObject')?.contentUrl, '/images/new.webp');
    await last({ contentUrl: upload.contentUrl });
    assert.ok((await gateway.get({ kind: 'visitor' }, { id: 'u1abc' })).value, 'an uploaded image goes live with it');
  });

  test('a page opens as a document with its status, from the database or from a file with a block that has no data form', async () => {
    const { storage, gateway, ask } = await site();
    const open = async (url, asking = ask) => {
      const answer = await asking('documents', { type: 'WebPage', action: 'open', url });
      return answer.json();
    };
    const about = await open('/about/');
    assert.deepEqual([about.page.name, about.status], ['About', 'published']);
    assert.deepEqual(await open('/none/'), { page: null });
    const byId = await ask('documents', { type: 'WebPage', action: 'open', id: about.page['@id'] });
    assert.deepEqual(await byId.json(), about, 'a page whose address changed is found by its id');
    const gone = await ask('documents', { type: 'WebPage', action: 'open', id: 'gone' });
    assert.deepEqual(await gone.json(), { page: null });
    const stored = (await gateway.get(writer, { url: '/about/' })).value;
    await gateway.save(writer, [{ document: { ...stored, name: 'About us' }, openedAt: stored.dateModified }]);
    const changed = await open('/about/');
    assert.deepEqual([changed.status, changed.shells], ['changed', ['/about/']]);
    await gateway.save(writer, [{ document: { '@type': 'WebPage', '@id': 'p2', name: 'New', url: '/new/' }, openedAt: null }]);
    const draft = await open('/new/');
    assert.deepEqual([draft.status, draft.shells], ['draft', ['/about/']]);

    const files = repository({
      'src/content/pages/news.md': '---\ntitle: News\n---\n\n<div data-block="posts"></div>\n',
      'src/content/pages/draft.md': '---\ntitle: Draft\nstatus: draft\n---\n',
      'src/content/pages/later.md': '---\ntitle: Later\nstatus: scheduled\npublishAt: 2999-01-01T08:00:00Z\n---\n',
    });
    const fromFiles = async (route, body) =>
      handleContent(
        new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) }),
        {},
        {},
        { mayEdit: async () => ({ push: true }), gateway: null, repository: files },
      );
    const news = await open('/news/', fromFiles);
    assert.deepEqual([news.page.text, news.status], ['<div data-block="posts"></div>', 'published']);
    const withFiles = async (route, body) =>
      handleContent(
        new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) }),
        {},
        {},
        { mayEdit: async () => ({ push: true }), gateway, repository: files, router: withFallback(storage, githubProvider(files)) },
      );
    for (const asking of [fromFiles, withFiles]) {
      assert.equal((await open('/draft/', asking)).status, 'draft');
      assert.equal((await open('/later/', asking)).status, 'scheduled');
    }
    assert.equal((await open('/new/', withFiles)).status, 'draft');
    assert.equal(files.commits.length, 0);
  });

  test('a page is saved and published, in the database and on GitHub, with each block the editor does not know', async () => {
    const { gateway, ask } = await site();
    const text = 'Hello\n\n::block{#b1}\n\n<div data-block="a/thing" data-props="{}"></div>';
    const block = { '@type': 'ItemList', '@id': 'b1', componentType: 'FromALaterVersion', itemListElement: [] };
    const stored = (await gateway.get(writer, { url: '/about/' })).value;
    await gateway.save(writer, [
      { document: { ...stored, text }, openedAt: stored.dateModified },
      { document: block, openedAt: null },
    ]);
    const NEWS_BLOCK = ':::block{#b2abc}\n{"@type":"ItemList","componentType":"Accordion","itemListElement":[]}\n:::';
    const files = repository({
      'src/content/pages/news.md': `---\ntitle: News\npath: /news/\n---\n\nHello\n\n<div data-block="posts"></div>\n\n${NEWS_BLOCK}\n\n<div data-block="a/thing" data-props="{}"></div>\n`,
    });
    const onGitHub = (route, body) =>
      handleContent(
        new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) }),
        {},
        {},
        { mayEdit: async () => ({ push: true }), gateway: null, repository: files },
      );
    for (const [url, asking] of [
      ['/about/', ask],
      ['/news/', onGitHub],
    ]) {
      const act = (action, input) => asking('documents', { type: 'WebPage', action, ...input });
      const { page } = await (await act('open', { url })).json();
      const change = { page: { ...page, text: page.text.replace('Hello', 'Hello there') }, openedAt: page.dateModified };
      const saved = await (await act('save', change)).json();
      assert.deepEqual([saved.page.text, saved.status, saved.shells], [change.page.text, 'changed', [url]]);
      assert.equal((await act('save', change)).status, 409, 'saved by someone else since it was opened');
      assert.equal(
        (await act('publish', { id: page['@id'], openedAt: page.dateModified })).status,
        409,
        'the version to publish is the one that was saved',
      );
      const last = { page: { ...saved.page, name: 'New name' }, openedAt: saved.page.dateModified };
      const renamed = await (await act('save', last)).json();
      const published = await (await act('publish', versionOf(renamed))).json();
      assert.deepEqual([published.page.name, published.page.text, published.status], ['New name', change.page.text, 'published']);
      assert.equal((await act('save', { page: { ...block, '@type': 'Person' }, openedAt: null })).status, 422);
    }
    assert.equal((await gateway.get(writer, { id: 'b1' })).value.componentType, 'FromALaterVersion');
    const news = files.store.get('src/content/pages/news.md');
    assert.ok(news.includes(`Hello there\n\n<div data-block="posts"></div>\n\n${NEWS_BLOCK}\n\n:::block`), news);
  });

  test('what someone else saves while a page is saved, published, scheduled or unpublished is never written over', async () => {
    const files = repository({ 'src/content/pages/about.md': '---\nid: n1\ntitle: About\npath: /about/\n---\n\nHello\n' });
    const times = { publishTime: '2099-01-01T08:00:00.000Z' };
    for (const gateway of [(await site()).gateway, gatewayStorage(githubProvider(files))]) {
      const schedule = gateway.schedule ?? gatewaySchedule(githubProvider(files));
      let others = 0;
      const thenSomeoneSaves =
        (operation) =>
        async (...input) => {
          const answer = await operation(...input);
          const { value } = await gateway.get(writer, { url: '/about/' });
          const document = { ...value, text: `${value.text}\n\nFrom someone else ${++others}` };
          assert.ok((await gateway.save(writer, [{ document, openedAt: value.dateModified }])).ok);
          return answer;
        };
      const meanwhile = {
        save: { save: thenSomeoneSaves(gateway.save) },
        publish: { publish: thenSomeoneSaves(gateway.publish) },
        schedule: { schedule: { ...schedule, save: thenSomeoneSaves(schedule.save) } },
        unpublish: { unpublish: thenSomeoneSaves(gateway.unpublish) },
      };
      for (const [action, slow] of Object.entries(meanwhile)) {
        const list = pageList({ ...gateway, schedule });
        const { page } = await list.open({ url: '/about/' });
        const own = { ...page, name: `About ${action}` };
        const version = { page: own, id: page['@id'], openedAt: page.dateModified, times };
        const answer = await pageList({ ...gateway, schedule, ...slow })[action](version);
        assert.equal(answer.page.text, page.text, `${action} answers with the page it was asked about`);
        await assert.rejects(list.save({ page: answer.page, openedAt: answer.page.dateModified }), /Someone else saved/, action);
        const { page: kept } = await list.open({ url: '/about/' });
        assert.match(kept.text, new RegExp(`From someone else ${others}$`));
      }
    }
  });

  test('a page is scheduled and unpublished as it was saved: both times and a redirect in the database, a publish time on GitHub', async () => {
    const { gateway, storage } = await site();
    await gateway.save(writer, [
      { document: { '@type': 'WebPage', '@id': 'p2', name: 'Team', url: '/team/' }, openedAt: null },
      { document: { '@type': 'WebPage', '@id': 'p3', name: 'Hidden', url: '/hidden/' }, openedAt: null },
      { document: { '@type': 'BlogPosting', '@id': 'p4', headline: 'News', url: '/blog/news/' }, openedAt: null },
    ]);
    await gateway.publish(writer, 'p2');
    await gateway.publish(writer, 'p4');
    const files = repository({ 'src/content/pages/news.md': '---\nid: n1\ntitle: News\npath: /news/\n---\n\nHello\n' });
    const router = withFallback(storage, githubProvider(files));
    const act = async (action, input) => {
      const body = JSON.stringify({ type: 'WebPage', action, ...input });
      const request = new Request('https://site.test/api/content/documents', { method: 'POST', body });
      const answer = await handleContent(request, {}, {}, { mayEdit: async () => ({ push: true }), gateway, repository: files, router });
      return { code: answer.status, ...(await answer.json()) };
    };
    const [publishTime, unpublishTime] = ['2099-01-01T08:00:00.000Z', '2099-02-01T08:00:00.000Z'];

    const { page, times } = await act('open', { url: '/about/' });
    assert.deepEqual(times, {});
    const at = (page) => ({ id: page['@id'], openedAt: page.dateModified });
    const version = at(page);
    assert.deepEqual((await act('redirects', version)).pages, [
      { '@type': 'BlogPosting', '@id': 'p4', name: 'News' },
      { '@type': 'WebPage', '@id': 'p2', name: 'Team' },
    ]);
    assert.equal((await act('schedule', { ...version, openedAt: 'older', times: { publishTime } })).code, 409);
    const timed = await act('schedule', { ...version, times: { publishTime, unpublishTime, redirect: 'p2' } });
    assert.deepEqual([timed.status, timed.times], ['published', { id: version.id, publishTime, unpublishTime, redirect: 'p2' }]);
    assert.equal((await act('unpublish', { ...version, openedAt: 'older' })).code, 409);
    const left = await act('unpublish', { ...version, redirect: 'p2' });
    assert.deepEqual([left.status, left.times.publishTime, left.times.unpublishTime], ['scheduled', publishTime, undefined]);
    assert.equal((await act('schedule', { ...at(left.page), times: { publishTime: null } })).status, 'draft');

    const news = (await act('open', { url: '/news/' })).page;
    assert.deepEqual([(await act('redirects', at(news))).pages, files.commits.length], [null, 0]);
    const waits = await act('schedule', { ...at(news), times: { publishTime } });
    assert.deepEqual([waits.status, waits.times], ['published', { id: 'n1', publishTime }]);
    const off = await act('unpublish', at(waits.page));
    assert.deepEqual([off.status, off.times], ['scheduled', { id: 'n1', publishTime }]);
    assert.equal((await act('schedule', { ...at(off.page), times: { publishTime: null } })).status, 'draft');
    assert.match(files.store.get('src/content/pages/news.md'), /status: "?draft/);
  });

  test('a page that is saved with a line for a block of another page gets a copy of it, in the database and on GitHub', async () => {
    const { gateway, ask } = await site();
    const block = {
      '@type': 'ItemList',
      componentType: 'FilledCard',
      name: 'Hours',
      itemListElement: [{ '@type': 'ListItem', name: 'Mon' }],
    };
    const stored = (await gateway.get(writer, { url: '/about/' })).value;
    await gateway.save(writer, [
      { document: { ...stored, text: '::block{#b1abc}' }, openedAt: stored.dateModified },
      { document: { ...block, '@id': 'b1abc' }, openedAt: null },
      { document: { '@type': 'WebPage', '@id': 'p2', name: 'Team', url: '/team/', text: 'Hello' }, openedAt: null },
    ]);
    const section = (id) => `:::block{#${id}}\n${JSON.stringify(block)}\n:::`;
    const fromFiles = async (storage) => {
      const files = repository({
        'src/content/pages/about.md': `---\nid: about\ntitle: About\n---\n\n${section('b1abc')}\n\n${section('b2abc')}\n`,
        'src/drafts/pages/about.md': `---\nid: about\ntitle: About\n---\n\n${section('b1abc')}\n`,
        'src/content/pages/team.md': '---\nid: p2\ntitle: Team\n---\n\nHello\n',
      });
      await storage?.setup();
      return (route, body) =>
        handleContent(
          new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) }),
          {},
          {},
          {
            mayEdit: async () => ({ push: true }),
            gateway: storage ? gatewayStorage(storage) : null,
            repository: files,
            router: storage && withFallback(storage, githubProvider(files)),
          },
        );
    };
    for (const asking of [ask, await fromFiles(), await fromFiles(openStorage(sqliteConnection(':memory:')))]) {
      const act = async (action, input) => (await asking('documents', { type: 'WebPage', action, ...input })).json();
      const before = await act('open', { url: '/about/' });
      const { page } = await act('open', { url: '/team/' });
      const save = (text, openedAt) => act('save', { page: { ...page, text }, openedAt });
      await save('Hello\n\n::block{#b1abc}\n\n::block{#none}', page.dateModified);
      const { page: saved, rows } = await act('open', { url: '/team/' });
      const [, copy] = saved.text.match(/^Hello\n\n::block\{#([^}]+)\}\n\n::block\{#none\}$/);
      assert.notEqual(copy, 'b1abc');
      assert.deepEqual([rows[0]['@id'], rows[0].name, rows[0].itemListElement[0].name], [copy, 'Hours', 'Mon']);
      assert.deepEqual(await act('open', { url: '/about/' }), before);
      const { status, page: published } = await act('publish', versionOf({ page: saved, rows }));
      assert.equal(status, 'published', 'the website shows the copy too');
      if (asking === ask) continue;
      const [fromLive] = blockIdsOf((await save('::block{#b2abc}', published.dateModified)).page);
      assert.notEqual(fromLive, 'b2abc', 'a block that only the website has is copied too');
      assert.deepEqual(await act('open', { url: '/about/' }), before);
    }
  });

  test('a copy of a block keeps its picture when one page is in the database and the other in a file', async () => {
    const cards = (image) => ({
      '@type': 'ItemList',
      componentType: 'FilledCard',
      name: 'Crew',
      itemListElement: [{ '@type': 'ListItem', item: { '@type': 'Thing', name: 'Kim', image } }],
    });
    const inFile = cards({ '@type': 'ImageObject', contentUrl: '/images/file.png', description: 'From the file' });
    const files = repository({
      'src/content/pages/team.md': `---\nid: team\ntitle: Team\n---\n\nHello\n\n:::block{#b1abc}\n${JSON.stringify(inFile)}\n:::\n`,
    });
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const router = withFallback(storage, githubProvider(files));
    const gateway = { ...gatewayStorage(router), schedule: gatewaySchedule(router) };
    await gateway.save(writer, [
      { document: { '@type': 'WebPage', '@id': 'about', name: 'About', url: '/about/', text: 'Hi\n\n::block{#b2abc}' }, openedAt: null },
      { document: { ...cards({ '@id': 'u9abc', description: 'From the database' }), '@id': 'b2abc' }, openedAt: null },
      {
        document: {
          '@type': 'ImageObject',
          '@id': 'u9abc',
          creativeWorkStatus: 'Draft',
          contentUrl: '/media/2026/12/row-u9abc.png',
          width: 800,
          height: 600,
        },
        openedAt: null,
      },
    ]);
    const list = pageList(gateway, { writer });
    const shown = async () => {
      const [about] = await entriesWithRows(gatewayStorage(storage), [], { type: 'WebPage', addressOf: () => '' });
      await about.load();
      return unescape(about.body);
    };
    const add = async (url, id) => {
      const { page } = await list.open({ url });
      const saved = await list.save({ page: { ...page, text: `${page.text}\n\n::block{#${id}}` }, openedAt: page.dateModified });
      return () => list.publish(versionOf(saved));
    };
    const visitorsGet = async (id) => (await gateway.get({ kind: 'visitor' }, { id })).value;
    const [picture] = [...idsIn((await visitorsGet('b1abc')).itemListElement)].filter((id) => id !== 'b1abc');
    const before = await visitorsGet(picture);
    const publishTeam = await add('/team/', 'b2abc');
    assert.equal(await visitorsGet('u9abc'), null);
    await publishTeam();
    assert.ok(await visitorsGet('u9abc'), 'the uploaded picture goes live with the file that shows it');
    assert.match(files.store.get('src/content/pages/team.md'), /file\.png.*From the file.*row-u9abc\.png.*From the database/s);
    const publishAbout = await add('/about/', 'b1abc');
    assert.deepEqual(await visitorsGet(picture), before, 'the website still shows the picture where the block came from');
    await publishAbout();
    assert.match(await shown(), /row-u9abc\.png.*From the database.*file\.png.*From the file/s);
  });

  test('a page is saved as a page only', async () => {
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const gateway = gatewayStorage(storage);
    const [list] = (await gateway.save(writer, [{ document: { '@type': 'ItemList', '@id': 'l9', name: 'Prices' }, openedAt: null }])).value;
    const page = { '@type': 'WebPage', '@id': 'l9', url: '/l9/', name: 'Prices', text: 'Hi' };
    await assert.rejects(pageList(gateway, { writer }).save({ page, openedAt: list.dateModified }), /not a page or a post/);
    assert.deepEqual((await gateway.get(writer, { id: 'l9' })).value, list);
  });

  test('a post is saved with another image, its own alt text and another date, wherever the post and the image are kept', async () => {
    const LIBRARY = { '@type': 'ImageObject', '@id': 'u9abc', contentUrl: '/media/2026/12/row-u9abc.png', description: 'A row' };
    const post = '---\nid: p9\ntitle: News\ndate: "2026-12-01"\nimage: /images/old.png\nimageAlt: Old\n---\n\nHello\n';
    const other = '---\nid: p8\ntitle: Other\ndate: "2026-12-01"\nimage: /images/file.png\n---\n\nHi\n';
    const made = async ({ database, inFile }) => {
      const files = repository({ 'src/content/blog/other.md': other, ...(inFile ? { 'src/content/blog/news.md': post } : {}) });
      const storage = database ? openStorage(sqliteConnection(':memory:')) : undefined;
      await storage?.setup();
      const router = database ? withFallback(storage, githubProvider(files)) : githubProvider(files);
      const gateway = { ...gatewayStorage(router), schedule: gatewaySchedule(router) };
      if (database) await gateway.save(writer, [{ document: { ...LIBRARY, creativeWorkStatus: 'Draft' }, openedAt: null }]);
      const document = { '@type': 'BlogPosting', '@id': 'p9', name: 'News', url: '/news/', text: 'Hello', datePublished: '2026-12-01' };
      if (!inFile) await gateway.save(writer, [{ document, openedAt: null }]);
      const holder = inFile ? gateway : gatewayStorage(storage);
      return { gateway, files, holder, list: pageList(gateway, { writer }) };
    };
    for (const where of [
      { database: true, inFile: false },
      { database: true, inFile: true },
      { database: false, inFile: true },
    ]) {
      const { gateway, files, holder, list } = await made(where);
      const change = async (fields) => {
        const { page } = await list.open({ url: '/news/' });
        await list.save({ page: { ...page, ...fields(page) }, openedAt: page.dateModified });
        const saved = await list.open({ url: '/news/' });
        await list.publish({ id: 'p9', openedAt: saved.page.dateModified });
        const live = (await gateway.get({ kind: 'visitor' }, { id: 'p9' })).value;
        const record = (await holder.get({ kind: 'visitor' }, { id: live.image['@id'] })).value;
        const { contentUrl, description, decorative } = filledImage(live.image, record);
        assert.deepEqual(saved.rows.find((row) => row['@id'] === saved.page.image['@id'])?.contentUrl, contentUrl);
        return [live.datePublished, contentUrl, description || undefined, decorative];
      };
      const cropNow = async () => (await gateway.get({ kind: 'visitor' }, { id: 'p9' })).value.image.crop;
      const own = { contentUrl: '/images/file.png', description: 'For this post' };
      assert.deepEqual(await change(() => ({ image: own, datePublished: '2026-12-24' })), [
        '2026-12-24',
        '/images/file.png',
        'For this post',
        undefined,
      ]);
      const use = (fields) => (page) => ({ image: { ...page.image, ...fields } });
      assert.equal((await change(use({ description: 'Another text' })))[2], 'Another text');
      assert.equal((await change(use({ description: '' })))[2], undefined);
      assert.equal((await change(use({ decorative: true })))[3], true);
      assert.ok(!(await change(use({ decorative: false })))[3]);
      const crop = [0.1, 0.05, 0.8, 0.75];
      await change(use({ crop }));
      assert.deepEqual(await cropNow(), crop);
      await change(use({ description: 'With a crop' }));
      assert.deepEqual(await cropNow(), crop, 'another change keeps the crop');
      await change(use({ crop: undefined }));
      assert.equal(await cropNow(), undefined);
      await change(use({ crop }));
      const fresh = { contentUrl: '/images/new.png', description: 'New here', decorative: false };
      assert.deepEqual((await change(() => ({ image: fresh }))).slice(1), ['/images/new.png', 'New here', undefined]);
      assert.equal(await cropNow(), undefined, 'another image has no crop');
      assert.deepEqual((await change(() => ({ image: { contentUrl: '/images/library.png' } }))).slice(1), [
        '/images/library.png',
        undefined,
        undefined,
      ]);
      assert.ok(!files.store.get('src/content/blog/news.md')?.includes('imageAlt'));
      if (where.database) {
        const [, address, alt] = await change(() => ({ image: { contentUrl: LIBRARY.contentUrl } }));
        assert.deepEqual([address, alt], [LIBRARY.contentUrl, undefined]);
        assert.equal((await change(use({ description: 'A row', decorative: false })))[2], 'A row');
      }
      assert.ok(!files.store.get('src/content/blog/other.md').includes('For this post'));
    }
  });

  test('a promotion gets the alt text of the image chosen for it, and keeps it when the image’s own text changes', async () => {
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const gateway = { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
    const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/media/a.png', description: 'A row' };
    const line = { '@type': 'ImageObject', '@id': 'line', contentUrl: '/media/b.png', description: 'A line', decorative: true };
    await gateway.save(
      writer,
      [photo, line].map((document) => ({ document, openedAt: null })),
    );
    const { save } = promotionList(gateway, { writer });
    const saved = async (promotion, openedAt = null) => {
      const { id, promotions } = await save({ promotion, openedAt });
      return promotions.find((each) => each.promotion['@id'] === id).promotion;
    };
    const made = await saved({ componentType: 'StandardBottomSheet', name: 'Sale', image: { contentUrl: photo.contentUrl } });
    assert.equal(made.image.description, 'A row');
    const { dateModified } = (await gateway.get(writer, { id: 'photo' })).value;
    await gateway.save(writer, [{ document: { ...photo, description: 'Changed' }, openedAt: dateModified }]);
    const renamed = await saved({ ...made, name: 'Big sale' }, made.dateModified);
    assert.deepEqual([renamed.name, renamed.image.description], ['Big sale', 'A row']);
    const image = (description) => ({ contentUrl: photo.contentUrl, description });
    const described = await saved({ ...renamed, image: image('The sale') }, renamed.dateModified);
    const cleared = await saved({ ...described, image: image('') }, described.dateModified);
    assert.deepEqual([described.image.description, cleared.image.description], ['The sale', undefined]);
    const other = await saved({ ...cleared, image: { contentUrl: line.contentUrl } }, cleared.dateModified);
    assert.deepEqual([other.image.description, other.image.decorative], [undefined, true]);
  });

  test('on GitHub, two posts with the same image each keep their own alt text', async () => {
    const post = (id, alt) => `---\nid: ${id}\ntitle: ${id}\ndate: "2026-12-01"\nimage: /images/a.png\n${alt}---\n\nHello\n`;
    const files = repository({
      'src/content/blog/first.md': post('first', 'imageAlt: Mine\n'),
      'src/content/blog/last.md': post('last', 'imageAlt: Theirs\n'),
    });
    const provider = githubProvider(files);
    const list = pageList({ ...gatewayStorage(provider), schedule: gatewaySchedule(provider) }, { writer });
    const shown = async (name) => {
      const { page } = await list.open({ url: `/${name}/` });
      const { description, decorative } = page.image;
      return { page, alt: [description || undefined, decorative || undefined] };
    };
    assert.deepEqual((await shown('first')).alt, ['Mine', undefined]);
    for (const [description, decorative] of [
      ['Theirs', false],
      ['', false],
      ['', true],
      ['', false],
      ['Mine', false],
    ]) {
      const { page } = await shown('first');
      await list.save({ page: { ...page, image: { ...page.image, description, decorative } }, openedAt: page.dateModified });
      const expected = [description || undefined, decorative || undefined];
      assert.deepEqual((await shown('first')).alt, expected);
      const [, alt] = files.store.get('src/drafts/blog/first.md')?.match(/^imageAlt: (.*)$/m) ?? [];
      if (files.store.has('src/drafts/blog/first.md')) assert.equal(alt, expected[0]);
    }
    assert.deepEqual((await shown('last')).alt, ['Theirs', undefined]);
  });

  test('on GitHub, a post keeps its own alt text when another post with its image was saved meanwhile', async () => {
    const post = (id) => `---\nid: ${id}\ntitle: ${id}\ndate: "2026-12-01"\nimage: /images/a.png\nimageAlt: Mine\n---\n\nHello\n`;
    const files = repository({ 'src/content/blog/first.md': post('first'), 'src/content/blog/last.md': post('last') });
    const provider = githubProvider(files);
    const list = pageList({ ...gatewayStorage(provider), schedule: gatewaySchedule(provider) }, { writer });
    const [first, last] = await Promise.all(['first', 'last'].map((name) => list.open({ url: `/${name}/` })));
    const image = { ...last.page.image, description: 'Theirs', decorative: false };
    await list.save({ page: { ...last.page, image }, openedAt: last.page.dateModified });
    await list.save({ page: { ...first.page, name: 'New' }, openedAt: first.page.dateModified });
    assert.match(files.store.get('src/drafts/blog/first.md'), /^imageAlt: Mine$/m);
    assert.match(files.store.get('src/drafts/blog/last.md'), /^imageAlt: Theirs$/m);
  });

  test('on GitHub, a post keeps its own alt text when an app saves only its name after another post with its image was saved', async () => {
    const post = (id) => `---\nid: ${id}\ntitle: ${id}\ndate: "2026-12-01"\nimage: /images/a.png\nimageAlt: Mine\n---\n\nHello\n`;
    const files = repository({ 'src/content/blog/first.md': post('first'), 'src/content/blog/last.md': post('last') });
    const provider = githubProvider(files);
    const gateway = { ...gatewayStorage(provider), schedule: gatewaySchedule(provider) };
    const { value: first } = await gateway.get(writer, { id: 'first' });
    const list = pageList(gateway, { writer });
    const { page } = await list.open({ url: '/last/' });
    await list.save({ page: { ...page, image: { ...page.image, description: 'Theirs', decorative: false } }, openedAt: page.dateModified });
    const app = { kind: 'app', id: 'p', permissions: [{ contract: 'storage', type: 'BlogPosting', operations: ['get', 'list', 'save'] }] };
    const { ok } = await gateway.save(app, [{ document: { ...first, name: 'New' }, openedAt: first.dateModified }]);
    assert.equal(ok, true);
    assert.match(files.store.get('src/drafts/blog/first.md'), /^imageAlt: Mine$/m);
  });

  test('on GitHub, an undo after a save brings back a post’s image and its alt text', async () => {
    const source = '---\nid: first\ntitle: First\ndate: "2026-12-01"\nimage: /images/a.png\nimageAlt: Mine\n---\n\nHello\n';
    const alt = { description: 'Mine', decorative: false };
    for (const change of [
      { description: 'Other' },
      { decorative: true },
      { '@id': undefined, contentUrl: '/images/b.png', description: 'B' },
    ]) {
      const files = repository({ 'src/content/blog/first.md': source });
      const provider = githubProvider(files);
      const list = pageList({ ...gatewayStorage(provider), schedule: gatewaySchedule(provider) }, { writer });
      const { page, rows } = await list.open({ url: '/first/' });
      const changed = await list.save({ page: { ...page, image: { ...page.image, ...alt, ...change } }, openedAt: page.dateModified });
      const image = wholeImage(
        page.image,
        rows.find((row) => row['@id'] === page.image['@id']),
      );
      await list.save({ page: { ...changed.page, image }, openedAt: changed.page.dateModified });
      const saved = files.store.get('src/drafts/blog/first.md') ?? files.store.get('src/content/blog/first.md');
      assert.deepEqual(saved.match(/^image.*$/gm), ['image: /images/a.png', 'imageAlt: Mine']);
    }
  });

  test('in a database, an undo of a saved change brings back a post’s own alt text, or that it has none', async () => {
    for (const own of [{ description: 'Own' }, {}]) {
      const storage = openStorage(sqliteConnection(':memory:'));
      await storage.setup();
      const gateway = { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
      const record = {
        '@type': 'ImageObject',
        '@id': 'u9abc',
        contentUrl: '/media/a.png',
        description: 'Library',
        creativeWorkStatus: 'Draft',
      };
      const post = { '@type': 'BlogPosting', '@id': 'p9', name: 'News', url: '/news/', text: 'Hello', image: { '@id': 'u9abc', ...own } };
      await gateway.save(
        writer,
        [record, post].map((document) => ({ document, openedAt: null })),
      );
      const list = pageList(gateway, { writer });
      const { page } = await list.open({ url: '/news/' });
      for (const change of [{ description: 'Other' }, { description: 'Other', decorative: true }]) {
        const changed = await list.save({
          page: { ...page, image: { ...page.image, ...change } },
          openedAt: (await list.open({ url: '/news/' })).page.dateModified,
        });
        assert.equal(changed.page.image.description, 'Other');
        const undone = await list.save({
          page: { ...changed.page, image: wholeImage(page.image, record) },
          openedAt: changed.page.dateModified,
        });
        assert.deepEqual(undone.page.image, { '@id': 'u9abc', ...own });
      }
    }
  });

  test('a page is saved with the blocks made for it, a repeated block as a copy, and a removed block when it is put back', async () => {
    const card = (id, name) => ({
      '@type': 'ItemList',
      '@id': id,
      componentType: 'FilledCard',
      itemListElement: [
        { '@type': 'ListItem', '@id': `${id}-1`, position: 1, item: { '@type': 'Thing', name, image: { '@id': 'photo' } } },
      ],
    });
    const photo = { '@type': 'ImageObject', '@id': 'photo', contentUrl: '/images/a.png' };
    const document = { '@type': 'WebPage', '@id': 'about', name: 'About', url: '/about/', text: 'Hello\n\n::block{#first}' };
    const database = async () => {
      const storage = openStorage(sqliteConnection(':memory:'));
      await storage.setup();
      return storage;
    };
    const [rows, files, filesOfBoth] = [await database(), githubProvider(repository({})), githubProvider(repository({}))];
    for (const [provider, home, inFiles] of [
      [rows, rows, false],
      [files, files, true],
      [withFallback(await database(), filesOfBoth), filesOfBoth, true],
    ]) {
      const gateway = { ...gatewayStorage(provider), schedule: gatewaySchedule(provider) };
      const made = await gatewayStorage(home).save(
        writer,
        [document, card('first', 'First'), photo].map((each) => ({ document: each, openedAt: null })),
      );
      assert.ok(made.ok, made.error?.message);
      const list = pageList(gateway, { writer });
      const opened = await list.open({ url: '/about/' });
      const change = async (text, made) => {
        const { page } = await list.open({ url: '/about/' });
        await list.save({ page: { ...page, text }, rows: made, openedAt: page.dateModified });
        const { page: saved, rows } = await list.open({ url: '/about/' });
        const row = (id) => rows.find((each) => each['@id'] === id);
        const ids = blockIdsOf(saved);
        return { ids, entries: ids.map((id) => row(id)?.itemListElement?.[0]), photos: rows.filter(({ contentUrl }) => contentUrl).length };
      };
      const names = ({ entries }) => entries.map((entry) => entry?.item.name);
      const first = '::block{#first}';
      const twice = await change(`Hello\n\n${first}\n\n${first}`);
      assert.deepEqual(names(twice), ['First', 'First']);
      assert.equal(twice.ids[0], 'first');
      assert.notEqual(twice.ids[1], 'first');
      assert.notEqual(twice.entries[0]['@id'], twice.entries[1]['@id']);

      const added = await change(`${first}\n\n::block{#second}`, [card('second', 'Second')]);
      assert.deepEqual(
        [added.ids, names(added)],
        [
          ['first', 'second'],
          ['First', 'Second'],
        ],
      );
      const kept = await change(first, [card('unused', 'Unused')]);
      assert.deepEqual([kept.ids, names(kept)], [['first'], ['First']]);
      assert.equal((await gateway.get(writer, { id: 'unused' })).value, null);

      const panel = { '@type': 'WebPageElement', '@id': 'panel', text: '::block{#inner}' };
      const nest = () => change(`${first}\n\n::block{#panel}`, [panel, card('inner', 'Inner')]);
      if (inFiles) await assert.rejects(nest, /inner is not on a page/);
      else assert.deepEqual((await nest()).ids, ['first', 'panel']);
      assert.equal(!(await gateway.get(writer, { id: 'inner' })).value, inFiles);

      const pictured = card('pictured', 'Pictured');
      const shown = (contentUrl) => ({ '@type': 'ImageObject', contentUrl, description: 'A cat' });
      pictured.itemListElement[0].item.image = shown('/images/a.png');
      pictured.itemListElement.push({ '@type': 'ListItem', '@id': 'pictured-2', position: 2, item: shown('/images/b.png') });
      await change(`${first}\n\n::block{#pictured}`, [pictured]);
      const { rows: kept2 } = await list.open({ url: '/about/' });
      const recordAt = (contentUrl) => kept2.filter((row) => row.contentUrl === contentUrl);
      const entries = kept2.find((row) => row['@id'] === 'pictured').itemListElement;
      assert.deepEqual(recordAt('/images/a.png').length, 1, 'an image the site has keeps its one record');
      assert.deepEqual(entries[0].item.image, { '@id': recordAt('/images/a.png')[0]['@id'], description: 'A cat' });
      assert.equal(entries[1].item['@id'], recordAt('/images/b.png')[0]['@id']);
      assert.equal(entries[1].item.contentUrl, undefined);

      const featured = card('featured', 'Featured');
      featured.itemListElement[0].item.image = shown('/images/c.png');
      const { page: before } = await list.open({ url: '/about/' });
      const both = { ...before, image: { contentUrl: '/images/c.png', description: 'A cat' }, text: `${first}\n\n::block{#featured}` };
      await list.save({ page: both, rows: [featured], openedAt: before.dateModified });
      const { page: saved3, rows: kept3 } = await list.open({ url: '/about/' });
      const { image, ...imageless } = saved3;
      const block = kept3.find((row) => row['@id'] === 'featured');
      assert.equal(image['@id'], block.itemListElement[0].item.image['@id'], 'a new image the page and a new block share has one record');
      await list.save({ page: { ...imageless, text: first }, openedAt: saved3.dateModified });

      const person = { '@type': 'Person', '@id': 'someone', blockType: 'a', role: 'admin' };
      await assert.rejects(change(`${first}\n\n::block{#someone}`, [person]), /not a block/);

      await change('Hello');
      const back = await change(`Hello\n\n${first}`, opened.rows);
      assert.deepEqual([back.ids, names(back)], [['first'], ['First']]);
      assert.equal(back.photos, 1, 'with its picture');

      await change('Hello');
      const other = { ...document, '@id': 'other', url: '/other/', text: first };
      await list.save({ page: other, rows: opened.rows, openedAt: null });
      const [taken] = blockIdsOf((await gateway.get(writer, { id: 'other' })).value);
      assert.equal(taken === 'first', inFiles, "a block another page removed is still not this one's");
      if (inFiles) continue;

      await list.save({ page: { ...document, text: first }, openedAt: (await list.open({ url: '/about/' })).page.dateModified });
      await change('Hello');
      const third = { ...document, '@id': 'third', url: '/third/', text: first };
      await gateway.save(writer, [{ document: third, openedAt: null }]);
      await gateway.publish(writer, 'third');
      const { dateModified } = (await gateway.get(writer, { id: 'third' })).value;
      await gateway.save(writer, [{ document: { ...third, text: 'Hello' }, openedAt: dateModified }]);
      await gateway.archive(writer, 'third');
      const copied = await change(first);
      assert.deepEqual(names(copied), ['First']);
      assert.notEqual(copied.ids[0], 'first', 'a block an archived page still has stays there');
      assert.notEqual((await gateway.get(writer, { id: copied.ids[0] })).value.creativeWorkStatus, 'Archived');

      const lost = { ...gateway, history: async () => ({ ok: true, value: [{ data: null }] }) };
      const about = (await list.open({ url: '/about/' })).page;
      await pageList(lost, { writer }).save({ page: { ...about, text: first }, openedAt: about.dateModified });
    }
  });

  test('a page is saved with a changed block, unless someone else changed the block first', async () => {
    const entry = (name) => ({ '@type': 'ListItem', '@id': 'first-1', position: 1, item: { '@type': 'Thing', name } });
    const first = { '@type': 'ItemList', '@id': 'first', componentType: 'FilledCard', itemListElement: [entry('First')] };
    const document = { '@type': 'WebPage', '@id': 'about', name: 'About', url: '/about/', text: 'Hello\n\n::block{#first}' };
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    for (const provider of [storage, githubProvider(repository({}))]) {
      const inFiles = provider !== storage;
      const gateway = { ...gatewayStorage(provider), schedule: gatewaySchedule(provider) };
      const made = await gateway.save(
        writer,
        [document, first].map((each) => ({ document: each, openedAt: null })),
      );
      assert.ok(made.ok, made.error?.message);
      const list = pageList(gateway, { writer });
      const rowIn = ({ rows }, id = 'first') => rows.find((each) => each['@id'] === id);
      const changed = (row, change) => ({ ...row, ...change });
      const save = ({ page }, row, text = page.text) => list.save({ page: { ...page, text }, rows: [row], openedAt: page.dateModified });
      const published = (version) => list.publish(versionOf(version));

      const opened = await published(await list.open({ url: '/about/' }));
      assert.equal(opened.status, 'published');
      const saved = await save(opened, changed(rowIn(opened), { componentType: 'OutlinedCard' }));
      assert.equal(saved.status, 'changed');
      assert.equal(rowIn(saved).componentType, 'OutlinedCard', 'the answer has the block as it is saved');
      assert.deepEqual(rowIn(saved).itemListElement, [entry('First')]);
      assert.deepEqual(rowIn(await list.open({ url: '/about/' })), rowIn(saved));
      if (!inFiles) assert.equal((await gateway.history(writer, 'first')).value.length, 2);

      const live = await published(saved);
      assert.equal(live.status, 'published');
      const again = await save(live, changed(rowIn(live), { columnSpan: 2 }));
      assert.equal(rowIn(again).columnSpan, 2);
      await assert.rejects(save({ page: again.page }, changed(rowIn(live), { columnSpan: 3 })), /Someone else saved/);
      assert.equal(rowIn(await list.open({ url: '/about/' })).columnSpan, 2);
      await assert.rejects(published(live), /Someone else saved/, 'a change of a block is not published unseen');

      const { page: typed, openedAt, blocks } = { page: { ...live.page, text: `${document.text}\n\nMore` }, ...versionOf(live) };
      await assert.rejects(list.save({ page: typed, openedAt, blocks }), /Someone else saved/, 'nor after a save of only the text');
      await assert.rejects(save(again, changed(rowIn(again), { '@type': 'WebPage', blockType: 'x/y' })), /not a block/);
      if (!inFiles) {
        const bare = { '@type': 'WebPageElement', '@id': 'bare', blockType: 'x/y' };
        const holder = { ...first, '@id': 'holder', text: '::block{#bare}' };
        const placed = { ...document, '@id': 'team', url: '/team/', text: '::block{#holder}' };
        await gateway.save(
          writer,
          [placed, holder, bare].map((each) => ({ document: each, openedAt: null })),
        );
        const team = await list.open({ url: '/team/' });
        const inside = (await gateway.get(writer, { id: 'bare' })).value;
        await save(team, changed(inside, { '@type': 'ItemList', itemListElement: [entry('First')] }));
        assert.equal((await gateway.get(writer, { id: 'bare' })).value['@type'], 'ItemList', 'a block becomes a list with its first entry');
        await assert.rejects(
          save(team, changed(inside, { name: 'Late' })),
          /Someone else saved/,
          'nor is a block inside a block overwritten',
        );
      }

      const taken = await list.save({ page: { ...again.page, text: 'Hello' }, openedAt: again.page.dateModified });
      const stale = await save(taken, changed(rowIn(live), { columnSpan: 4 }), document.text);
      const [copyId] = blockIdsOf(stale.page);
      assert.equal(rowIn(stale, copyId).columnSpan, 4, 'a block put back with other content keeps that content');
      if (!inFiles) assert.notEqual(copyId, 'first', 'and never takes the place of what is saved');

      const gone = await published(await list.save({ page: { ...stale.page, text: 'Hello' }, openedAt: stale.page.dateModified }));
      const back = await save(gone, changed(rowIn(again), { columnSpan: 5 }), document.text);
      assert.equal(rowIn(back, blockIdsOf(back.page)[0]).columnSpan, 5);
      if (!inFiles) assert.equal((await gateway.get(writer, { id: 'first' })).value.columnSpan, 2, 'an archived block stays as it was');
    }
  });

  test('a block that only the live version of a page file has stays its own, and another page gets a copy', async () => {
    const database = openStorage(sqliteConnection(':memory:'));
    await database.setup();
    const files = githubProvider(repository({}));
    const provider = withFallback(database, files);
    const gateway = { ...gatewayStorage(provider), schedule: gatewaySchedule(provider) };
    const list = pageList(gateway, { writer });
    const page = (id, text) => ({ '@type': 'WebPage', '@id': id, name: id, url: `/${id}/`, text });
    const offer = { '@type': 'ItemList', '@id': 'offer', componentType: 'FilledCard', itemListElement: [] };
    const store = (storage, documents) =>
      storage.save(
        writer,
        documents.map((document) => ({ document, openedAt: null })),
      );
    await store(files, [page('about', '::block{#offer}'), offer]);
    await store(database, [page('team', 'Team')]);
    await gateway.publish(writer, 'about');
    const { rows } = await list.open({ id: 'about' });
    const change = async (id, text) => {
      const { dateModified } = (await list.open({ id })).page;
      const saved = await list.save({ page: { ...page(id, text), dateModified }, rows, openedAt: dateModified });
      return blockIdsOf(saved.page);
    };
    await change('about', 'Hello');
    const [copy] = await change('team', '::block{#offer}');
    assert.notEqual(copy, 'offer');
    assert.ok((await gateway.get(writer, { id: copy })).value);
    assert.ok((await gateway.get({ kind: 'visitor' }, { id: 'offer' })).value);
    assert.deepEqual(await change('about', '::block{#offer}'), ['offer']);
    assert.ok((await gateway.get(writer, { id: 'offer' })).value);
  });

  test('on GitHub, a page does not get a line for the block of an archived page', async () => {
    const files = repository({
      'src/content/pages/about.md': '---\nid: about\ntitle: About\n---\n\nHello\n',
      'src/content/pages/team.md': `---\nid: team\ntitle: Team\n---\n\n:::block{#b1abc}\n{"@type":"ItemList","componentType":"FilledCard","itemListElement":[]}\n:::\n`,
    });
    const provider = githubProvider(files);
    const gateway = { ...gatewayStorage(provider), schedule: gatewaySchedule(provider) };
    await gateway.archive(writer, 'team');
    const list = pageList(gateway, { writer });
    const { page } = await list.open({ url: '/about/' });
    const save = (text) => list.save({ page: { ...page, text }, openedAt: page.dateModified });
    await assert.rejects(save('Hello\n\n::block{#b1abc}'), /b1abc/);
    assert.match((await save('Hello\n\n::block{#none}')).page.text, /#none/);
  });

  test('a save sets up an empty database before it writes, and keeps what is there', async () => {
    const env = { CONTENT: d1() };
    const { db } = env.CONTENT;
    const save = async (name) => {
      const request = new Request('https://site.test/api/content/save', {
        method: 'POST',
        body: JSON.stringify({
          changes: [{ path: `src/content/pages/${name}.md`, content: `---\ntitle: ${name}\npath: /${name}/\n---\n`, oid: null }],
        }),
      });
      const answer = await handleContent(request, env, {}, { mayEdit: async () => ({ push: true }), router: null });
      return (await answer.json()).saved;
    };
    assert.equal(Object.keys(await save('first')).length, 1);
    db.exec("UPDATE rows SET data = json_set(data, '$.name', 'Harbor') WHERE id = 'site'");
    assert.equal(Object.keys(await save('second')).length, 1);
    assert.equal(db.prepare("SELECT json_extract(data, '$.name') AS name FROM rows WHERE id = 'site'").get().name, 'Harbor');
  });

  const filled = () => {
    const env = { CONTENT: d1() };
    const ask = async (route, body) => {
      const request = new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) });
      return (await handleContent(request, env, {}, { mayEdit: async () => ({ push: true }), router: null })).json();
    };
    const otherIsolate = () => setUpContent({ CONTENT: { ...env.CONTENT } });
    return { env, db: env.CONTENT.db, ask, otherIsolate };
  };

  test('the colors are filled once, and a saved color is the live one', async () => {
    const { env, db, ask, otherIsolate } = filled();
    const live = () =>
      db.prepare("SELECT json_extract(published, '$.colors.light.primary') AS color FROM rows WHERE type = 'ColorScheme'").get().color;
    await setUpContent(env);
    assert.equal(db.prepare("SELECT json_extract(published, '$.name') AS name FROM rows WHERE id = 'menu'").get().name, 'Main menu');
    const [file] = (await ask('get', { paths: ['src/data/colors.json'] })).files;
    const colors = JSON.parse(file.text);
    assert.equal(live(), colors.light.primary);
    colors.light.primary = '#7a0000';
    const answer = await ask('save', { changes: [{ path: file.path, content: JSON.stringify(colors), oid: file.oid }] });
    assert.deepEqual(answer.git, []);
    assert.equal(answer.saved[file.path], (await ask('get', { paths: [file.path] })).files[0].oid);
    await otherIsolate();
    assert.equal(live(), '#7a0000');
    assert.ok(
      db.prepare('SELECT tag FROM purges WHERE tag = ?').get(PAGES_TAG),
      'the host was asked to clear every page, and the refusal kept',
    );
    db.exec(
      "UPDATE rows SET data = json_remove(data, '$.colors'), published = json_remove(published, '$.colors') WHERE type = 'ColorScheme'",
    );
    await otherIsolate();
    assert.equal(live(), null);
  });

  test('the cookie list is filled once, and one that was emptied stays empty', async (t) => {
    globalThis.moCookieFiles = { '/src/data/cookie-list/a1b2.json': { name: '_ga' } };
    t.after(() => delete globalThis.moCookieFiles);
    const { env, db, otherIsolate } = filled();
    await setUpContent(env);
    const list = () => db.prepare("SELECT published FROM rows WHERE id = 'cookieList'").get().published;
    assert.deepEqual(
      JSON.parse(list()).itemListElement.map((c) => c.name),
      ['_ga'],
    );
    db.exec("UPDATE rows SET published = json_set(published, '$.itemListElement', json('[]')), data = published WHERE id = 'cookieList'");
    const emptied = list();
    await otherIsolate();
    assert.equal(list(), emptied);
  });

  test('a cookie saved from an old copy of the list is a conflict, and the newer one stays', async () => {
    const { ask } = filled();
    const path = 'src/data/cookie-list/c3d4.json';
    const saved = await ask('save', { changes: [{ path, content: '{ "name": "_ga" }', oid: null }] });
    await ask('save', { changes: [{ path, content: '{ "name": "_gid" }', oid: saved.saved[path] }] });
    const stale = await ask('save', { changes: [{ path, content: '{ "name": "_gat" }', oid: saved.saved[path] }] });
    assert.equal(stale.conflict, 'changed');
    const [file] = (await ask('get', { paths: [path] })).files;
    assert.equal(JSON.parse(file.text).name, '_gid');
  });

  test('the footer is filled once, keeps its blocks on a save, and an archived one is not filled again', async () => {
    const { env, db, ask, otherIsolate } = filled();
    const path = 'src/data/footer.json';
    const live = () => JSON.parse(db.prepare("SELECT published FROM rows WHERE id = 'footer'").get().published).text;
    const [file] = (await ask('get', { paths: [path] })).files;
    const before = live();
    assert.match(before, /::block\{#/);
    const content = JSON.stringify({ text: JSON.parse(file.text).text.replace('## Explore', '## Look around') });
    const answer = await ask('save', { changes: [{ path, content, oid: file.oid }] });
    assert.equal(answer.saved[path], (await ask('get', { paths: [path] })).files[0].oid);
    await otherIsolate();
    assert.equal(live(), before.replace('## Explore', '## Look around'));
    db.exec("UPDATE rows SET data = json_remove(data, '$.text'), published = json_remove(published, '$.text') WHERE id = 'footer'");
    const unknown = await ask('save', {
      changes: [{ path, content: JSON.stringify({ text: '<div data-block="map"></div>' }), oid: null }],
    });
    assert.deepEqual(unknown.git, [path]);
    db.exec(
      "UPDATE rows SET status = 'Archived', data = json_set(json_remove(data, '$.text'), '$.creativeWorkStatus', 'Archived'), published = json_remove(published, '$.text') WHERE id = 'footer'",
    );
    await otherIsolate();
    assert.equal(live(), undefined);
  });

  test('only someone who may edit gets an answer', async () => {
    const { ask } = await site();
    assert.equal((await ask('list', {}, null)).status, 401);
    assert.equal((await ask('list', {}, { push: false })).status, 403);
  });

  test('a save answers the new id of each file, and clears the cache of what it published', async () => {
    const published = [];
    const { ask } = await site(published);
    const { files, token } = await (await ask('list', {})).json();
    assert.deepEqual(
      files.map((file) => file.path),
      ['src/content/pages/about.md'],
    );
    assert.equal((await (await ask('head')).json()).token, token);
    const [file] = files;
    const answer = await (
      await ask('save', { changes: [{ path: file.path, content: file.text.replace('Hello', 'Hi'), oid: file.oid }] })
    ).json();
    assert.deepEqual(Object.keys(answer.saved), [file.path]);
    assert.notEqual(answer.saved[file.path], file.oid);
    assert.deepEqual(answer.git, []);
    assert.ok(published.length >= 1);
    const stale = await ask('save', { changes: [{ path: file.path, content: 'x', oid: file.oid }] });
    assert.equal(stale.status, 409);
    assert.deepEqual(await stale.json(), { conflict: 'changed' });
  });

  test('a path the database does not hold, and a new page it cannot hold, are left to git', async () => {
    const { ask } = await site();
    const oid = '0123456789012345678901234567890123456789';
    const answer = await (
      await ask('save', {
        changes: [
          { path: 'src/content/pages/in-git.md', content: 'x', oid },
          { path: 'src/content/pages/news.md', content: '---\ntitle: News\n---\n<div data-block="posts"></div>\n', oid: null },
        ],
      })
    ).json();
    assert.deepEqual(answer, { saved: {}, git: ['src/content/pages/in-git.md', 'src/content/pages/news.md'] });
  });

  test('uploaded files go live with the page that uses them when the page is kept as a file, and only once it is saved and on the site', async () => {
    const env = { CONTENT: d1() };
    const storage = openStorage(d1Connection(env.CONTENT));
    await storage.setup();
    const image = (id) => ({ '@type': 'ImageObject', '@id': id, creativeWorkStatus: 'Draft', contentUrl: `/media/2026/12/pier-${id}.jpg` });
    const ids = ['k3p9x', 'b2c3d'];
    await storage.save(
      writer,
      ids.map((id) => ({ document: image(id), openedAt: null })),
    );
    const cleared = [];
    const { prepare } = env.CONTENT;
    env.CONTENT.prepare = (sql) => (/INTO purges/.test(sql) && cleared.push(sql), prepare(sql));
    const live = async () => (await Promise.all(ids.map((id) => storage.get({ kind: 'visitor' }, { id })))).filter(Boolean).length;
    let conflicts;
    const router = {
      saveText: async (_message, changes) => (conflicts ? { conflicts } : { commit: COMMIT, saved: { [changes[0].path]: NEW } }),
    };
    const text = (status) => `---\ntitle: *Pier\n${status}---\n\n${ids.map((id) => `![](${image(id).contentUrl})`).join('\n\n')}\n`;
    const save = async (path, content) => {
      const body = JSON.stringify({ changes: [{ path, content, oid: STALE }] });
      const request = new Request('https://site.test/api/content/save', { method: 'POST', body });
      const { status } = await handleContent(request, env, {}, { mayEdit: async () => ({ push: true }), repository: null, router });
      return [status, await live()];
    };
    const page = 'src/content/pages/pier.md';
    assert.deepEqual(await save('src/drafts/pages/pier.md', text('')), [200, 0], 'a waiting version');
    assert.deepEqual(await save(page, text('status: draft\n')), [200, 0]);
    assert.deepEqual(await save(page, text('status: scheduled\npublishAt: "2099-01-01T08:00:00.000Z"\n')), [200, 0]);
    conflicts = [{ code: 'conflict' }];
    assert.deepEqual(await save(page, text('')), [409, 0]);
    conflicts = undefined;
    cleared.length = 0;
    assert.deepEqual(await save(page, text('')), [200, 2]);
    assert.equal(cleared.length, ids.length + 1, 'one request clears the cache for both files and the lists');
  });

  test('with a router, the page files the database does not hold are saved as the Markdown sent, in one commit', async () => {
    const { ask } = await site();
    const asked = [];
    const router = {
      saveText: async (message, changes) => {
        asked.push({ message, changes });
        return changes.some(({ oid }) => oid === STALE)
          ? { conflicts: [{ path: changes[0].path, code: 'changed' }] }
          : { saved: Object.fromEntries(changes.filter(({ text }) => text !== null).map(({ path }) => [path, NEW])), commit: COMMIT };
      },
    };
    const oid = '0123456789012345678901234567890123456789';
    const news = '---\ntitle: News\n---\n<div data-block="posts"></div>\n';
    const answer = await (
      await ask(
        'save',
        {
          message: 'Edit two pages',
          changes: [
            { path: 'src/content/pages/in-git.md', content: 'x', oid },
            { path: 'src/content/pages/news.md', content: news, oid: null },
            { path: 'src/content/pages/gone.md', content: null, oid },
          ],
        },
        { push: true },
        router,
      )
    ).json();
    assert.deepEqual(answer, { saved: { 'src/content/pages/in-git.md': NEW, 'src/content/pages/news.md': NEW }, git: [], commit: COMMIT });
    assert.equal(asked.length, 1);
    assert.equal(asked[0].message, 'Edit two pages');
    assert.deepEqual(asked[0].changes, [
      { path: 'src/content/pages/gone.md', text: null, oid },
      { path: 'src/content/pages/in-git.md', text: 'x', oid },
      { path: 'src/content/pages/news.md', text: news, oid: null },
    ]);
    const stale = await ask(
      'save',
      { changes: [{ path: 'src/content/pages/in-git.md', content: 'y', oid: STALE }] },
      { push: true },
      router,
    );
    assert.equal(stale.status, 409);
    assert.deepEqual(await stale.json(), { conflict: 'changed' });
  });

  test('a save a page in the database cannot take is refused with the reason', async () => {
    const { ask } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const refused = await ask('save', {
      changes: [{ path: file.path, content: `${file.text}\n<div data-block="posts"></div>\n`, oid: file.oid }],
    });
    assert.equal(refused.status, 422);
    assert.match((await refused.json()).error, /"posts" block has no data model form/);
  });

  test('publishing a waiting version saves the page and removes the waiting file in one call', async () => {
    const { ask, gateway } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const draft = 'src/drafts/pages/about.md';
    const text = (word) => `${file.text.replace('Hello', word)}\n\n${blockHtml('cards', { items: [{ title: 'New' }] })}\n`;
    const blocks = async () => (await gateway.get(writer, { url: '/about/' })).value.text.match(/::block\{#\w+\}/g);
    const waiting = await (await ask('save', { changes: [{ path: draft, content: text('Waiting'), oid: null }] })).json();
    assert.deepEqual(waiting.git, []);
    const written = await blocks();
    const publish = await ask('save', {
      changes: [
        { path: file.path, content: text('Live'), oid: file.oid },
        { path: draft, content: null, oid: waiting.saved[draft] },
      ],
    });
    assert.equal(publish.status, 200);
    const { files } = await (await ask('list', {})).json();
    assert.deepEqual(
      files.map((f) => f.path),
      [file.path],
    );
    assert.match(files[0].text, /Live/);
    assert.deepEqual(await blocks(), written);
  });

  test('a new address moves the document in the database instead of making a new one', async () => {
    const { ask, gateway } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const id = (await gateway.get({ kind: 'visitor' }, { url: '/about/' })).value['@id'];
    const path = 'src/content/pages/about-us.md';
    const create = { path, content: file.text, oid: null, from: file.path };
    const removal = { path: file.path, content: null, oid: file.oid };
    assert.equal((await ask('save', { changes: [create] })).status, 400);
    for (const wrong of [{ path: 'src/content/blog/about-us.md' }, { path: 'src/drafts/pages/about-us.md' }, { content: null }])
      assert.equal((await ask('save', { changes: [{ ...create, ...wrong }, removal] })).status, 400);
    const answer = await ask('save', { changes: [create, removal] });
    assert.equal(answer.status, 200);
    assert.deepEqual((await answer.json()).git, []);
    assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/about-us/' })).value['@id'], id);
    assert.deepEqual((await (await ask('list', {})).json()).archived, []);
  });

  test('a move and the links that follow it are saved together, or nothing is', async () => {
    const { ask, gateway } = await site();
    const files = async () => (await (await ask('list', {})).json()).files;
    const [about] = await files();
    const linking = { path: 'src/content/pages/team.md', content: '---\ntitle: Team\n---\n[About](/about/)\n', oid: null };
    await ask('save', { changes: [linking] });
    const team = (await files()).find((file) => file.path === linking.path);
    const draft = { path: 'src/drafts/pages/team.md', content: team.text.replace('[About]', '[Us]'), oid: null };
    const waiting = await (await ask('save', { changes: [draft] })).json();
    const before = await files();

    const move = [
      { path: 'src/content/pages/about-us.md', content: about.text, oid: null, from: about.path },
      { path: about.path, content: null, oid: about.oid },
      { path: team.path, content: team.text.replace('/about/', '/about-us/'), oid: team.oid },
    ];
    const refused = await ask('save', { changes: move });
    assert.equal(refused.status, 422);
    assert.match((await refused.json()).error, /^Team: This page has changes that are not published yet/);
    assert.deepEqual(await files(), before);

    const discarded = { path: draft.path, content: null, oid: waiting.saved[draft.path] };
    assert.equal((await ask('save', { changes: [...move, discarded] })).status, 200);
    assert.deepEqual((await files()).map((file) => file.path).sort(), ['src/content/pages/about-us.md', team.path]);
    assert.match((await files()).find((file) => file.path === team.path).text, /\/about-us\//);
    assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/about/' })).value.url, '/about-us/');
  });

  test('a move is saved with the links to it in a waiting version and in the footer', async () => {
    const { ask } = await site();
    const files = async () => (await (await ask('list', {})).json()).files;
    const [about] = await files();
    const team = { path: 'src/content/pages/team.md', content: '---\ntitle: Team\n---\nHi\n', oid: null };
    const waiting = { path: 'src/drafts/pages/team.md', content: '---\ntitle: Team\n---\n[About](/about/)\n', oid: null };
    await ask('save', { changes: [team] });
    const { saved } = await (await ask('save', { changes: [waiting] })).json();
    const answer = await ask('save', {
      changes: [
        { path: 'src/content/pages/about-us.md', content: about.text, oid: null, from: about.path },
        { path: about.path, content: null, oid: about.oid },
        { path: waiting.path, content: waiting.content.replace('/about/', '/about-us/'), oid: saved[waiting.path] },
        { path: 'src/data/footer.json', content: '{ "text": "[About](/about-us/)" }', oid: null },
      ],
    });
    assert.equal(answer.status, 200);
    assert.match((await files()).find((file) => file.path === waiting.path).text, /\/about-us\//);
  });

  test('a page can take the address another page leaves in the same save', async () => {
    const { ask } = await site();
    const files = async () => (await (await ask('list', {})).json()).files;
    const [about] = await files();
    await ask('save', { changes: [{ path: 'src/content/pages/team.md', content: '---\ntitle: Team\n---\nTeam\n', oid: null }] });
    const team = (await files()).find((file) => file.path !== about.path);
    const answer = await ask('save', {
      changes: [
        { path: 'src/content/pages/about-us.md', content: about.text, oid: null, from: about.path },
        { path: about.path, content: null, oid: about.oid },
        { path: team.path, content: team.text.replace('title:', 'path: /about/\ntitle:'), oid: team.oid },
      ],
    });
    assert.equal(answer.status, 200);
  });

  test('a page saved with another address answers with its new file, so the next save goes through', async () => {
    const { ask } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const moved = file.text.replace('title:', 'path: /services/web/\ntitle:');
    const first = await (await ask('save', { changes: [{ path: file.path, content: moved, oid: file.oid }] })).json();
    const path = 'src/content/pages/services/web.md';
    assert.deepEqual(Object.keys(first.saved), [path]);
    const next = await ask('save', { changes: [{ path, content: moved.replace('Hello', 'Again'), oid: first.saved[path] }] });
    assert.equal(next.status, 200);
    const created = { path: 'src/content/pages/prices.md', content: moved.replace('/services/web/', '/services/prices/'), oid: null };
    const { saved } = await (await ask('save', { changes: [created] })).json();
    assert.deepEqual(Object.keys(saved), ['src/content/pages/services/prices.md']);
  });

  test('a save from the editor holds who was signed in, and still saves when GitHub does not say who', async (t) => {
    const { gateway, ask } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const saveAs = async (token, text) => {
      const [{ oid }] = (await (await ask('list', {})).json()).files;
      const body = JSON.stringify({ changes: [{ path: file.path, content: file.text.replace('Hello', text), oid }] });
      const request = new Request('https://site.test/api/content/save', {
        method: 'POST',
        body,
        headers: { cookie: `editor_session=${token}` },
      });
      return (await handleContent(request, {}, {}, { gateway, router: null })).status;
    };
    t.mock.method(globalThis, 'fetch', async (url, { headers }) => {
      if (!String(url).endsWith('/user')) return Response.json({ permissions: { pull: true, push: true } });
      return headers.authorization === 'Bearer anna' ? Response.json({ id: 1, login: 'anna' }) : new Response('', { status: 500 });
    });
    assert.deepEqual([await saveAs('anna', 'Hi'), await saveAs('nobody', 'Hey')], [200, 200]);
    const { revisions } = await (await ask('history', { path: file.path })).json();
    assert.deepEqual(
      revisions.slice(0, 2).map((revision) => revision.by),
      ['editor', 'anna'],
    );
  });

  test('the history says when a page was published and unpublished, and by whom', async () => {
    const { ask, gateway } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    const page = (await gateway.get({ kind: 'visitor' }, { url: '/about/' })).value;
    assert.equal((await gateway.unpublish({ kind: 'account', id: 'anna' }, page['@id'])).ok, true);
    const [draft] = (await (await ask('list', {})).json()).files;
    await ask('save', { changes: [{ path: file.path, content: draft.text.replace(/^status: draft\n/m, ''), oid: draft.oid }] });
    const { publications } = await (await ask('history', { path: file.path })).json();
    assert.deepEqual(
      publications.slice(0, 2).map(({ operation, by }) => [operation, by]),
      [
        ['publish', 'editor'],
        ['unpublish', 'anna'],
      ],
    );
    assert.ok(publications[0].at >= publications[1].at);
  });

  test('the history lists the revisions', async () => {
    const { ask } = await site();
    const [file] = (await (await ask('list', {})).json()).files;
    await ask('save', { changes: [{ path: file.path, content: file.text.replace('Hello', 'Hi'), oid: file.oid }] });
    const { revisions } = await (await ask('history', { path: file.path })).json();
    assert.ok(revisions.length >= 2);
    assert.match((await (await ask('history', { path: file.path, revision: revisions[0].id })).json()).text, /Hi/);
  });

  test('a change the editor schedules on a live page goes live in the run each minute', async () => {
    const { env, db, ask } = filled();
    const text = '---\ntitle: About\npath: /about/\n---\n\nHello\n';
    await ask('save', { changes: [{ path: 'src/content/pages/about.md', content: text, oid: null }] });
    const [file] = (await ask('get', { paths: ['src/content/pages/about.md'] })).files;
    const path = 'src/drafts/pages/about.md';
    await ask('save', { changes: [{ path, content: file.text.replace('Hello', 'New prices'), oid: null }] });
    const { times } = await ask('schedule', { path: file.path, publishTime: '2020-01-01T08:00:00.000Z' });
    assert.deepEqual(times, { publishTime: '2020-01-01T08:00:00.000Z' });
    const live = () => db.prepare("SELECT json_extract(published, '$.text') AS text FROM rows WHERE url = '/about/'").get().text;
    assert.match(live(), /Hello/);
    await runPageTasks(env);
    assert.match(live(), /New prices/);
    const last = db.prepare('SELECT operation, agent FROM publications ORDER BY rowid DESC LIMIT 1').get();
    assert.deepEqual({ ...last }, { operation: 'publish', agent: 'editor' }, 'the one who set the time');
    assert.equal(db.prepare("SELECT count(*) AS left FROM tasks WHERE owner = 'cms:pages'").get().left, 0);
  });

  test('a page that is unpublished at a set time sends its visitors to the page chosen with it', async () => {
    const { env, db, ask } = filled();
    for (const name of ['offer', 'plans'])
      await ask('save', {
        changes: [{ path: `src/content/pages/${name}.md`, content: `---\ntitle: ${name}\npath: /${name}/\n---\n\nHi\n`, oid: null }],
      });
    const idAt = (url) => db.prepare('SELECT id FROM rows WHERE url = ?').get(url).id;
    const gateway = contentGateway(env);
    const redirect = idAt('/plans/');
    const offer = idAt('/offer/');
    const setter = { kind: 'account', id: 'anna' };
    assert.equal((await gateway.schedule.save(setter, offer, { unpublishTime: '2020-01-01T08:00:00Z' })).ok, true);
    assert.equal((await gateway.schedule.save(writer, offer, { redirect })).ok, true);
    await runPageTasks(env);
    assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/offer/' })).value['@id'], redirect);
    const last = db.prepare('SELECT agent FROM publications ORDER BY rowid DESC LIMIT 1').get();
    assert.equal(last.agent, 'anna', 'the one who set the time, not the page');
  });

  test('an uploaded file is looked for in the repository too, when the site keeps pages there', async (t) => {
    const { env } = filled();
    const storage = openStorage(d1Connection(env.CONTENT));
    await storage.setup();
    const uses = (bindings, fallback) => mediaUses({ ...env, ...bindings }, storage, fallback).versions(['/media/2026/12/a-ab1cd.jpg']);
    assert.deepEqual(await uses({}, null), []);
    await assert.rejects(uses({}, 'github'), /GITHUB_PUBLISH_TOKEN/);
    const folder = await mkdtemp(join(tmpdir(), 'morpheme-uses-'));
    await mkdir(join(folder, 'src/content/pages'), { recursive: true });
    await writeFile(join(folder, 'src/content/pages/about.md'), '---\nid: abpge\ntitle: About\n---\n\n![](/media/2026/12/a-ab1cd.jpg)\n');
    const inFolder = await uses({ SITE_FILES: folderFiles(folder, 'anna') }, 'github');
    assert.deepEqual([...new Set(inFolder.map(({ document }) => document['@id']))], ['abpge'], 'on your own computer');
    t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 502 }));
    await assert.rejects(uses({ GITHUB_PUBLISH_TOKEN: 'key' }, 'github'), (error) => error.status === 502);
  });

  test('get answers the files at the paths it holds, and a site without a database leaves every save to git', async () => {
    const { ask } = await site();
    const answer = await (
      await ask('get', { paths: ['src/content/pages/about.md', 'src/content/pages/none.md', 'src/data/site.json'] })
    ).json();
    assert.deepEqual(
      answer.files.map((file) => file.path),
      ['src/content/pages/about.md'],
    );
    assert.ok(answer.files[0].at);
    const none = (route, body) =>
      handleContent(
        new Request(`https://site.test/api/content/${route}`, { method: 'POST', body: JSON.stringify(body) }),
        {},
        {},
        {
          mayEdit: async () => ({ push: true }),
          gateway: null,
        },
      );
    assert.equal((await (await none('head')).json()).token, '');
    assert.deepEqual((await (await none('history', { path: 'src/content/pages/a.md' })).json()).revisions, []);
    const changes = ['src/content/pages/a.md', 'src/data/colors.json'].map((path) => ({ path, content: 'x', oid: null }));
    assert.deepEqual(
      (await (await none('save', { changes })).json()).git.sort(),
      changes.map((change) => change.path),
    );
  });
});
