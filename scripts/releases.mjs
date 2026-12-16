import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const git = (args, input) => execFileSync('git', args, { encoding: 'utf8', input }).trim();
const parts = (v) => v.split('.').map((n) => Number.parseInt(n, 10) || 0);

function newer(a, b) {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

export function nextVersions(version) {
  const [x, y, z] = parts(version);
  return [`${x}.${y}.${z + 1}`, `${x}.${y + 1}.0`, `${x + 1}.0.0`];
}

function filesNow(folder) {
  const paths = git(['ls-files', '-co', '--exclude-standard', '--', folder])
    .split('\n')
    .filter((p) => p && p !== `${folder}/store.json` && existsSync(p));
  const oids = paths.length ? git(['hash-object', '--stdin-paths'], paths.join('\n')).split('\n') : [];
  return new Map(paths.map((p, i) => [p.slice(folder.length + 1), oids[i]]));
}

export function changedSince(folder, entry) {
  const now = filesNow(folder);
  return now.size !== entry.files.length || entry.files.some((f) => now.get(f.path) !== f.oid);
}

export function releaseProblems(catalog, item) {
  const entry = catalog[item.kind]?.find((x) => x.id === item.id);
  if (!entry) return [];
  const { version, where, folder } = item;
  const released = entry.version;
  if (newer(released, version))
    return [`${where}: version ${version} is lower than ${released}, which is released. A released version is never set back.`];
  if (!changedSince(folder, entry))
    return version === released
      ? []
      : [`${where}: version ${version}, but nothing in ${folder} has changed since ${released} was released. Set it back to ${released}.`];
  const next = nextVersions(released);
  const problems = [];
  if (version === released)
    problems.push(
      `${where}: ${folder} has changed since ${released} was released, so it needs the next version, ${next.join(', ')} (by what the changes are), with a release note. It is released only when the owner asks for it.`,
    );
  else if (!next.includes(version))
    problems.push(
      `${where}: version ${version} does not follow ${released}, which is released. Between two releases it gets the next version once: ${next.join(', ')}, and what is new goes in its one release note.`,
    );
  else
    for (const [language, notes] of item.notes)
      if (!notes?.[version]) problems.push(`${where}: version ${version} has no release note${language ? ` in ${language}` : ''}.`);
  for (const [language, notes] of item.notes)
    for (const v of Object.keys(notes ?? {}))
      if (v !== version && newer(v, released))
        problems.push(
          `${where}: the release note for ${v}${language ? ` (${language})` : ''} is for a version that was never released. Write it in the note for ${version}.`,
        );
  return problems;
}

export const notesOf = (releaseNotes, byLanguage) =>
  byLanguage && Object.keys(releaseNotes ?? {}).length ? Object.entries(releaseNotes) : [[null, releaseNotes ?? {}]];
