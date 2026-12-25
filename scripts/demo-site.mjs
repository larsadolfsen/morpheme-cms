import { cpSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { STANDARD_THEME, themeFolder } from '@morphemecms/cms/site/theme.mjs';
import { writeAppWorkers } from '../lib/apps.mjs';

const STARTER = fileURLToPath(new URL('../starter/', import.meta.url));
const DEMO = fileURLToPath(new URL('../demo/', import.meta.url));

export function demoSite(theme = STANDARD_THEME, root = process.cwd()) {
  const cache = join(root, '.morpheme/demo');
  mkdirSync(cache, { recursive: true });
  const dir = mkdtempSync(join(cache, `${theme}-`));
  const content = join(STARTER, 'src/content');
  const layers = join(STARTER, 'i18n');
  cpSync(STARTER, dir, {
    recursive: true,
    filter: (from) =>
      !(from + sep).startsWith(content + sep) &&
      !(from + sep).startsWith(layers + sep) &&
      !relative(STARTER, from).startsWith('node_modules'),
  });
  cpSync(DEMO, dir, { recursive: true });
  writeAppWorkers(dir);
  if (theme !== STANDARD_THEME) cpSync(join(root, themeFolder(theme)), join(dir, 'src/themes', theme), { recursive: true });
  writeFileSync(join(dir, 'src/data/theme.json'), `${JSON.stringify({ theme }, null, 2)}\n`);
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction');
  for (const script of ['responsive-images', 'video-thumbnails'])
    execFileSync(process.execPath, [fileURLToPath(new URL(`${script}.mjs`, import.meta.url))], { cwd: dir, stdio: 'inherit' });
  return dir;
}
