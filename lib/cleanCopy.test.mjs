import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import sharp from 'sharp';
import { cleanObus } from './cleanCopy/obus.mjs';
import { cleanUnit } from './cleanCopy/units.mjs';
import { cleanCopy } from './cleanCopy.mjs';
import { mediaFile } from './mediaFile.mjs';

const MARK = 'SECRETMARK';
const letters = (bytes) => Buffer.from(bytes).toString('latin1');
const clean = (bytes) => cleanCopy(new Uint8Array(bytes), mediaFile(new Uint8Array(bytes)).extension);

const personal = {
  IFD0: { Artist: MARK, Copyright: MARK, DateTime: '2026:12:26 10:00:00' },
  IFD2: { BodySerialNumber: MARK },
  IFD3: { GPSLatitude: '55/1 40/1 0/1', GPSLatitudeRef: 'N' },
};
const photo = async (orientation) => {
  const noise = { type: 'gaussian', mean: 128, sigma: 60 };
  const picture = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#246', noise } })
    .png()
    .toBuffer();
  return sharp(picture)
    .withMetadata({ orientation, icc: 'p3' })
    .withExifMerge(personal)
    .withXmp(`<x:xmpmeta xmlns:x="adobe:ns:meta/">${MARK}</x:xmpmeta>`);
};
const looksLike = async (copy, original) => {
  const drawn = (bytes) => sharp(bytes, { animated: true }).autoOrient().raw().toBuffer();
  assert.ok((await drawn(copy)).equals(await drawn(original)));
};

for (const format of ['jpeg', 'png', 'webp', 'avif'])
  test(`the copy of a ${format} photo looks the same and holds nothing that a camera or a program wrote`, async () => {
    for (const orientation of [1, 6]) {
      const original = await (await photo(orientation)).toFormat(format).toBuffer();
      assert.match(letters(original), /SECRETMARK/);
      const copy = clean(original);
      await looksLike(copy, original);
      assert.deepEqual(mediaFile(copy), mediaFile(original));
      const { exif, xmp, icc } = await sharp(copy).metadata();
      assert.equal(xmp, undefined);
      assert.ok(!exif || exif.length <= 32, 'only which way up it is shown');
      assert.ok(icc, 'its colors are kept');
      assert.doesNotMatch(letters(copy) + letters(icc), /SECRETMARK|CC0|2026:12/);
    }
  });

test('a picture with a small fault is copied, as a browser shows it', async () => {
  const png = await (await photo(1)).png().toBuffer();
  const jpeg = await (await photo(1)).jpeg().toBuffer();
  const scan = jpeg.indexOf(Buffer.from([0xff, 0xda]));
  await looksLike(clean(png.subarray(0, -12)), png);
  await looksLike(clean(Buffer.concat([jpeg.subarray(0, scan), Buffer.alloc(2), jpeg.subarray(scan)])), jpeg);
});

test('what comes after a picture isn’t in its copy, like the video some phones put there', async () => {
  for (const format of ['jpeg', 'png']) {
    const original = await (await photo(1)).toFormat(format).toBuffer();
    assert.deepEqual(clean(Buffer.concat([original, original, Buffer.from(MARK)])), clean(original));
  }
});

test('the copy of an animated GIF or WebP plays the same, without its comment', async () => {
  const colors = await Promise.all(
    ['red', 'blue'].map((background) =>
      sharp({ create: { width: 8, height: 8, channels: 4, background } })
        .png()
        .toBuffer(),
    ),
  );
  const moving = sharp(colors, { join: { animated: true } });
  const gif = await moving.clone().gif({ loop: 3, delay: 200 }).toBuffer();
  const comment = Buffer.from(`\x21\xfe\x0a${MARK}\0\x3b`, 'latin1');
  const webp = await moving
    .clone()
    .webp({ loop: 3, delay: 200 })
    .withXmp(`<x:xmpmeta xmlns:x="adobe:ns:meta/">${MARK}</x:xmpmeta>`)
    .toBuffer();
  for (const original of [Buffer.concat([gif.subarray(0, -1), comment]), webp]) {
    const copy = clean(original);
    assert.match(letters(original), /SECRETMARK/);
    assert.doesNotMatch(letters(copy), /SECRETMARK/);
    await looksLike(copy, original);
    const [before, after] = await Promise.all([original, copy].map((bytes) => sharp(bytes).metadata()));
    assert.deepEqual([after.pages, after.loop, after.delay], [before.pages, before.loop, before.delay]);
  }
});

