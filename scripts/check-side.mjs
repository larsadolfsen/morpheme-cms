import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasSidebar, templateOf, templatesOf } from '@morphemecms/cms/lib/page-template.mjs';
import { activeTheme, themeFolder } from '@morphemecms/cms/site/theme.mjs';
import { binOf } from './bin.mjs';
import { buildOutDir } from './build-out.mjs';
import { drawInto } from './draw-pages.mjs';
import { textClasses, widthProblem } from './side-width.mjs';

const fixtures = fileURLToPath(new URL('fixtures/side/', import.meta.url));
const BLOCK = 'src/apps/side-fixture/blocks/side-test';

const PAGES = [
  ['side-none', undefined],
  ['side-single', 'single'],
  ['side-left', 'sidebar-left'],
  ['side-right', 'sidebar-right'],
  ['side-full', 'full'],
];

export const expectedFor = (offered) =>
  PAGES.map(([page, key]) => {
    const template = templateOf({ template: key }, offered);
    return [page, template, hasSidebar(template) ? (template === 'sidebar-left' ? 'left' : 'right') : null];
  });

export const columnOf = (html, page) => ({
  template: html.match(/<article[^>]*\sdata-template="([\w-]+)"/)?.[1] ?? null,
  side: html.match(/class="mo-page__content mo-has-side" data-side="(left|right)"/)?.[1] ?? null,
  column: new RegExp(String.raw`<aside class="mo-page__side">[\s\S]*?data-side-test="/${page}/"[\s\S]*?</aside>`).test(html),
  anywhere: html.includes('data-side-test'),
  text: textClasses(html),
});

function offeredBy(root) {
  const theme = activeTheme();
  const manifest = JSON.parse(readFileSync(join(root, themeFolder(theme), 'theme.json'), 'utf8'));
  return templatesOf(manifest);
}

export function checkSide(root) {
  const put = [BLOCK, ...PAGES.map(([p]) => `src/content/pages/${p}.md`)].map((f) => join(root, f));
  const sideFile = join(root, 'src/data/side.json');
  const ownSide = existsSync(sideFile) ? readFileSync(sideFile) : null;
  if (put.some(existsSync)) throw new Error('Remove the side-fixture files from src/ first (scripts/check-side.mjs puts them there).');
  const out = buildOutDir(root, 'column');
  try {
    const offered = offeredBy(root);
    mkdirSync(join(root, BLOCK), { recursive: true });
    cpSync(join(fixtures, 'block'), join(root, BLOCK), { recursive: true });
    cpSync(join(fixtures, 'side.json'), sideFile);
    for (const [p] of PAGES) cpSync(join(fixtures, `${p}.md`), join(root, `src/content/pages/${p}.md`));
    execFileSync(process.execPath, [binOf('astro'), 'build', '--outDir', out], { cwd: root, stdio: 'inherit' });
    drawInto(root, out);
    const problems = [];
    let drawn = false;
    for (const [page, template, side] of expectedFor(offered)) {
      const found = columnOf(readFileSync(join(out, page, 'index.html'), 'utf8'), page);
      if (found.template !== template) problems.push(`/${page}/ has the template ${found.template}, and should have ${template}`);
      if (side && !(found.column && found.side === side)) problems.push(`/${page}/ has no column on the ${side}, beside its text`);
      if (!side && (found.anywhere || found.side)) problems.push(`/${page}/ has the column, and should not`);
      for (const problem of [widthProblem(found.text, side)]) if (problem) problems.push(`/${page}/: ${problem}`);
      drawn ||= found.anywhere;
    }
    if (offered.some(hasSidebar) && !drawn) problems.push('the block was not drawn at all');
    if (problems.length) throw new Error(problems.join('\n'));
  } finally {
    rmSync(out, { recursive: true, force: true });
    rmSync(join(root, 'src/apps/side-fixture'), { recursive: true, force: true });
    for (const f of put.slice(1)) rmSync(f, { force: true });
    if (ownSide) writeFileSync(sideFile, ownSide);
    else rmSync(sideFile, { force: true });
  }
}
