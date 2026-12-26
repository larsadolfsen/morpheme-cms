import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { mediaBucket } from '../lib/storage/mediaBucket.mjs';
import { workerModules } from '../scripts/worker-modules.mjs';

const PHOTO = '2026/12/harbor-a1b2c.jpg';
const CLIP = '2026/12/clip-d3e4f.mp4';
const bytes = new Uint8Array(100).map((_, i) => i);

let handleMedia;
before(async () => {
  [{ handleMedia }] = await workerModules('media.js');
});

const bucket = (held) => ({
  async get(key, { range }) {
    if (!held[key]) return null;
    const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range?.get('range') ?? '') ?? [];
    const offset = Number(from ?? 0);
    if (offset >= held[key].length) throw new Error('get: The requested range is not satisfiable (10039)');
    const length = Math.min(to ? Number(to) + 1 : held[key].length, held[key].length) - offset;
    const { body } = new Response(held[key].slice(offset, offset + length));
    return { body, size: held[key].length, httpEtag: '"tag"', range: { offset, length } };
  },
  head: async (key) => (held[key] ? { size: held[key].length, httpEtag: '"tag"' } : null),
});
const files = mediaBucket(bucket({ [PHOTO]: bytes, [`originals/${PHOTO}`]: bytes, [CLIP]: bytes, '2026/12/page-x.html': bytes }));
const ask = (path, { method = 'GET', ...headers } = {}, from = files) =>
  handleMedia(new Request(`https://site.test${path}`, { method, headers }), {}, from);

test('a visitor opens an uploaded file at its address, and the browser keeps it for a year', async () => {
  const answer = await ask(`/media/${PHOTO}`);
  assert.equal(answer.status, 200);
  assert.deepEqual(new Uint8Array(await answer.arrayBuffer()), bytes);
  assert.equal(answer.headers.get('content-type'), 'image/jpeg');
  assert.equal(answer.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(answer.headers.get('cache-control'), 'public, max-age=31536000, immutable');

  const head = await ask(`/media/${PHOTO}`, { method: 'HEAD' });
  assert.deepEqual([head.status, head.headers.get('content-length'), await head.text()], [200, '100', '']);
  assert.equal((await ask(`/media/${PHOTO}`, { 'if-none-match': 'W/"tag"' })).status, 304);
  assert.equal((await ask(`/media/${PHOTO}`, { 'if-none-match': 'junk' })).status, 200);
});

test('an original is never served, however its address is written', async () => {
  for (const path of [
    `/media/originals/${PHOTO}`,
    `/media/originals%2F${PHOTO}`,
    `/media//originals/${PHOTO}`,
    `/media/%6Friginals/${PHOTO}`,
    `/media/2026/12/../../originals/${PHOTO}`,
    `/media/2026/12/..%2F..%2Foriginals/${PHOTO}`,
    `/media/Originals/${PHOTO}`,
  ])
    assert.equal(await ask(path), null, path);
});

test('a video is sent in parts, so a browser can play from any place in it', async () => {
  const part = await ask(`/media/${CLIP}`, { range: 'bytes=10-19' });
  assert.deepEqual(
    [part.status, part.headers.get('content-range'), part.headers.get('content-type')],
    [206, 'bytes 10-19/100', 'video/mp4'],
  );
  assert.deepEqual(new Uint8Array(await part.arrayBuffer()), bytes.slice(10, 20));
  const outside = await ask(`/media/${CLIP}`, { range: 'bytes=200-' });
  assert.deepEqual([outside.status, outside.headers.get('content-range')], [416, 'bytes */100']);
});

test('an uploaded file has the same security headers as every other file of the site', async () => {
  const [, rules] = /^\/\*\n((?: .*\n)+)/m.exec(readFileSync(new URL('../pages/_headers.txt', import.meta.url), 'utf8'));
  const expected = rules
    .trim()
    .split('\n')
    .map((line) => line.trim().split(': '));
  assert.ok(expected.length >= 5);
  for (const answer of [await ask(`/media/${PHOTO}`), await ask(`/media/${CLIP}`, { range: 'bytes=200-' })])
    for (const [name, value] of expected) assert.equal(answer.headers.get(name), value, name);
});

test('what isn’t an uploaded file is left to the rest of the site', async () => {
  assert.equal(await ask('/media/2026/12/gone-z9z9z.jpg'), null);
  assert.equal(await ask('/media/2026/12/page-x.html'), null);
  assert.equal(await ask('/media/logo.svg'), null);
  assert.equal(await ask('/about/'), null);
  assert.equal(await ask(`/media/${PHOTO}`, { method: 'POST' }), null);
  assert.equal(await ask(`/media/${PHOTO}`, {}, null), null);
});
