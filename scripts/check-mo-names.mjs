import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCOPED_CSS_FROM_API } from '../lib/appCss.mjs';
import { readTree, scan, scanStrict } from './mo-names.mjs';

export const METRICS = ['classDefs', 'markup', 'propsDeclared', 'propsRead'];
const LABEL = {
  classDefs: 'unprefixed class definitions',
  markup: 'unprefixed class names in markup or code',
  propsDeclared: 'unprefixed custom properties declared',
  propsRead: 'unprefixed custom properties read',
};

/**
 * @param {Record<string, Record<string, number>>} counts the current counts per file
 * @returns {string[]} the problems: every count above zero, one line each
 */
export function problemsOf(counts) {
  const out = [];
  for (const [file, row] of Object.entries(counts))
    for (const metric of METRICS)
      if (row[metric])
        out.push(
          `${file}: ${row[metric]} ${LABEL[metric]}. A name of ours starts with mo- (docs/class-names.md); write the new one, or find the old one in docs/superpowers/plans/mo-names/map.json. Nothing is allowed to stay: not ours means a reason in NOT_RENAMED (scripts/mo-names.mjs).`,
        );
  return out;
}

export function problems(files) {
  return [...problemsOf(scan(files).perFile), ...scanStrict(files)];
}

export function siteProblems(root = process.cwd()) {
  const files = {};
  const scoped = (path) => {
    const m = /^src[\\/]apps[\\/]([^\\/]+)[\\/]/.exec(path);
    try {
      return !!m && JSON.parse(readFileSync(join(root, 'src/apps', m[1], 'app.json'), 'utf8')).api >= SCOPED_CSS_FROM_API;
    } catch {
      return false;
    }
  };
  for (const dir of ['src/themes', 'src/apps'])
    if (existsSync(join(root, dir)))
      for (const e of readdirSync(join(root, dir), { recursive: true, withFileTypes: true }))
        if (
          e.isFile() &&
          /\.(css|astro|tsx|ts|jsx|js|mjs|html|md)$/.test(e.name) &&
          !/(^|[\\/])node_modules[\\/]|\.test\.mjs$/.test(join(e.parentPath, e.name))
        )
          !scoped(relative(root, join(e.parentPath, e.name))) &&
            (files[relative(root, join(e.parentPath, e.name))] = readFileSync(join(e.parentPath, e.name), 'utf8'));
  return problems(files);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = readTree();
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(scan(files).perFile, null, 2));
    process.exit(0);
  }
  const found = problems(files);
  if (found.length) {
    console.error(`check:mo-names (${found.length}):\n${found.join('\n')}`);
    process.exit(1);
  }
  console.log(`check:mo-names: every class and custom property in ${Object.keys(files).length} files starts with mo-.`);
}
