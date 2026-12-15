import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareVersions } from '../lib/cms-version.mjs';
import { changesetProblems, markProblems, orderProblems, problemsOf } from '../lib/releaseNotes.mjs';
import { readPending, repoRoot } from './release-notes-pending.mjs';

const root = repoRoot(process.argv[2]);
const pending = readPending(root);
const problems = problemsOf(pending);

const changesetDir = join(root, '.changeset');
const changesets = existsSync(changesetDir)
  ? readdirSync(changesetDir)
      .filter((name) => name.endsWith('.md') && name !== 'README.md')
      .sort()
      .map((name) => ({ file: `.changeset/${name}`, text: readFileSync(join(changesetDir, name), 'utf8') }))
  : [];
problems.push(...changesetProblems(changesets, pending));

const ORDERED_FROM = '0.17.0';
const released = {};
const i18n = join(root, 'release-notes', 'i18n');
if (existsSync(i18n)) {
  for (const locale of readdirSync(i18n, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    for (const name of readdirSync(join(i18n, locale.name))) {
      const version = name.replace(/\.json$/, '');
      if (!/^\d+\.\d+\.\d+\.json$/.test(name)) continue;
      const path = `release-notes/i18n/${locale.name}/${name}`;
      const file = JSON.parse(readFileSync(join(i18n, locale.name, name), 'utf8'));
      if (compareVersions(version, ORDERED_FROM) >= 0) problems.push(...orderProblems(path, file.notes ?? []));
      (released[version] ??= {})[locale.name] = file.notes ?? [];
    }
  }
}
problems.push(...markProblems(released));
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log('Release notes: no problems.');
