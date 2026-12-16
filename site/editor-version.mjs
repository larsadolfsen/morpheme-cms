import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIRS = [fileURLToPath(new URL('..', import.meta.url)), 'src/themes', 'src/apps', 'src/site'];

export function editorVersion() {
  const hash = createHash('sha256');
  for (const dir of DIRS.filter((d) => existsSync(d)))
    for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && !relative(dir, e.parentPath).split(sep).includes('node_modules'))
      .map((e) => join(e.parentPath, e.name))
      .sort())
      hash.update(entry).update(readFileSync(entry));
  hash.update(readFileSync('src/data/theme.json'));
  if (existsSync('src/data/icons.json')) hash.update(readFileSync('src/data/icons.json'));
  return hash.digest('hex').slice(0, 12);
}