test('the copy of a video holds no place, date, name or text track, and its pictures and sound are the ones that were checked to play the same', async () => {
  const checked = {
    'phone.mp4': 'ea1353dd1a0bdb2eea1f3f5a159b5fd2d5923703fd7ae96c72074aa27469ee9d',
    'fragments.mp4': '893a7db931d1233655782f9b4eba0aa9c0a93a72bfe94b3b15a73aa86df0f7dd',
    'phone.mov': '2cde8780b55f9954d3feee28c3453579b4dd5504e9f5139d30665c455bd4f7c3',
    'clip.webm': 'd413d077a9a2c1aac661d1689c70fd5007f3b8d9b5be0fe0656a6c2b141bd15f',
  };
  for (const [name, hash] of Object.entries(checked)) {
    const original = await readFile(new URL(`fixtures/media/${name}`, import.meta.url));
    assert.match(letters(original), /SECRETMARK/, name);
    const copy = clean(original);
    assert.doesNotMatch(letters(copy), /SECRETMARK|x26[45]|Lavf/, name);
    assert.equal(createHash('sha256').update(copy).digest('hex'), hash, name);
  }
});

test('a message between the pictures of a video stays only when a player needs it to show them', () => {
  const words = Buffer.from(MARK);
  const place = [47, words.length, ...words];
  const brightness = [144, 4, 3, 232, 0, 0, 3, 0];
  for (const [codec, header] of [
    ['avc', [6]],
    ['hevc', [78, 1]],
  ]) {
    const unit = Uint8Array.from([...header, ...brightness.slice(0, 5), 200, ...place, ...brightness, 0x80]);
    cleanUnit(unit, codec);
    assert.doesNotMatch(letters(unit), /SECRETMARK/);
    assert.deepEqual([...unit.slice(-9)], [...brightness, 0x80]);
    assert.deepEqual([...unit.slice(0, header.length + 6)], [...header, ...brightness.slice(0, 5), 200]);
  }
  const picture = [0x32, 3, 1, 2, 3];
  const av1 = Uint8Array.from([0x2a, words.length + 1, 4, ...words, ...picture]);
  cleanObus(av1);
  assert.doesNotMatch(letters(av1), /SECRETMARK/);
  assert.deepEqual([...av1.slice(-5)], picture);
});

test('a video whose pictures can’t be cleaned is refused, and sound alone and a video with something after its end are not', async () => {
  const video = await readFile(new URL('fixtures/media/phone.mp4', import.meta.url));
  const named = (from, to) => Buffer.from(letters(video).replaceAll(from, to), 'latin1');
  assert.throws(() => clean(named('avc1', 'mp4v')));
  assert.deepEqual(clean(Buffer.concat([video, Buffer.from(MARK)])), clean(video));
  assert.ok(clean(named('vide', 'text')).length);
});

test('a file that uses the same bytes again and again is cleaned once, and one that lists too many pictures is refused', async () => {
  const fragments = await readFile(new URL('fixtures/media/fragments.mp4', import.meta.url));
  const box = (name, ...parts) => {
    const content = Buffer.concat(parts);
    const head = Buffer.alloc(8);
    head.writeUInt32BE(content.length + 8);
    head.write(name, 4);
    return Buffer.concat([head, content]);
  };
  const numbers = (...values) =>
    Buffer.from(values.flatMap((value) => [value >>> 24, (value >> 16) & 255, (value >> 8) & 255, value & 255]));
  const start = fragments.length;
  const picture = Buffer.concat(Array.from({ length: 200_000 }, () => Buffer.from([0, 0, 0, 1, 12])));
  const again = (times) => {
    const part = box('traf', box('tfhd', numbers(0x11, 1, 0, start + 8, picture.length)), box('trun', numbers(0, 1)));
    return Buffer.concat([fragments, box('mdat', picture), box('moof', ...Array(times).fill(part))]);
  };
  const before = performance.now();
  clean(again(5000));
  assert.ok(performance.now() - before < 3000);
  const tooMany = box('traf', box('tfhd', numbers(0x10, 1, 1)), box('trun', numbers(0, 150_000)));
  assert.throws(() => clean(Buffer.concat([fragments, box('moof', tooMany, tooMany), box('free', Buffer.alloc(400_000))])));
});

test('a file with too many small parts is refused, and a color profile is copied once', async () => {
  const picture = sharp(await (await photo(1)).png().toBuffer()).resize(8);
  const many = (part) => Buffer.alloc(part.length * 250_000, part);
  const after = (file, at, part) => Buffer.concat([file.subarray(0, at), many(part), file.subarray(at)]);
  const gif = await picture.clone().gif().toBuffer();
  const refused = [
    after(gif, gif.length - 1, Buffer.from([0x21, 0xf9, 0])),
    after(await picture.clone().jpeg().toBuffer(), 2, Buffer.from([0xff, 0xcc, 0, 2])),
    after(await picture.clone().png().toBuffer(), 33, Buffer.from('\0\0\0\0sBIT\0\0\0\0', 'latin1')),
  ];
  for (const file of refused) assert.throws(() => clean(file), /can’t be read/);

  const webp = await picture.clone().withIccProfile('p3').webp().toBuffer();
  const profiles = Buffer.concat([webp, Buffer.alloc(8 * 1000, Buffer.from('ICCP\0\0\0\0', 'latin1'))]);
  profiles.writeUInt32LE(profiles.length - 8, 4);
  assert.ok(clean(profiles).length <= webp.length);
});

