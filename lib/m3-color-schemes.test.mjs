import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

const entry = `
export { colorRoles } from './defaults/colors.ts';
export { dynamicColors, VARIANTS, CONTRASTS } from './lib/dynamic-colors.ts';
export { DynamicScheme, Hct, SchemeContent, SchemeExpressive, SchemeFidelity, SchemeFruitSalad, SchemeMonochrome, SchemeNeutral, SchemeRainbow, SchemeTonalSpot, SchemeVibrant, hexFromArgb, argbFromHex } from '@material/material-color-utilities';`;
const { outputFiles } = await build({
  stdin: { contents: entry, resolveDir: new URL('..', import.meta.url).pathname, loader: 'ts' },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const lib = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const { colorRoles, dynamicColors, VARIANTS, CONTRASTS, Hct, hexFromArgb, argbFromHex } = lib;

const SCHEMES = {
  tonalSpot: lib.SchemeTonalSpot,
  neutral: lib.SchemeNeutral,
  vibrant: lib.SchemeVibrant,
  expressive: lib.SchemeExpressive,
  fidelity: lib.SchemeFidelity,
  content: lib.SchemeContent,
  monochrome: lib.SchemeMonochrome,
  rainbow: lib.SchemeRainbow,
  fruitSalad: lib.SchemeFruitSalad,
};
const camel = (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

test("every role is the library's 2025 scheme, for every variant, contrast and mode", () => {
  for (const source of ['#006397', '#435e91', '#a3345a'])
    for (const variant of VARIANTS)
      for (const [contrast, level] of Object.entries(CONTRASTS)) {
        const made = dynamicColors({ source, variant, contrast }, colorRoles);
        for (const mode of ['light', 'dark']) {
          const scheme = new SCHEMES[variant](Hct.fromInt(argbFromHex(source)), mode === 'dark', level, '2025');
          for (const name of Object.keys(colorRoles))
            assert.equal(made[mode][name], hexFromArgb(scheme[camel(name)]), `${source} ${variant} ${contrast} ${mode} ${name}`);
        }
      }
});

test('the colors a new site has (starter and demo) are what the library makes from their source color', () => {
  for (const site of ['starter', 'demo']) {
    const file = JSON.parse(readFileSync(new URL(`../${site}/src/data/colors.json`, import.meta.url), 'utf8'));
    const made = dynamicColors(file.dynamic, colorRoles);
    for (const mode of ['light', 'dark']) assert.deepEqual(file[mode], made[mode], `${site} ${mode}`);
  }
});
