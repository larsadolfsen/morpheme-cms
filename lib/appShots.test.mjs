// Tests for lib/appShots.mjs: the screenshot keywords of an app and the image files.
// Run: node --test lib/appShots.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shotFile, shotOf } from './appShots.mjs';

const app = {
  kinds: { orders: { variants: [{}, {}] }, plain: {} },
  lists: [{ id: 'bookings' }],
  settings: {},
  page: {},
};
const blocks = ['booking'];
// [keyword, shown by the app, file]
const shots = [
  ['block:booking', true, '1-block-booking.jpg'],
  ['kind:orders:1', true, '1-kind-orders-1.jpg'],
  ['kind:plain:0', true, '1-kind-plain-0.jpg'],
  ['list:bookings', true, '1-list-bookings.jpg'],
  ['settings', true, '1-settings.jpg'],
  ['page', true, '1-page.jpg'],
];

for (const [shows, shown, file] of shots) {
  test(`${shows} is shown by the app and its file is ${file}`, () => {
    assert.equal(shotOf(shows, app, blocks), shown);
    assert.equal(shotFile(0, shows), file);
  });
}

test('a keyword the app does not have, or that does not exist, is refused', () => {
  for (const shows of [
    'block:missing',
    'kind:orders:2',
    'kind:plain:1',
    'kind:orders:x',
    'kind:nope:0',
    'list:missing',
    'settings:x',
    'page:x',
    'nonsense',
    '',
    'blocks:booking',
  ])
    assert.equal(shotOf(shows, app, blocks), false, shows);
  assert.equal(shotOf('settings', {}, blocks), false);
  assert.equal(shotOf('page', {}, blocks), false);
});

test('the file numbers images from 1', () => {
  assert.equal(shotFile(2, 'block:booking'), '3-block-booking.jpg');
});

test('the docs and the messages list the keywords', async () => {
  const { readFile } = await import('node:fs/promises');
  const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
  const contract = await read('../docs/app-contract.md');
  for (const word of ['`block:<type>`', '`kind:<list>:<n>`', '`list:<id>`', '`settings`', '`page`', '<n>-block-<type>.jpg'])
    assert.ok(contract.includes(word), `docs/app-contract.md names ${word}`);
  for (const path of ['../src/i18n/en-US/apps.ts', '../src/i18n/da-DK/apps.ts']) {
    const line = (await read(path)).split('\n').find((l) => l.includes('block:<type>'));
    assert.ok(line, `${path} names the keywords`);
    for (const word of ['kind:', 'list:<id>', 'settings', 'page']) assert.ok(line.includes(word), `${path}: ${word}`);
  }
});
