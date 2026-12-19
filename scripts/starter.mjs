import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { appWorkersFile } from '../lib/apps.mjs';
import { importsIn } from '../lib/licenses.mjs';

const pkgDir = fileURLToPath(new URL('../', import.meta.url));
const starter = fileURLToPath(new URL('../starter/', import.meta.url));
const pkg = JSON.parse(readFileSync(`${pkgDir}package.json`, 'utf8'));
const check = process.argv.includes('--check');
const problems = [];

const hostDependencies = { '@astrojs/cloudflare': '14.4.11' };
const own = new Set([pkg.name, ...Object.keys(pkg.peerDependencies), ...Object.keys(hostDependencies)]);
const under = (file, entry) => file === entry || file.startsWith(`${entry}/`);
const shipped = (file) =>
  pkg.files.some((entry) => !entry.startsWith('!') && under(file, entry)) &&
  !pkg.files.some((entry) => entry.startsWith('!') && under(file, entry.slice(1)));
for (const [name, files] of importsIn(pkgDir)) {
  const file = files.map((f) => f.slice(pkgDir.length)).find((f) => shipped(f) && !/\.test\.\w+$/.test(f));
  if (file && !own.has(name)) problems.push(`${file} imports ${name}, which is not in peerDependencies.`);
}
for (const [name, range] of Object.entries(pkg.peerDependencies))
  if (pkg.devDependencies?.[name] !== range) problems.push(`${name} must be in devDependencies as in peerDependencies (${range}).`);

const deps = Object.fromEntries(
  [
    [pkg.name, pkg.version],
    ...Object.entries(pkg.peerDependencies).filter(([name]) => name !== 'playwright'),
    ...Object.entries(hostDependencies),
  ].sort(([a], [b]) => a.localeCompare(b)),
);
const file = `${starter}package.json`;
const site = JSON.parse(readFileSync(file, 'utf8'));
const written = `${JSON.stringify({ ...site, dependencies: deps }, null, 2)}\n`;
const workers = appWorkersFile(starter);
const workersFile = `${starter}worker/apps.js`;
const now = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
};

if (check) {
  if (now(file) !== written) problems.push('starter/package.json does not match the package. Run node scripts/starter.mjs.');
  if (now(workersFile) !== workers) problems.push('starter/worker/apps.js does not match. Run node scripts/starter.mjs.');
} else {
  writeFileSync(file, written);
  writeFileSync(workersFile, workers);
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log(check ? 'The starter matches the package.' : 'The starter is written.');
