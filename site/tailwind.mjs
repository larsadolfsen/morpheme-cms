import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  EXTENSIONS,
  UTILITIES,
  classAttributes,
  configProblems,
  splitVariants,
  stringsIn,
  utilityProblems,
  whyUtility,
} from '../lib/tailwind-rules.mjs';

export { EXTENSIONS, UTILITIES, classAttributes, configProblems, splitVariants, stringsIn, utilityProblems, whyUtility };

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(
      (e) =>
        e.isFile() &&
        EXTENSIONS.includes(e.name.split('.').pop()) &&
        !e.parentPath.includes('node_modules') &&
        !/\.test\.[mc]?[jt]sx?$/.test(e.name),
    )
    .map((e) => join(e.parentPath, e.name));
}

export function configFiles(root) {
  return [
    'package.json',
    '.prettierrc',
    '.prettierrc.json',
    '.prettierrc.mjs',
    '.prettierrc.cjs',
    '.prettierrc.js',
    '.prettierrc.yaml',
    '.prettierrc.yml',
    'prettier.config.mjs',
    'prettier.config.js',
    'prettier.config.cjs',
  ].filter((f) => existsSync(join(root, f)));
}

export function tailwindProblems(root = process.cwd()) {
  const problems = [];
  for (const dir of ['src/themes', 'src/apps', 'src/site', 'src/content', 'src/components', 'src/layouts', 'src/pages'])
    for (const file of walk(join(root, dir))) problems.push(...utilityProblems(relative(root, file), readFileSync(file, 'utf8')));
  for (const f of configFiles(root)) problems.push(...configProblems(f, readFileSync(join(root, f), 'utf8')));
  return problems;
}
