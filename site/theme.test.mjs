import { strict as assert } from 'node:assert';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';

const PACKAGE = '@morphemecms/cms/';
const pkg = new URL('../', import.meta.url);
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith(PACKAGE) ? next(new URL(specifier.slice(PACKAGE.length), pkg).href, context) : next(specifier, context),
});
const site = mkdtempSync(join(tmpdir(), 'theme-'));
for (const [file, text] of [
  ['src/data/theme.json', '{"theme":"venus"}'],
  [
    'src/themes/venus/theme.json',
    '{"name":"Venus","version":"1.0.0","author":"a","icon":"a","imageOpensIn":"gallery","iconReplacements":{"home":"apps","body_a1":"apps","menu":"venus:bars","star":"venus:sun","delete":"venus:broken","link":"venus:bin","close":"../../out","search":5}}',
  ],
  ['src/themes/venus/styles/global.css', "@import '@morphemecms/cms/theme/styles/global.css';"],
  ['src/themes/venus/blocks/Buttons.tsx', ''],
  ['src/themes/venus/blocks/cards/View.tsx', ''],
  ['src/themes/venus/blocks/cards/script.ts', ''],
  [
    'src/themes/mars/theme.json',
    '{"imageOpensIn":"popup","iconReplacements":{"menu":"add_block","add_block":"apps","nope":"home","home":"mars:hut"}}',
  ],
  ['node_modules/@material-symbols/svg-400/outlined/menu.svg', ''],
  ['node_modules/@material-symbols/svg-400/outlined/apps.svg', ''],
  ['src/themes/venus/icons/bars.svg', '<svg viewBox="0 0 1 1"><path d="theme-menu"/></svg>'],
  ['src/themes/venus/icons/sun.svg', '<svg viewBox="0 0 1 1"><path d="regular"/></svg>'],
  ['src/themes/venus/icons/sun-fill.svg', '<svg viewBox="0 0 1 1"><path d="filled"/></svg>'],
  ['src/themes/venus/icons/broken.svg', '<svg viewBox="0 0 1 1"><path d="broken"></svg>'],
  ['src/themes/venus/icons/bin.svg', '<svg viewBox="0 0 1 1"><path d="bin"/></svg>'],
  ['src/themes/venus/icons/bin-fill.svg', '<svg viewBox="0 0 1 1"><path d="broken"></svg>'],
  ['src/themes/venus/icons/apps.svg', '<svg viewBox="0 0 1 1"><path d="unlisted"/></svg>'],
  ['node_modules/@material-symbols/svg-400/outlined/home.svg', ''],
  ['node_modules/@material-symbols/svg-400/outlined/star.svg', ''],
  ['node_modules/@material-symbols/svg-400/outlined/close.svg', ''],
  ['node_modules/@material-symbols/svg-400/outlined/delete.svg', ''],
  ['node_modules/@material-symbols/svg-400/outlined/link.svg', ''],
]) {
  mkdirSync(dirname(join(site, file)), { recursive: true });
  writeFileSync(join(site, file), text);
}
const cwd = process.cwd();
process.chdir(site);
after(() => {
  process.chdir(cwd);
  rmSync(site, { recursive: true });
});
const { themeIconsModule, themePlugin, themeProblems } = await import('./theme.mjs');

test('a theme cannot replace how a block is drawn', async () => {
  const drawn = themeProblems('venus').filter((p) => p.includes('/blocks/'));
  assert.deepEqual(drawn.map((p) => p.split(':')[0]).sort(), [
    'src/themes/venus/blocks/Buttons.tsx',
    'src/themes/venus/blocks/cards/View.tsx',
  ]);
  const found = await themePlugin().resolveId('@theme/blocks/Buttons');
  assert.ok(found.endsWith('theme/blocks/Buttons.tsx') && !found.includes('src/themes/'), found);
});

