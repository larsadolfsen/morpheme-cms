import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { editorFiles, editorSize, editorSizeProblems } from './editor-size.mjs';

function built(files) {
  const dist = mkdtempSync(join(tmpdir(), 'editor-size-'));
  mkdirSync(join(dist, 'editor'));
  mkdirSync(join(dist, '_astro'));
  for (const [path, text] of Object.entries(files)) writeFileSync(join(dist, path), text);
  return dist;
}

test('the editor page loads its island, renderer, style sheets and their static imports, not a dynamic import', () => {
  const dist = built({
    'editor/index.html':
      '<link href="/_astro/App.css" rel="stylesheet"><astro-island component-url="/_astro/App.js" renderer-url="/_astro/client.js"></astro-island>',
    '_astro/App.js': 'import{a}from"./shared.js";const b=()=>import("./later.js");export{a,b};',
    '_astro/shared.js': 'export const a=1;',
    '_astro/later.js': 'export const l=1;',
    '_astro/client.js': 'export default 1;',
    '_astro/App.css': 'a{}',
  });
  try {
    assert.deepEqual(editorFiles(dist).sort(), ['_astro/App.css', '_astro/App.js', '_astro/client.js', '_astro/shared.js']);
    assert.ok(editorSize(dist).total > 0);
    assert.deepEqual(editorSizeProblems(dist, 1e6), []);
    assert.match(editorSizeProblems(dist, 1)[0], /loads \d+ bytes \(gzip\) at the start, above 1/);
  } finally {
    rmSync(dist, { recursive: true });
  }
});
