import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const pkgDir = fileURLToPath(new URL('../', import.meta.url));

test('starter/.gitattributes forces LF in every checkout', () => {
  const text = readFileSync(`${pkgDir}starter/.gitattributes`, 'utf8');
  assert.ok(!text.includes('\r'), 'the file itself has LF line breaks');
  assert.match(text, /^\* text=auto eol=lf$/m);
});

test('the npm package ships starter/.gitattributes', () => {
  const run = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: pkgDir, encoding: 'utf8', shell: true });
  assert.equal(run.status, 0, run.stderr);
  const parsed = JSON.parse(run.stdout);
  const files = (Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0]).files;
  assert.ok(files.some((f) => f.path === 'starter/.gitattributes'));
});