test('a theme cannot open images in a way nothing provides, and the gallery page is in every theme', () => {
  const found = (theme) => themeProblems(theme).filter((p) => p.includes('imageOpensIn'));
  assert.deepEqual(found('mars'), [
    'src/themes/mars/theme.json: "imageOpensIn" is how an image opens when the block doesn\'t say: "none", "lightbox", "gallery", "link".',
  ]);
  assert.deepEqual(found('venus'), []);
});

const A = '<svg viewBox="0 0 10 10"><path d="M0 0"/></svg>';
const B = '<svg viewBox="0 -960 960 960"><path d="B"/></svg>';
const parse = (code) => JSON.parse(code.split('\n')[0].slice('export const themeIcons = '.length, -1));

test('the keys are the icons names, sorted', () => {
  assert.deepEqual(Object.keys(parse(themeIconsModule({ b: B, a: A, 'play_arrow-fill': A }))), ['a', 'b', 'play_arrow-fill']);
});

test('an icon is its svg in the text colour, in its own viewBox', () => {
  const all = parse(themeIconsModule({ a: A, b: B }));
  assert.equal(all.a, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" fill="currentColor"><path d="M0 0"/></svg>');
  assert.equal(all.b, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor"><path d="B"/></svg>');
});

test('a file that does not draw has no key', () => {
  assert.deepEqual(Object.keys(parse(themeIconsModule({ a: A, c: 'not an icon' }))), ['a']);
});

test('the code is a module that exports themeIcons', () => {
  assert.ok(themeIconsModule({}).startsWith('export const themeIcons = '));
});

test('a theme names an icon that exists, and draws a Material Symbols icon in its place', () => {
  const found = themeProblems('mars').filter((p) => p.includes('iconReplacements'));
  assert.equal(found.length, 3);
  assert.match(found[0], /draws "add_block" in place of "menu".*Material Symbols/);
  assert.match(found[1], /"nope", which is not an icon/);
  assert.match(found[2], /"mars:hut" in place of "home".*icons\/hut\.svg/);
});

test('an icon imported by its name is the one drawn for it: replaced, from the theme, or else Material', async () => {
  const load = (name) => themePlugin().load(`\0virtual:icon/${name}`);
  assert.equal(await load('apps'), "export { default } from '@material-symbols/svg-400/outlined/apps.svg?raw';");
  assert.equal(await load('home'), await load('apps'));
  assert.match(await load('menu'), /d=\\"theme-menu\\"/);
  assert.equal(await load('menu-fill'), await load('menu'));
});

test("a theme's own drawing replaces only the icon its list names", async () => {
  const load = (name) => themePlugin().load(`\0virtual:icon/${name}`);
  const icons = parse(await themePlugin().load('\0virtual:theme-icons'));
  assert.deepEqual(Object.keys(icons), ['venus:bars', 'venus:bin', 'venus:sun', 'venus:sun-fill']);
  assert.match(await load('star-fill'), /d=\\"filled\\"/);
  assert.match(await load('close'), /outlined\/close\.svg/);
  const unlisted = themeProblems('venus').filter((p) => p.includes('replaces no icon'));
  assert.equal(unlisted.length, 1);
  assert.match(unlisted[0], /icons\/apps\.svg: .*"iconReplacements".*"venus:apps"/);
});

test('a drawing that is no valid SVG replaces nothing, and the build names its file', async () => {
  const load = (name) => themePlugin().load(`\0virtual:icon/${name}`);
  assert.match(await load('delete'), /outlined\/delete\.svg/);
  assert.equal(await load('link-fill'), await load('link'));
  const files = themeProblems('venus').filter((p) => /an icon is one <svg>/.test(p));
  assert.deepEqual(files.map((p) => p.split(':')[0]).sort(), ['src/themes/venus/icons/bin-fill.svg', 'src/themes/venus/icons/broken.svg']);
});

test("the CMS's own icon is imported by its name, and a theme can replace it", async () => {
  const load = (name) => themePlugin().load(`\0virtual:icon/${name}`);
  assert.match(await load('add_block'), /<path /);
  assert.equal(await load('body_a1'), await load('apps'));
});
