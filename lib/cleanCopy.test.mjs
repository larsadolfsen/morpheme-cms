import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import sharp from 'sharp';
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
    'phone.mp4': '48498f616f681e41e94779d1196f8692f40348360f1aba3adb9838fe4d1a9ba6',
    'fragments.mp4': '5174997d44bc952abeec7c8a03a7862e35d8abe7699974f4a1266cb0d473dd89',
    'phone.mov': 'f05bbd399d16634f4b84c651a2bbf77971e958cef9a5c056dc21300b4614d782',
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

test('a file that can’t be read has no copy', async () => {
  const video = await readFile(new URL('fixtures/media/phone.mp4', import.meta.url));
  const png = await (await photo(1)).png().toBuffer();
  for (const broken of [video.subarray(0, -40), video.subarray(0, 60), png.subarray(0, 200)]) assert.throws(() => clean(broken));
});
