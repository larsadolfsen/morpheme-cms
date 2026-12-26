import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
import { readdirSync } from 'node:fs';
const withTokens = (name, origin) =>
  [
    read(name),
    ...readdirSync(new URL(`./tokens/${origin}/`, import.meta.url), { recursive: true })
      .filter((f) => f.endsWith('.css'))
      .sort()
      .map((f) => read(`./tokens/${origin}/${f}`)),
  ].join('\n');
const css = withTokens('./ui.css', 'ui');
const typeCss = readFileSync(new URL('./type.css', import.meta.url), 'utf8');
const root = css;
const token = (name) => root.match(new RegExp(`--${name}: ([^;]+);`))?.[1];
const px = (value) => (value.endsWith('rem') ? parseFloat(value) * 16 : parseFloat(value));

const M3 = {
  'display-large': [57, 64, 400, -0.25],
  'display-medium': [45, 52, 400, 0],
  'display-small': [36, 44, 400, 0],
  'headline-large': [32, 40, 400, 0],
  'headline-medium': [28, 36, 400, 0],
  'headline-small': [24, 32, 400, 0],
  'title-large': [22, 28, 400, 0],
  'title-medium': [16, 24, 500, 0.15],
  'title-small': [14, 20, 500, 0.1],
  'body-large': [16, 24, 400, 0.5],
  'body-medium': [14, 20, 400, 0.25],
  'body-small': [12, 16, 400, 0.4],
  'label-large': [14, 20, 500, 0.1],
  'label-medium': [12, 16, 500, 0.5],
  'label-small': [11, 16, 500, 0.5],
};

const typeface = (style) => (/^(display|headline)-|^title-large$/.test(style) ? 'brand' : 'plain');

for (const [style, [size, lineHeight, weight, tracking]] of Object.entries(M3)) {
  test(`type-${style} is Material 3's md.sys.typescale.${style}`, () => {
    assert.equal(px(token(`mo-sys-typescale-${style}-size`)), size);
    assert.equal(px(token(`mo-sys-typescale-${style}-line-height`)), lineHeight);
    assert.equal(Number(token(`mo-sys-typescale-${style}-weight`)), weight);
    assert.equal(px(token(`mo-sys-typescale-${style}-tracking`)), tracking);
    assert.equal(token(`mo-sys-typescale-${style}-font`), `var(--mo-ref-typeface-${typeface(style)})`);
  });
}

const EMPHASIZED = {
  'display-large': [57, 64, 500, -0.25],
  'display-medium': [45, 52, 500, 0],
  'display-small': [36, 44, 500, 0],
  'headline-large': [32, 40, 500, 0],
  'headline-medium': [28, 36, 500, 0],
  'headline-small': [24, 32, 500, 0],
  'title-large': [22, 28, 500, 0],
  'title-medium': [16, 24, 700, 0.15],
  'title-small': [14, 20, 700, 0.1],
  'body-large': [16, 24, 500, 0.5],
  'body-medium': [14, 20, 500, 0.25],
  'body-small': [12, 16, 500, 0.4],
  'label-large': [14, 20, 700, 0.1],
  'label-medium': [12, 16, 700, 0.5],
  'label-small': [11, 16, 700, 0.5],
};

for (const [style, [size, lineHeight, weight, tracking]] of Object.entries(EMPHASIZED)) {
  test(`emphasized-${style} is Material 3's md.sys.typescale.emphasized.${style}`, () => {
    assert.equal(px(token(`mo-sys-typescale-emphasized-${style}-size`)), size);
    assert.equal(px(token(`mo-sys-typescale-emphasized-${style}-line-height`)), lineHeight);
    assert.equal(Number(token(`mo-sys-typescale-emphasized-${style}-weight`)), weight);
    assert.equal(px(token(`mo-sys-typescale-emphasized-${style}-tracking`)), tracking);
    assert.equal(token(`mo-sys-typescale-emphasized-${style}-font`), `var(--mo-ref-typeface-${typeface(style)})`);
  });
}

test('the token files hold no prominent weight and no lead step', () => {
  assert.doesNotMatch(root, /prominent-weight/);
  assert.doesNotMatch(root, /typescale-lead/);
});

test('type.css has one class for each of the 15 roles, each reading its own five tokens', () => {
  const classes = [...typeCss.matchAll(/^ {2}\.(mo-typescale-[a-z-]+) \{\n([^}]*)\}/gm)];
  assert.deepEqual(
    classes.map((m) => m[1]),
    Object.keys(M3)
      .map((s) => `mo-typescale-${s}`)
      .sort((a, b) => typeCss.indexOf(`.${a} {`) - typeCss.indexOf(`.${b} {`)),
  );
  for (const [, name, body] of classes) {
    const role = name.slice('mo-typescale-'.length);
    const lines = body
      .trim()
      .split('\n')
      .map((l) => l.trim());
    const want = [
      `font-family: var(--mo-sys-typescale-${role}-font);`,
      `font-size: var(--mo-sys-typescale-${role}-size);`,
      `line-height: var(--mo-sys-typescale-${role}-line-height);`,
      `font-weight: var(--mo-sys-typescale-${role}-weight);`,
      `letter-spacing: var(--mo-sys-typescale-${role}-tracking);`,
      ...(role.startsWith('label') ? [] : [`text-wrap: ${role.startsWith('body') ? 'pretty' : 'balance'};`]),
    ];
    assert.deepEqual(
      lines.filter((l) => !l.startsWith('/*')),
      want,
      name,
    );
  }
});

test("every rule that takes a size from the type scale takes its font too, so a theme's typeface reaches all text", () => {
  const keepsItsFont = /\(pre\)|\.mo-editor-search-(icon|site-name|crumbs|description)/;
  const role = (value) => value?.match(/typescale-([a-z-]+)-(?:size|font)/)?.[1];
  const wrong = [];
  for (const folder of ['../', '../../src/'])
    for (const file of readdirSync(new URL(folder, import.meta.url), { recursive: true }).filter((f) => f.endsWith('.css')))
      for (const [, selector, rule] of read(folder + file).matchAll(/([^{};]*)\{([^{}]*)\}/g))
        for (const [, size] of rule.matchAll(/font-size: ([^;]*typescale-[a-z-]+-size[^;]*);/g)) {
          const font = rule.match(/font-family: (?!inherit)([^;]*);/)?.[1];
          if (keepsItsFont.test(selector) ? font : !font || (role(font) ?? role(size)) !== role(size))
            wrong.push(`${file}: ${selector.trim()}`);
        }
  assert.deepEqual(wrong, []);
});

test('the classes sit in @layer utilities, as the Tailwind utilities did', () => {
  assert.match(typeCss, /^@layer utilities \{/m);
});
