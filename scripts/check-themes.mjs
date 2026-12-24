import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeTheme, installedThemes } from '@morphemecms/cms/site/theme.mjs';
import { binOf } from './bin.mjs';
import { buildOutDir } from './build-out.mjs';
import { checkSide } from './check-side.mjs';
import { drawInto } from './draw-pages.mjs';
import { forwarded, shardOf } from './theme-shards.mjs';
import { cardDesignProblems, cssIn } from './card-designs.mjs';

const args = process.argv.slice(2);
const FIRST = shardOf(args) === 1;
const SCREEN_ARGS = forwarded(args);

const ROOT = `${process.cwd()}/`;
const file = join(ROOT, 'src/data/theme.json');
const before = readFileSync(file, 'utf8');
const others = installedThemes().filter((t) => t !== activeTheme());
const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit' });

const failed = [];
const side = (theme) => {
  try {
    console.log(`
Kolonnen ved siden af teksten med temaet ${theme}:`);
    checkSide(ROOT);
  } catch (error) {
    console.error(error.message);
    failed.push(`${theme} (kolonnen)`);
  }
};
try {
  if (FIRST) side(activeTheme());
  for (const theme of others) {
    console.log(`\nTemaet ${theme}:`);
    writeFileSync(file, `${JSON.stringify({ theme }, null, 2)}\n`);
    const out = buildOutDir(ROOT, `theme-${theme}`);
    try {
      if (FIRST) run(process.execPath, [fileURLToPath(new URL('check-content.mjs', import.meta.url))]);
      run(process.execPath, [binOf('astro'), 'build', '--outDir', out]);
      drawInto(ROOT, out);
      const cards = FIRST ? cardDesignProblems(cssIn(out)) : [];
      if (cards.length) {
        console.error(cards.map((p) => `  ${p}`).join('\n'));
        throw new Error(`${theme}: a card design is not styled`);
      }
      run(process.execPath, [fileURLToPath(new URL('editor-screens.mjs', import.meta.url)), out, ...SCREEN_ARGS]);
      if (FIRST) checkSide(ROOT);
    } catch {
      failed.push(theme);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }
} finally {
  writeFileSync(file, before);
}

if (failed.length) {
  console.error(`\nDet virker ikke med ${failed.length === 1 ? 'temaet' : 'temaerne'} ${failed.join(', ')} (se ovenfor).`);
  process.exit(1);
}
if (!others.length) console.log('Der er ingen andre temaer installeret i src/themes/.');
else console.log(`\n${others.length === 1 ? 'Temaet' : 'Temaerne'} ${others.join(', ')} also work as the site's theme.`);
