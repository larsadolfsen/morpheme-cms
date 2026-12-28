import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('the top bar has no build chip', () => {
  assert.equal(existsSync(new URL('./BuildChip.tsx', import.meta.url)), false);
  assert.doesNotMatch(read('./editor/shell/Screen.tsx'), /BuildChip/);
});

test('the Publish button is busy while the website updates and stays until then', () => {
  const frame = read('./editor/shell/FormFrame.tsx');
  assert.match(frame, /useBuildState\(\) === 'updating'/);
  assert.match(frame, /busy=\{publishing\}/);
  assert.match(frame, /publish\?\.label \|\| publishing/);
});

test('only a failed update is a message: a snackbar with one action that stays until dismissed', () => {
  const app = read('./editor/shell/Editor.tsx');
  assert.match(app, /setBuildState\('updating'\)/);
  assert.match(app, /to: 'status' \} \},\s*!byServer,\s*false,?\s*\)/);
  assert.match(app, /if \(!online\) buildFailedSnackbar\(/);
  assert.doesNotMatch(app, /progress: true/);
});
