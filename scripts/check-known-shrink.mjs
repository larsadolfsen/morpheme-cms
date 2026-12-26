import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const FILES = ['scripts/names.known.json', 'scripts/blocks.known.json', 'scripts/screens.known.json'];

const flat = (json) => Object.entries(json).flatMap(([key, value]) => (Array.isArray(value) ? value.map((v) => `${key}\u0000${v}`) : []));

/**
 * The entries a known list holds now that it did not hold before, one for each extra occurrence. The lists can only shrink.
 * @param {Record<string, string[]>} before @param {Record<string, string[]>} now
 * @returns {string[]}
 */
export function added(before, now) {
  const left = new Map();
  for (const e of flat(before)) left.set(e, (left.get(e) ?? 0) + 1);
  return flat(now)
    .filter((e) => {
      const n = left.get(e) ?? 0;
      if (n) left.set(e, n - 1);
      return !n;
    })
    .map((e) => e.replace('\u0000', ': '));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = process.argv[2] ?? 'origin/main';
  const out = [];
  execFileSync('git', ['rev-parse', '--verify', '--quiet', `${base}^{commit}`], { cwd: root, stdio: 'ignore' });
  for (const file of FILES) {
    const onBase = spawnSync('git', ['cat-file', '-e', `${base}:${file}`], { cwd: root }).status === 0;
    if (!onBase) continue;
    const before = JSON.parse(execFileSync('git', ['show', `${base}:${file}`], { cwd: root, encoding: 'utf8' }));
    for (const e of added(before, JSON.parse(readFileSync(root + file, 'utf8')))) out.push(`${file}: ${e}`);
  }
  if (out.length) {
    console.error(`check:known-shrink failed: the known lists only shrink, ${out.length} added:\n${out.join('\n')}`);
    process.exit(1);
  }
  console.log(`check:known-shrink: no entry added to the known lists since ${base}.`);
}
