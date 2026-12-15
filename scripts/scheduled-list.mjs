import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KINDS, scheduleOf } from '../lib/scheduled.mjs';

const ROOT = `${process.cwd()}/`;
const list = [];
for (const { dir } of KINDS.filter(({ dir }) => existsSync(join(ROOT, dir))))
  for (const file of readdirSync(join(ROOT, dir), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md'))) {
    const { status, publishAt } = scheduleOf(readFileSync(join(ROOT, dir, file), 'utf8'));
    if (status === 'scheduled' && publishAt) list.push({ path: `${dir}/${file}`, publishAt });
  }
writeFileSync(join(ROOT, process.argv[2] ?? 'dist', '_scheduled.json'), `${JSON.stringify(list)}\n`);
