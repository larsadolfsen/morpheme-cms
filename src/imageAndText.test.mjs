import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';
import { changeTo } from '../lib/changeTo.mjs';

const dir = mkdtempSync(join(tmpdir(), 'image-and-text-'));
const out = join(dir, 'block.mjs');
const stub = join(dir, 'stub.mjs');
writeFileSync(stub, 'export default {}; export const config = {}; export const texts = {}; export const appTexts = {};');
await build({
  stdin: {
    contents:
      "export { check, clean, newValue } from './src/editor/data/save/check.ts'; export { default as block } from './src/standard/imageandtext/index.tsx'; export { default as cards } from './src/standard/cards/index.tsx'; export { viewOf } from './src/standard/imageandtext/view.ts'; export { viewOf as cardsView } from './src/standard/cards/view.ts';",
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  logLevel: 'silent',
  define: { 'import.meta.env': '{"SSR":true}' },
  alias: { '@site/config': stub, '@site/texts': stub },
  plugins: [
    {
      name: 'virtual',
      setup(b) {
        b.onResolve({ filter: /^virtual:|\?raw$/ }, (a) => ({ path: a.path, namespace: 'virtual' }));
        b.onLoad({ filter: /.*/, namespace: 'virtual' }, () => ({
          contents: 'export default {}; export const themeIcons = {}; export const iconReplacements = {};',
          loader: 'js',
        }));
      },
    },
  ],
});
const { block, cards, cardsView, check, clean, newValue, viewOf } = await import(pathToFileURL(out).href);

const data = { site: { posts: [], blocks: {} }, relations: {}, lists: {} };
const bread = { title: 'Bread', subhead: 'Daily', text: 'Warm.', image: '/bread.webp', alt: 'Loaves', icon: 'favorite', href: '/bread/' };

test('a new Image and text block has the image on the left and the full width, and one saved without a placement has it on top', () => {
  const made = viewOf({ ...newValue(block.fields), items: [bread] }, data);
  assert.equal(made.mediaPlacement, 'Leading');
  assert.equal(made.columnSpan, 12);
  const bare = viewOf({ items: [bread] }, data);
  assert.equal(bare.mediaPlacement, undefined);
  assert.equal(bare.columnSpan, 12);
  assert.equal(viewOf({ columnSpan: '4', items: [bread] }, data).columnSpan, 4);
});

test('each entry shows its own image or video, never an icon, and the whole entry is a link unless the block has a link text', () => {
  const film = { title: 'Film', video: 'https://youtu.be/dQw4w9WgXcQ' };
  const kinds = (props) => viewOf(props, data).items.map((card) => card.media);
  assert.deepEqual(kinds({ items: [bread, film, { title: 'Text' }] }), ['image', 'video', 'none']);
  assert.deepEqual(kinds({ items: [{ ...film, ...bread, media: 'video' }] }), ['video']);
  assert.deepEqual(kinds({ items: [{ ...film, media: 'image' }] }), ['none'], 'a removed image leaves no video in its place');
  assert.equal(viewOf({ items: [bread] }, data).more, '');
  assert.equal(viewOf({ items: [bread], moreText: 'See our bread' }, data).more, 'See our bread');
});

test('it changes to regular cards with the image in place, and back with every field of its entries', () => {
  const made = clean(block.fields, { ...newValue(block.fields), items: [bread] });
  const cards = changeTo('imageandtext', 'cards', made);
  const view = cardsView(cards, data);
  assert.deepEqual([view.design, view.color, view.columnSpan], [undefined, undefined, undefined]);
  assert.deepEqual([view.items[0].media, view.mediaPlacement], ['image', 'Leading']);
  const back = changeTo('cards', 'imageandtext', cards);
  assert.deepEqual(back.items, [bread]);
  assert.deepEqual(viewOf(back, data), viewOf(made, data));
  assert.deepEqual(clean(block.fields, back).items, [bread], 'its settings keep what they do not show');
});

test('a change of the settings while it is Cards keeps every field of its entries', () => {
  const film = { title: 'Film', media: 'video', video: 'https://youtu.be/dQw4w9WgXcQ', text: 'Short.' };
  const items = [bread, film];
  const saved = clean(cards.fields, { ...changeTo('imageandtext', 'cards', { items }), design: 'filled' });
  assert.deepEqual(changeTo('cards', 'imageandtext', saved).items, items);
});

test('a full-width list can be saved as Image and text', () => {
  const props = changeTo('list', 'imageandtext', { columnSpan: '12', items: [{ title: 'Bread' }] });
  assert.equal(check(block.fields, props), null);
  assert.equal(check(cards.fields, changeTo('imageandtext', 'cards', props)), null);
  assert.equal(check(cards.fields, changeTo('list', 'cards', changeTo('imageandtext', 'list', props))), null);
});

test('a change to Cards and back shows the media each entry had, and Cards keep the kind of media they had', () => {
  const kinds = (props) => viewOf(props, data).items.map((card) => card.media);
  const film = { title: 'Film', video: 'https://youtu.be/dQw4w9WgXcQ' };
  const made = { items: [film, { ...bread, video: film.video }] };
  assert.deepEqual(kinds(changeTo('cards', 'imageandtext', changeTo('imageandtext', 'cards', made))), kinds(made));
  const icons = { media: 'icon', items: [bread] };
  assert.deepEqual(changeTo('imageandtext', 'cards', changeTo('cards', 'imageandtext', icons)), icons);
  assert.equal(changeTo('imageandtext', 'cards', { media: 'icon', items: [{ ...bread, media: 'image' }] }).media, 'image');
});

test('a video put in place of an image while the block is Cards shows when it is Image and text again', () => {
  const props = { media: 'video', items: [{ title: 'Film', media: 'image', video: 'https://youtu.be/dQw4w9WgXcQ' }] };
  assert.deepEqual(
    viewOf(changeTo('cards', 'imageandtext', props), data).items.map((card) => card.media),
    ['video'],
  );
});

test('filled cards with a color show neither as Image and text, and a video stays the media shown', () => {
  const both = { ...bread, video: 'https://youtu.be/dQw4w9WgXcQ' };
  const props = changeTo('cards', 'imageandtext', {
    design: 'filled',
    color: 'primary-container',
    media: 'video',
    items: [both],
  });
  const view = viewOf(props, data);
  assert.deepEqual([view.design, view.color], [undefined, undefined]);
  assert.equal(view.items[0].media, 'video');
  assert.equal(changeTo('imageandtext', 'cards', props).media, 'video');
});

test('its settings offer no color and no variant', () => {
  const names = block.fields.map((field) => field.name);
  for (const name of ['design', 'color', 'ratio']) assert.ok(!names.includes(name), name);
});
