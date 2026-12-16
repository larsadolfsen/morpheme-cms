import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
import { readdirSync } from 'node:fs';
import { MATERIAL_FILES } from './files.mjs';
const withTokens = (name, origin) =>
  [
    read(name),
    ...readdirSync(new URL(`./tokens/${origin}/`, import.meta.url), { recursive: true })
      .filter((f) => f.endsWith('.css'))
      .sort()
      .map((f) => read(`./tokens/${origin}/${f}`)),
  ].join('\n');
const base = withTokens('./base.css', 'base');
const global = withTokens('./global.css', 'material') + MATERIAL_FILES.map((f) => read(`./${f}`)).join('');
const count = (text, part) => text.split(part).length - 1;

const space = {
  0: 0,
  25: 2,
  50: 4,
  75: 6,
  100: 8,
  125: 10,
  150: 12,
  175: 14,
  200: 16,
  250: 20,
  300: 24,
  400: 32,
  450: 36,
  500: 40,
  600: 48,
  700: 56,
  800: 64,
  900: 72,
};
for (const [name, dp] of Object.entries(space))
  test(`base.css declares --mo-ref-space-${name} as ${dp}px`, () => {
    assert.equal(count(base, `  --mo-ref-space-${name}: ${dp}px;\n`), 1);
  });

const variables = {
  '--mo-sys-density-base': '0',
  '--mo-sys-density-user': '0',
  '--mo-sys-density-step': '4px',
  '--mo-sys-density': 'clamp(-3, calc(var(--mo-sys-density-base) + var(--mo-sys-density-user)), 0)',
};
for (const [name, value] of Object.entries(variables))
  test(`base.css declares ${name}`, () => {
    assert.equal(count(base, `  ${name}: ${value};\n`), 1);
  });

test('data-density sets the person’s step: Small -1, Medium none, and no Large', () => {
  assert.equal(count(base, "data-density='1'"), 0);
  assert.equal(count(base, ":root[data-density='-1'] {\n  --mo-sys-density-user: -1;\n}"), 1);
});

test('global.css sets Material’s own step to 0 (Medium)', () => {
  assert.equal(count(global, ':root {\n  --mo-sys-density-base: 0;\n}'), 1);
});
