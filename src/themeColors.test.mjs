import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';
import { COLOR_PAIRS, CONTAINER_COLORS } from '../lib/color-pairs.mjs';

const dir = mkdtempSync(join(tmpdir(), 'theme-colors-'));
const stub = join(dir, 'stub.mjs');
writeFileSync(stub, "export const Icon = 'svg'; export const Svg = 'svg'; export const t = { common: { themeColors: {} } };");
const root = fileURLToPath(new URL('..', import.meta.url));
const outfile = join(dir, 'theme-colors.cjs');
await build({
  stdin: {
    contents:
      "export { ThemeColors } from './src/editor/components/color-picker/ThemeColors.tsx'; export { createElement } from 'react'; export { renderToStaticMarkup } from 'react-dom/server';",
    resolveDir: root,
  },
  bundle: true,
  format: 'cjs',
  platform: 'node',
  jsx: 'automatic',
  alias: { '@theme': join(root, 'theme'), '@morphemecms/cms': root },
  outfile,
  logLevel: 'silent',
  plugins: [{ name: 'stubs', setup: (b) => b.onResolve({ filter: /\/(i18n|icon)$/ }, () => ({ path: stub })) }],
});
const { ThemeColors, createElement, renderToStaticMarkup } = (await import(pathToFileURL(outfile).href)).default;

test('every color is offered once, in the text color that goes with it, and the chosen one is marked', () => {
  const html = renderToStaticMarkup(
    createElement(ThemeColors, {
      value: 'primary',
      defaultColor: { container: '--default', content: '--on-default' },
      onChange() {},
      options: ['', ...CONTAINER_COLORS].map((value) => ({ value, label: `[${value}]` })),
    }),
  );
  const tiles = html.match(/<button.*?<\/button>/g);
  assert.equal(tiles.length, CONTAINER_COLORS.length + 1);
  for (const value of ['', ...CONTAINER_COLORS]) {
    const [container, content] = value
      ? [`--mo-sys-color-${value}`, `--mo-sys-color-${COLOR_PAIRS[value].on}`]
      : ['--default', '--on-default'];
    const [tile, ...others] = tiles.filter((button) => button.includes(`[${value}]`));
    assert.equal(others.length, 0);
    assert.match(tile, new RegExp(`background-color:var\\(${container}\\);color:var\\(${content}\\)`));
    assert.equal(tile.includes('aria-pressed="true"'), value === 'primary');
  }
});
