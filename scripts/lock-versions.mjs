import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CMS = '@morphemecms/cms';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export function versionsOnly(lock, peers = Object.keys(pkg.peerDependencies)) {
  const keep = new Set([CMS, ...peers]);
  const packages = {};
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === '')
      packages[''] = { name: 'site', dependencies: { [CMS]: entry.dependencies?.[CMS] ?? lock.packages[`node_modules/${CMS}`]?.version } };
    else if (keep.has(path.replace(/^node_modules\//, '')) && path.startsWith('node_modules/') && !path.slice(13).includes('node_modules/'))
      packages[path] = { version: entry.version };
  }
  return { name: 'site', lockfileVersion: 3, requires: true, packages };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node scripts/lock-versions.mjs <package-lock.json>');
    process.exit(2);
  }
  process.stdout.write(JSON.stringify(versionsOnly(JSON.parse(readFileSync(file, 'utf8'))), null, 2) + '\n');
}
