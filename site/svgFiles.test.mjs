import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';

const PACKAGE = '@morphemecms/cms/';
const pkg = new URL('../', import.meta.url);
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith(PACKAGE) ? next(new URL(specifier.slice(PACKAGE.length), pkg).href, context) : next(specifier, context),
});
const { svgFileProblems } = await import('./icons.mjs');

const GOOD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';
const BAD =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><script>alert(1)</script><rect onload="x()" width="10" height="10"/></svg>';

test('an SVG in public, a theme or an app that holds a script or an event handler fails the check', () => {
  const dir = mkdtempSync(join(tmpdir(), 'svg-'));
  for (const folder of [
    'public',
    'src/themes/venus/art',
    'src/apps/shop/blocks',
    'src/themes/venus/icons',
    'src/themes/venus/icon-packs/own',
  ])
    mkdirSync(join(dir, folder), { recursive: true });
  writeFileSync(join(dir, 'public/logo.svg'), GOOD);
  writeFileSync(join(dir, 'public/evil.svg'), BAD);
  writeFileSync(join(dir, 'src/themes/venus/art/hero.svg'), BAD);
  writeFileSync(join(dir, 'src/apps/shop/blocks/badge.svg'), BAD);
  writeFileSync(join(dir, 'src/themes/venus/icons/own.svg'), BAD);
  writeFileSync(join(dir, 'src/themes/venus/icon-packs/own/a.svg'), BAD);
  const problems = svgFileProblems(pathToFileURL(`${dir}/`));
  assert.deepEqual(problems.map((p) => p.split(':')[0]).sort(), [
    'public/evil.svg',
    'src/apps/shop/blocks/badge.svg',
    'src/themes/venus/art/hero.svg',
  ]);
  assert.ok(problems[0].includes('<script>'));
});
