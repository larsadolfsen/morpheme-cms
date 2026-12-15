import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const AREAS = ['defaults', 'lib', 'scripts', 'site', 'src', 'theme', 'worker'];
const SKIP = new Set(['node_modules', 'fixtures']);

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

const named = /(?:from|import\()\s*['"]@morphemecms\/cms\//;
const relative = /(?:from|import\()\s*['"](\.{1,2}\/[^'"]+\.(?:mjs|js))['"]/g;

const usesName = (path, seen = new Set()) => {
  if (seen.has(path) || !existsSync(path)) return false;
  seen.add(path);
  const source = readFileSync(path, 'utf8');
  if (named.test(source)) return true;
  return [...source.matchAll(relative)].some((m) => usesName(resolve(dirname(path), m[1]), seen));
};

test('a test that reaches a by-name import points the name at this folder', () => {
  const tests = AREAS.flatMap((area) => files(join(root, area))).filter((path) => path.endsWith('.test.mjs'));
  const bad = tests.filter((path) => {
    const source = readFileSync(path, 'utf8');
    if (source.includes('registerHooks')) return false;
    return [...source.matchAll(relative)].some((m) => usesName(resolve(dirname(path), m[1])));
  });
  assert.deepEqual(
    bad.map((path) => path.slice(root.length)),
    [],
    'these tests load a module that imports @morphemecms/cms by name without registerHooks: add the hook, as site/theme.test.mjs does',
  );
});
