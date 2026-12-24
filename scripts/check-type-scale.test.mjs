import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadM3Names } from './check-m3-names.mjs';
import { findAll, fromScale, typeProblems } from './check-type-scale.mjs';

const { tokens, typeTokens } = loadM3Names();
const css = (decl) => typeProblems('x.css', `.a { ${decl} }`, tokens, typeTokens);

test('a role of the scale, a keyword and an M3 component token with a role as fallback pass', () => {
  assert.equal(fromScale('var(--mo-sys-typescale-body-large-size)', tokens, typeTokens), true);
  assert.equal(fromScale('inherit', tokens, typeTokens), true);
  assert.equal(
    fromScale('var(--mo-comp-menus-menu-item-label-text-size, var(--mo-sys-typescale-label-large-size))', tokens, typeTokens),
    true,
  );
});

test('a literal, a calc, an invented role or a literal fallback is off the scale', () => {
  for (const decl of [
    'font-size: 0.875rem;',
    'font-weight: 600;',
    'line-height: 1;',
    'font-size: calc(var(--mo-sys-typescale-body-large-size) * 2);',
    'font-size: var(--mo-sys-typescale-hero-large-size);',
    'font-size: var(--mo-sys-typescale-body-large-size, 1rem);',
    'font-size: var(--mo-comp-fab-container-height);',
  ])
    assert.equal(css(decl).length, 1, decl);
});

test('a type token of a component that M3 does not have is refused, an M3 one with a literal value too', () => {
  assert.equal(css('--mo-comp-card-hero-weight: 600;').length, 1);
  assert.equal(typeProblems('x.tsx', "style={{ '--mo-comp-card-hero-weight': 600 }}", tokens, typeTokens).length, 1);
  assert.equal(css('--mo-comp-menus-menu-item-label-text-size: 1rem;').length, 1);
  assert.equal(css('--mo-comp-menus-menu-item-label-text-size: var(--mo-sys-typescale-label-large-size);').length, 0);
});

test('a type scale token or mo-typescale class of a role M3 does not have is refused', () => {
  assert.equal(css('--mo-sys-typescale-hero-large-size: 3rem;').length, 1);
  assert.equal(typeProblems('x.tsx', '<p className="mo-typescale-hero">', tokens, typeTokens).length, 1);
  assert.equal(
    typeProblems('x.tsx', '<p className="mo-typescale-emphasized-body-large mo-typescale-body-large">', tokens, typeTokens).length,
    0,
  );
});

test('a style object is read, a value from a variable is not', () => {
  assert.equal(typeProblems('x.tsx', "style={{ fontSize: '12px' }}", tokens, typeTokens).length, 1);
  assert.equal(typeProblems('x.tsx', 'style={{ fontWeight: weight }}', tokens, typeTokens).length, 0);
});

test('only the search preview copy of a Google result keeps sizes off the scale', () => {
  const decl = '.mo-editor-search-title { font-size: 20px; }';
  assert.equal(typeProblems('src/editor-forms.css', decl, tokens, typeTokens).length, 0);
  assert.equal(typeProblems('src/other.css', decl, tokens, typeTokens).length, 1);
  const own = '.mo-editor-search-title { --mo-comp-card-hero-weight: 600; }';
  assert.equal(typeProblems('src/editor-forms.css', own, tokens, typeTokens).length, 1);
  assert.equal(typeProblems('src/editor-forms.css', '.mo-editor-search-date { font-size: 20px; }', tokens, typeTokens).length, 1);
});

test('the repository has no text style off the scale', () => {
  assert.deepEqual(findAll(), []);
});
