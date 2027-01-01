import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { sqliteConnection } from '../storage/connection.mjs';
import { mediaFolder } from '../storage/mediaFolder.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayMedia, removesFiles, servedFile } from './media.mjs';
import { gatewayStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const folders = [];
after(() => Promise.all(folders.map((folder) => rm(folder, { recursive: true }))));

const open = async (storageOf = (gateway) => gateway) => {
  const folder = await mkdtemp(join(tmpdir(), 'media-'));
  folders.push(folder);
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const kept = async () =>
    (await readdir(folder, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name);
  return { folder, gateway, kept, storage, media: gatewayMedia(storageOf(gateway), mediaFolder(folder)) };
};

const picture = (width = 30, height = 20) => sharp({ create: { width, height, channels: 3, background: '#246' } });

test('an uploaded picture is kept once, without personal information, and its media record has its address, width and height', async () => {
  const { folder, gateway, kept, media } = await open();
  for (const [format, extension] of [
    ['png', 'png'],
    ['jpeg', 'jpg'],
    ['gif', 'gif'],
    ['webp', 'webp'],
    ['avif', 'avif'],
  ]) {
    const bytes = await picture()
      .withExif({ IFD0: { Artist: 'SECRETMARK' } })
      .toFormat(format)
      .toBuffer();
    const { ok, value } = await media.upload(writer, { name: 'Harbor at Dawn.JPEG', bytes });
    assert.equal(ok, true, format);
    assert.match(value.contentUrl, new RegExp(`^/media/\\d{4}/\\d\\d/harbor-at-dawn-${value['@id']}\\.${extension}$`));
    assert.deepEqual([value['@type'], value.width, value.height], ['ImageObject', 30, 20], format);
    const path = value.contentUrl.slice('/media/'.length);
    assert.equal((await kept()).filter((file) => file.includes(value['@id'])).length, 1);
    assert.doesNotMatch(await readFile(join(folder, path), 'latin1'), /SECRETMARK/);
    assert.equal((await gateway.get(writer, { id: value['@id'] })).value.contentUrl, value.contentUrl);
  }
});

test('the smaller sizes of a picture are saved next to it, and its media record lists them', async () => {
  const { folder, gateway, media } = await open();
  const bytes = await picture(900, 600).jpeg().toBuffer();
  for (const [format, extension] of [
    ['webp', 'webp'],
    ['jpeg', 'jpg'],
  ]) {
    const small = await picture(480, 320)
      .withExif({ IFD0: { Artist: 'SECRETMARK' } })
      .toFormat(format)
      .toBuffer();
    const sizes = [small, await picture(160, 107).toFormat(format).toBuffer()];
    const { value } = await media.upload(writer, { name: 'a.jpg', bytes, sizes });
    const at = value.contentUrl.replace('.jpg', '');
    assert.deepEqual(value.encoding, [
      { '@type': 'ImageObject', contentUrl: `${at}-480.${extension}`, width: 480, height: 320 },
      { '@type': 'ImageObject', contentUrl: `${at}-160.${extension}`, width: 160, height: 107 },
    ]);
    assert.deepEqual((await gateway.get(writer, { id: value['@id'] })).value.encoding, value.encoding);
    const saved = await readFile(join(folder, `${at.slice('/media/'.length)}-480.${extension}`));
    const shown = await sharp(saved).metadata();
    assert.deepEqual([shown.format, shown.width], [format, 480]);
    assert.doesNotMatch(saved.toString('latin1'), /SECRETMARK/);
  }
});

test('a size that isn’t a smaller copy of the picture is refused, and nothing is saved', async () => {
  const { kept, media } = await open();
  const bytes = await picture(900, 600).jpeg().toBuffer();
  const webp = (width, height) => picture(width, height).webp().toBuffer();
  const fits = await webp(480, 320);
  const exif = { IFD0: { Artist: 'a' } };
  const extended = (width, height) => picture(width, height).withExif(exif).webp().toBuffer();
  const start = (await extended(480, 320)).subarray(0, 30);
  const withPicture = (chunks) => {
    const file = Buffer.concat([start, chunks]);
    file.writeUInt32LE(file.length - 8, 4);
    return file;
  };
  const jpeg = await picture(480, 320).jpeg().toBuffer();
  const scan = jpeg.indexOf(Buffer.from([0xff, 0xda]));
  const scanHeader = jpeg.subarray(0, scan + 2 + jpeg.readUInt16BE(scan + 2));
  for (const [why, sizes, file = bytes] of [
    ['another shape', [await webp(480, 480)]],
    ['a width no layout uses', [await webp(450, 300)]],
    ['larger than the picture', [await webp(1200, 800)]],
    ['the same width twice', [fits, fits]],
    ['another type', [await picture(480, 320).png().toBuffer()]],
    ['no picture', [Buffer.from('%PDF-1.7')]],
    ['only the header of a picture', [withPicture(Buffer.alloc(0))]],
    ['a JPEG that ends before its picture', [jpeg.subarray(0, scan)]],
    ['a JPEG with an empty picture', [Buffer.concat([scanHeader, Buffer.from([0xff, 0xd9])])]],
    ['an empty picture', [withPicture(Buffer.from('VP8 \x0a\0\0\0' + '\0'.repeat(10), 'latin1'))]],
    ['a moving picture without a picture in it', [withPicture(Buffer.from('ANMF\x10\0\0\0' + '\0'.repeat(16), 'latin1'))]],
    ['a picture of another size than its header says', [withPicture((await extended(900, 600)).subarray(30))]],
    ['a file that has no sizes', [fits], Buffer.from('%PDF-1.7 menu')],
  ])
    assert.equal((await media.upload(writer, { name: 'a', bytes: file, sizes })).error?.code, 'denied', why);
  assert.deepEqual(await kept(), []);
});

test('a picture has the width and height it is shown with', async () => {
  const { media } = await open();
  const sizeOf = async (bytes) => {
    const { value } = await media.upload(writer, { name: 'a', bytes });
    return [value.width, value.height];
  };
  assert.deepEqual(await sizeOf(await picture().withMetadata({ orientation: 6 }).jpeg().toBuffer()), [20, 30]);
  assert.deepEqual(await sizeOf(await picture().withMetadata({ orientation: 6 }).png().toBuffer()), [20, 30]);
  assert.deepEqual(await sizeOf(await picture().withMetadata({ orientation: 6 }).avif().toBuffer()), [20, 30]);
  assert.deepEqual(
    await sizeOf(await picture().withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/">Foto di ispezione del porto</x:xmpmeta>').avif().toBuffer()),
    [30, 20],
  );
  const frames = await Promise.all([picture(), picture().negate()].map((frame) => frame.png().toBuffer()));
  assert.deepEqual(
    await sizeOf(
      await sharp(frames, { join: { animated: true } })
        .webp()
        .toBuffer(),
    ),
    [30, 20],
  );
  const jpeg = await picture().jpeg().toBuffer();
  const brokenExif = Buffer.from('\xff\xff\xe1\0\x10Exif\0\0MM\0*\xff\xff\xff\xf0', 'latin1');
  assert.deepEqual(await sizeOf(Buffer.concat([jpeg.subarray(0, 2), brokenExif, jpeg.subarray(2)])), [30, 20]);
  const outside = Buffer.from(
    `\xff\xe1\0\x10Exif\0\0MM\0*\0\0\0\x08\xff\xfe\0\x18${'\0'.repeat(10)}\x01\x12${'\0'.repeat(7)}\x06\0\0`,
    'latin1',
  );
  assert.deepEqual(await sizeOf(Buffer.concat([jpeg.subarray(0, 2), outside, jpeg.subarray(2)])), [30, 20]);
  assert.deepEqual(await sizeOf(await picture().webp({ lossless: true }).toBuffer()), [30, 20]);
  assert.deepEqual(await sizeOf(await picture().ensureAlpha(0.5).webp().toBuffer()), [30, 20]);
});

test('a file that is no image or video is kept once, as it is', async () => {
  const { folder, kept, media } = await open();
  const bytes = Buffer.from('%PDF-1.7 menu');
  const { value } = await media.upload(writer, { name: 'menu.pdf', bytes });
  assert.deepEqual(await readFile(join(folder, value.contentUrl.slice('/media/'.length))), bytes);
  assert.equal((await kept()).length, 1);
});

test('only a person who may edit uploads, and a file that is too large or of a wrong type is never saved', async () => {
  const { kept, media } = await open();
  const bytes = await picture().png().toBuffer();
  const refused = async (reader, file) => assert.equal((await media.upload(reader, { name: 'a.png', ...file })).error?.code, 'denied');
  await refused(undefined, { bytes });
  await refused({ kind: 'visitor' }, { bytes });
  await refused({ kind: 'app', id: 'a1' }, { bytes });
  await refused(writer, { bytes: Buffer.concat([bytes, Buffer.alloc(10 * 1024 * 1024)]) });
  await refused(writer, { bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>') });
  await refused(writer, { bytes: Buffer.from('<!doctype html><script>alert(1)</script>') });
  await refused(writer, { bytes: bytes.subarray(0, 12) });
  await refused(writer, { bytes: bytes.subarray(0, -20) });
  assert.deepEqual(await kept(), []);
});

test('a new file never overwrites an old one', async () => {
  const { folder, media } = await open();
  const files = mediaFolder(folder);
  await files.put('2026/12/a.png', Buffer.from('old'));
  await assert.rejects(files.put('2026/12/a.png', Buffer.from('new')));
  assert.equal(await readFile(join(folder, '2026/12/a.png'), 'utf8'), 'old');
  const twice = await Promise.all(
    [1, 2].map(async () => media.upload(writer, { name: 'same.png', bytes: await picture().png().toBuffer() })),
  );
  assert.notEqual(twice[0].value.contentUrl, twice[1].value.contentUrl);
});

test('a file with a very long name is saved', async () => {
  const { media } = await open();
  assert.equal((await media.upload(writer, { name: `${'a'.repeat(300)}.png`, bytes: await picture().png().toBuffer() })).ok, true);
});

test('a media record that can’t be saved leaves no file, and one that may be saved keeps it', async () => {
  const upload = async (storageOf) => {
    const { kept, media } = await open(storageOf);
    const result = await media.upload(writer, { name: 'a.png', bytes: await picture().png().toBuffer() });
    return { result, files: (await kept()).length };
  };
  const failed = { ok: false, error: { code: 'failed', message: 'The database is full' } };
  const conflict = { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: [] } };
  assert.deepEqual(await upload((gateway) => ({ ...gateway, save: async () => failed })), { result: failed, files: 0 });

  const answerLost = await upload((gateway) => ({ ...gateway, save: async (...sent) => (await gateway.save(...sent)) && conflict }));
  assert.equal(answerLost.result.value?.['@type'], 'ImageObject');
  assert.equal(answerLost.files, 1);

  let down = false;
  const unknown = await upload((gateway) => ({
    save: async () => (down = true) && failed,
    get: async (...asked) => (down ? failed : gateway.get(...asked)),
  }));
  assert.deepEqual(unknown, { result: failed, files: 1 });
  const offline = await upload(() => ({ save: async () => failed, get: async () => failed }));
  assert.deepEqual(offline, { result: failed, files: 0 });
});

test('when a smaller size can’t be saved, nothing is kept', async () => {
  const { folder, gateway, kept } = await open();
  const files = mediaFolder(folder);
  const full = {
    ...files,
    put: async (path, bytes) => (path.endsWith('-480.webp') ? Promise.reject(Error('full')) : files.put(path, bytes)),
  };
  const bytes = await picture(900, 600).jpeg().toBuffer();
  const sizes = [await picture(160, 107).webp().toBuffer(), await picture(480, 320).webp().toBuffer()];
  assert.equal((await gatewayMedia(gateway, full).upload(writer, { name: 'a.jpg', bytes, sizes })).error.code, 'failed');
  assert.deepEqual(await kept(), []);
});

test('a file that can’t be written whole is not left half', async () => {
  const { folder } = await open();
  const halfway = async function* () {
    yield Buffer.from('half');
    throw new Error('The disk is full');
  };
  await assert.rejects(mediaFolder(folder).put('a.png', halfway()), /disk is full/);
  assert.deepEqual(await readdir(folder), []);
});

test('a part of a file in the folder can be read, so a video plays from any place', async () => {
  const { folder } = await open();
  const files = mediaFolder(folder);
  const path = '2026/12/clip-d3e4f.mp4';
  const bytes = Buffer.from(Array.from({ length: 100 }, (_, i) => i));
  await files.put(path, bytes);
  await assert.rejects(files.put(path, Buffer.from('new')), /EEXIST/);
  const part = async (range, at = path) => {
    const answer = await servedFile(files, new Request(`https://site.test/media/${at}`, { headers: range ? { range } : {} }));
    return answer && [answer.status, answer.headers.get('content-range'), Buffer.from(await answer.arrayBuffer())];
  };
  assert.deepEqual(await part(), [200, null, bytes]);
  assert.deepEqual(await part('bytes=10-19'), [206, 'bytes 10-19/100', bytes.subarray(10, 20)]);
  assert.deepEqual(await part('bytes=90-500'), [206, 'bytes 90-99/100', bytes.subarray(90)]);
  assert.deepEqual(await part('bytes=-5'), [206, 'bytes 95-99/100', bytes.subarray(95)]);
  assert.deepEqual(await part('bytes=100-'), [416, 'bytes */100', Buffer.alloc(0)]);
  assert.equal(await part(undefined, '2026/12/none-a1b2c.mp4'), null);
});

test('an app uploads only with the media permission, and its upload is a draft saved in its name', async () => {
  const { folder, gateway, kept, media, storage } = await open();
  const bytes = await picture().png().toBuffer();
  const app = (...permissions) => ({ kind: 'app', id: 'app_1', permissions });
  const saves = { contract: 'storage', type: 'ImageObject', operations: ['get', 'list', 'save'] };
  for (const reader of [app(), app(saves), { kind: 'visitor' }, undefined])
    assert.equal((await media.upload(reader, { name: 'a.png', bytes })).error.code, 'denied');

  const uploads = app({ contract: 'media', operations: ['upload'] });
  const ownMap = Object.assign([], { map: () => ({ every: () => true, map: () => [{ bytes: Buffer.from('text'), width: '/../../x' }] }) });
  const ownLength = Object.defineProperty(new Uint8Array(11 * 1024 * 1024), 'length', { value: 5 });
  ownLength.set(Buffer.from('%PDF-1.7'));
  for (const file of [
    undefined,
    { bytes },
    { name: 'a.png' },
    { name: 'a.png', bytes: 'text' },
    { name: 'a.png', bytes, sizes: [await picture(20, 10).webp().toBuffer()] },
    { name: 'a.png', bytes, sizes: ownMap },
    { name: 'menu.pdf', bytes: ownLength },
    null,
    {
      get name() {
        throw new Error('no name');
      },
    },
  ])
    assert.equal((await media.upload(uploads, file)).error.code, 'denied');
  assert.deepEqual(await kept(), []);

  const menu = Buffer.from(new SharedArrayBuffer(13));
  menu.write('%PDF-1.7 menu');
  const later = media.upload(uploads, { name: 'menu.pdf', bytes: menu });
  menu.fill('x');
  const { contentUrl } = (await later).value;
  assert.equal(await readFile(join(folder, contentUrl.slice('/media/'.length)), 'latin1'), '%PDF-1.7 menu');

  const { value } = await media.upload(uploads, { name: 'a.png', bytes });
  assert.deepEqual([value['@type'], value.width, value.height, value.creativeWorkStatus], ['ImageObject', 30, 20, 'Draft']);
  assert.equal((await gateway.get({ kind: 'visitor' }, { id: value['@id'] })).value, null);
  assert.deepEqual(
    (await storage.history(writer, value['@id'])).map(({ savedBy }) => savedBy),
    ['app:app_1'],
  );
  assert.equal(
    (await gateway.save(uploads, [{ document: { ...value, description: 'x' }, openedAt: value.dateModified }])).error.code,
    'denied',
  );
});

test('deleting an archived media record for good removes its file and its smaller sizes, and only when nothing else uses it', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'media-'));
  folders.push(folder);
  const files = mediaFolder(folder);
  const removed = [];
  let down;
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const remove = async (path) => {
    if (path === down) throw new Error('down');
    await files.delete(path);
    removed.push(path);
  };
  const gateway = gatewayStorage(storage, { onDelete: removesFiles({ ...files, delete: remove }, storage) });
  const bytes = await picture(600, 400).png().toBuffer();
  const sizes = [await picture(160, 107).webp().toBuffer(), await picture(480, 320).webp().toBuffer()];
  const image = (await gatewayMedia(gateway, files).upload(writer, { name: 'a photo.png', bytes, sizes })).value;
  const id = image['@id'];
  const paths = [image, ...image.encoding].map(({ contentUrl }) => contentUrl.slice('/media/'.length));
  const save = async (document) => {
    const openedAt = (await gateway.get(writer, { id: document['@id'] })).value?.dateModified ?? null;
    assert.equal((await gateway.save(writer, [{ document, openedAt }])).ok, true);
  };
  const deleted = async (each) => {
    await gateway.archive(writer, each);
    return gateway.delete(writer, each);
  };
  const refuses = async (reason) => {
    const { error } = await gateway.delete(writer, id);
    assert.match(error.message, reason);
    assert.deepEqual(removed, []);
  };

  await refuses(/not archived/);
  await gateway.publish(writer, id);
  await save({ ...image, creativeWorkStatus: 'Archived' });
  await refuses(/not archived/);

  for (const borrower of [`photo-${id}`, 'crop']) {
    await save({ ...image, '@id': borrower });
    assert.equal((await deleted(borrower)).ok, true);
    assert.deepEqual(removed, []);
  }

  await gateway.archive(writer, id);
  for (const use of [{ text: `![](${image.contentUrl})` }, { image: { '@id': id } }]) {
    await save({ '@type': 'WebPage', '@id': 'p1', url: '/p1/', ...use });
    await refuses(/used by p1/);
  }
  assert.equal((await deleted('p1')).ok, true);
  await save({ '@type': 'WebPage', '@id': 'p2', url: '/p2/', text: `![](${image.contentUrl})` });
  await gateway.publish(writer, 'p2');
  await save({ '@type': 'WebPage', '@id': 'p2', url: '/p2/', text: 'No image' });
  await gateway.archive(writer, 'p2');
  await refuses(/used by p2/);
  assert.equal((await gateway.delete(writer, 'p2')).ok, true);
  await save({ '@type': 'ItemList', '@id': 'cards', itemListElement: [{ '@type': 'ListItem', '@id': 'c1', image: { '@id': id } }] });
  for (const owner of [
    { '@type': 'WebPage', '@id': 'p3', url: '/p3/', text: '::block{#cards}' },
    { '@type': 'WebPageElement', '@id': 'dialog', componentType: 'BasicDialog', image: { '@id': id } },
    { '@type': 'WebPageElement', '@id': 'sheet', componentType: 'ModalBottomSheet', text: '::block{#cards}' },
  ]) {
    await save(owner);
    await refuses(new RegExp(`used by ${owner['@id']}$`));
    await save({ ...owner, text: 'No block', image: undefined });
    if (owner.text) await gateway.restore(writer, 'cards');
  }
  await save({ '@type': 'WebPageElement', '@id': 'copy', isBasedOn: { '@id': 'offer' }, hasPart: [{ '@id': 'cards' }] });
  await save({ '@type': 'WebPage', '@id': 'p3', url: '/p3/', text: '::template{#copy}' });
  await refuses(/used by p3$/);
  await save({ '@type': 'WebPage', '@id': 'p3', url: '/p3/', text: 'No copy' });
  await save({ '@type': 'WebPageElement', '@id': 'copy', isBasedOn: { '@id': 'offer' } });
  await gateway.archive(writer, 'cards');
  await refuses(/used by cards/);
  await gateway.restore(writer, 'cards');
  await save({ '@type': 'UpdateAction', '@id': 'set', actionStatus: 'CompletedActionStatus', object: [{ '@id': id }] });
  await save({ '@type': 'Message', '@id': 'sent', image: { '@id': id } });
  await refuses(/used by sent/);
  await save({ '@type': 'Message', '@id': 'sent', text: `See ${image.contentUrl}` });

  down = paths[0];
  assert.equal((await gateway.delete(writer, id)).error.code, 'failed');
  assert.deepEqual(removed.sort(), paths.slice(1).sort());
  assert.equal((await gateway.get(writer, { id })).value['@id'], id);
  down = undefined;
  assert.equal((await gateway.delete(writer, id)).ok, true);
  assert.deepEqual([...new Set(removed)].sort(), paths.sort());
  assert.equal((await gateway.get(writer, { id })).value, null);

  for (const encoding of [null, { contentUrl: 'x' }, [null]]) {
    await save({ '@type': 'ImageObject', '@id': 'odd', contentUrl: '/odd.jpg', encoding });
    assert.equal((await deleted('odd')).ok, true);
  }
});

test('an app\u2019s uploads run four at a time, also from different requests, and never hold up another app\u2019s', async (t) => {
  const { gateway } = await open();
  const app = (id) => ({ kind: 'app', id, permissions: [{ contract: 'media', operations: ['upload'] }] });
  const file = { name: 'a.png', bytes: new Uint8Array(await picture().png().toBuffer()) };
  let running = 0;
  let most = 0;
  const files = {
    put: async () => {
      most = Math.max(most, ++running);
      await new Promise(setImmediate);
      running--;
    },
  };
  const upload = (id, to = files) => gatewayMedia(gateway, to).upload(app(id), file);
  assert.ok((await Promise.all(Array.from({ length: 12 }, () => upload('import')))).every(({ ok }) => ok));
  assert.equal(most, 4);

  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: Date.now() });
  for (let i = 0; i < 4; i++) void upload('import', { put: () => new Promise(() => {}) });
  let waited = false;
  const next = upload('import').then(({ ok }) => (waited = ok));
  assert.equal((await upload('form')).ok, true);
  assert.equal(waited, false);
  const pass = async (seconds) => {
    for (let i = 0; i < seconds * 10; i++) {
      t.mock.timers.tick(100);
      await new Promise(setImmediate);
    }
  };
  await pass(29);
  assert.equal(waited, false);
  await pass(3);
  await next;
  assert.equal(waited, true);
});