test('the format name of a WebM track is read once, and nothing after it stays', () => {
  const element = (id, content) => {
    const size = Buffer.alloc(8);
    size.writeUInt32BE(content.length, 4);
    size[0] = 1;
    return Buffer.concat([Buffer.from(id, 'hex'), size, Buffer.from(content)]);
  };
  const track = (type, name) =>
    element('ae', Buffer.concat([element('d7', [type]), element('83', [type]), element('86', Buffer.from(name))]));
  const tracks = [track(1, 'V_VP8'), track(2, `A_OPUS${'\0'.repeat(50_000)}${MARK}`)];
  const file = [element('1a45dfa3', element('4282', Buffer.from('webm'))), element('18538067', element('1654ae6b', Buffer.concat(tracks)))];
  const before = performance.now();
  const copy = letters(clean(Buffer.concat(file)));
  assert.ok(performance.now() - before < 1000);
  assert.match(copy, /V_VP8[^]*A_OPUS\0/);
  assert.doesNotMatch(copy, /SECRETMARK/);
});

test('a video whose tables say more than they hold is refused', async () => {
  const video = await readFile(new URL('fixtures/media/phone.mp4', import.meta.url));
  for (const table of ['stco', 'stsc']) {
    const file = Buffer.from(video);
    file.writeUInt32BE(file.readUInt32BE(file.indexOf(table) + 8) + 20, file.indexOf(table) + 8);
    assert.throws(() => clean(file), /can’t be read/);
  }
  const file = Buffer.from(video);
  const sizes = file.indexOf('stsz');
  file.write('stz2', sizes);
  file.writeUInt32BE(0, sizes + 8);
  file.writeUInt32BE(4_000_000_000, sizes + 12);
  file.writeUInt32BE(0, sizes + 16);
  file.writeUInt32BE(4_000_000_000, file.indexOf('stsc') + 16);
  assert.throws(() => clean(file), /can’t be read/);
});

test('a picture whose data is in two places is copied, and a second video track that can’t be cleaned is left out', async () => {
  const avif = await sharp(await (await photo(1)).png().toBuffer())
    .avif()
    .toBuffer();
  const item = avif.indexOf('iloc') + 12;
  assert.equal(avif.readUInt16BE(item - 2), 1);
  const length = avif.readUInt32BE(item + 14);
  const half = length >> 1;
  const split = Buffer.concat([avif.subarray(0, item + 18), Buffer.alloc(8), avif.subarray(item + 18)]);
  split.writeUInt32BE(avif.readUInt32BE(item + 4) + 8, item + 4);
  split.writeUInt16BE(2, item + 8);
  [0, half, half, length - half].forEach((value, i) => split.writeUInt32BE(value, item + 10 + i * 4));
  for (const name of ['iloc', 'meta']) split.writeUInt32BE(split.readUInt32BE(split.indexOf(name) - 4) + 8, split.indexOf(name) - 4);
  await looksLike(clean(split), avif);

  const video = await readFile(new URL('fixtures/media/phone.mp4', import.meta.url));
  const moov = video.indexOf('moov') - 4;
  const trak = video.indexOf('trak', moov) - 4;
  const other = Buffer.from(letters(video.subarray(trak, trak + video.readUInt32BE(trak))).replace('avc1', 'jpeg'), 'latin1');
  other.writeUInt32BE(99, 8 + 8 + 12);
  const end = moov + video.readUInt32BE(moov);
  assert.equal(end, video.length);
  const two = Buffer.concat([video, other]);
  two.writeUInt32BE(end - moov + other.length, moov);
  assert.deepEqual(clean(two).subarray(0, moov), clean(video).subarray(0, moov));
  assert.doesNotMatch(letters(clean(two)), /jpeg/);
});

test('a file that can’t be read has no copy', async () => {
  const video = await readFile(new URL('fixtures/media/phone.mp4', import.meta.url));
  const png = await (await photo(1)).png().toBuffer();
  for (const broken of [video.subarray(0, -40), video.subarray(0, 60), png.subarray(0, 200)]) assert.throws(() => clean(broken));
});
