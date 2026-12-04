import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  classifyClasses,
  classifyTokens,
  componentOf,
  declaredTokens,
  formatReport,
  inList,
  loadM3Names,
  plainName,
  problems,
  selectorClasses,
  sourceFiles,
  staleOurs,
} from './check-m3-names.mjs';
import { ours } from './m3-names.ours.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const m3 = loadM3Names();

test('plainName: M3 dots become dashes under --mo-', () => {
  assert.equal(plainName('md.comp.search-bar.container.color'), '--mo-comp-search-bar-container-color');
});

test('declaredTokens reads declarations, not uses', () => {
  const d = declaredTokens({ 'a.css': ':root { --mo-sys-color-primary: red; color: var(--mo-sys-color-secondary); }' });
  assert.deepEqual([...d.keys()], ['--mo-sys-color-primary']);
});

test('selectorClasses reads selectors of stylesheets only, not comments', () => {
  const c = selectorClasses({ 'a.css': '/* .mo-gone */ .mo-fab.mo-is-large:hover, .mo-card {}', 'b.tsx': 'className="mo-code"' });
  assert.deepEqual([...c.keys()].sort(), ['mo-card', 'mo-fab', 'mo-is-large']);
});

test('componentOf and inList', () => {
  assert.equal(componentOf('mo-search-bar__label'), 'search-bar');
  assert.ok(inList('--mo-ref-space-100', [{ token: '--mo-ref-space-*' }], 'token'));
  assert.ok(!inList('--mo-ref-spaces', [{ token: '--mo-ref-space' }], 'token'));
});

test('classifyTokens sorts M3, ours, editor and unknown names', () => {
  const fake = { tokens: new Set(['--mo-sys-color-primary']) };
  const r = classifyTokens(['--mo-sys-color-primary', '--mo-comp-editor-x', '--mo-comp-b', '--mo-comp-c'], fake, {
    tokens: [{ token: '--mo-comp-b' }],
  });
  assert.deepEqual(r, {
    m3: ['--mo-sys-color-primary'],
    ours: ['--mo-comp-b'],
    editor: ['--mo-comp-editor-x'],
    unknown: ['--mo-comp-c'],
  });
});

test('classifyClasses sorts M3, ours, block, editor, state and unknown classes', () => {
  const r = classifyClasses(
    ['mo-menu__item', 'mo-footer__about', 'mo-block-hero', 'mo-editor-bar', 'mo-is-open', 'mo-mystery', 'mo-filled-card-x'],
    { sets: new Set(['menu']) },
    { classes: [{ class: 'mo-footer' }] },
  );
  assert.deepEqual(r.unknown, ['mo-filled-card-x', 'mo-mystery']);
  assert.equal(r.m3.length + r.ours.length + r.block.length + r.editor.length + r.state.length, 5);
});

test('staleOurs lists an ours entry M3 has a token for', () => {
  assert.deepEqual(staleOurs({ tokens: new Set(['--mo-comp-a']) }, { tokens: [{ token: '--mo-comp-a' }, { token: '--mo-comp-b*' }] }), [
    '--mo-comp-a',
  ]);
});

test('the ours list has a reason for each entry and none M3 now names', () => {
  for (const e of [...ours.tokens, ...ours.classes]) assert.ok(e.reason.length > 5, JSON.stringify(e));
  assert.deepEqual(staleOurs(m3, ours), []);
});

test('the repository has no token or class that is neither M3, ours nor the editor', () => {
  const texts = Object.fromEntries(sourceFiles(root).map((f) => [relative(root, f), readFileSync(f, 'utf8')]));
  const t = classifyTokens(declaredTokens(texts).keys(), m3, ours);
  const c = classifyClasses(selectorClasses(texts).keys(), m3, ours);
  assert.deepEqual(t.unknown, []);
  assert.deepEqual(c.unknown, []);
  assert.match(formatReport({ tokens: t, classes: c, ours, stale: [] }), /Tokens \(\d+\)/);
});

test('problems: unknown and stale names fail; a clean report does not', () => {
  const clean = { tokens: { unknown: [] }, classes: { unknown: [] }, stale: [] };
  assert.deepEqual(problems(clean), []);
  const found = problems({ tokens: { unknown: ['--mo-comp-x'] }, classes: { unknown: ['mo-y'] }, stale: ['--mo-comp-z'] });
  assert.equal(found.length, 3);
  assert.ok(found.some((p) => p.startsWith('token --mo-comp-x')));
});

test('the repository passes check:m3-names (no --report)', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync('node', [fileURLToPath(new URL('./check-m3-names.mjs', import.meta.url))], { cwd: root, stdio: 'pipe' });
});
