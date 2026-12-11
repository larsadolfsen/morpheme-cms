import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TABS = ['overview', 'specs', 'guidelines', 'accessibility'];

/** The table in the material-3 skill: each folder with its variants. @returns {Map<string, string[]>} */
export function allowed(skill) {
  const rows = skill.split('## Components\n')[1].matchAll(/^\| `([\w-]+)` \|[^|]*\| (.*) \|$/gm);
  return new Map([...rows].map(([, folder, variants]) => [folder, [...variants.matchAll(/`([\w-]+)`/g)].map((m) => m[1])]));
}

/** Every folder or page in docs/components/ that the table doesn't allow. @returns {string[]} */
export function findProblems(base = root) {
  const dir = join(base, 'docs/components');
  if (!existsSync(dir)) return [];
  const table = allowed(readFileSync(join(base, '.claude/skills/material-3/SKILL.md'), 'utf8'));
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [`docs/components/${entry.name}`];
    const variants = table.get(entry.name);
    if (!variants) return [`docs/components/${entry.name}/`];
    return readdirSync(join(dir, entry.name))
      .filter((file) => !TABS.includes(file.replace(/\.md$/, '')) && !variants.includes(file.replace(/\.md$/, '')))
      .map((file) => `docs/components/${entry.name}/${file}`);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = findProblems();
  for (const p of problems) console.error(`${p} is not in the Components table of .claude/skills/material-3/SKILL.md`);
  process.exit(problems.length ? 1 : 0);
}
