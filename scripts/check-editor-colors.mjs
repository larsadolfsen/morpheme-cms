import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;
const allowed = [
  [/--mo-comp-editor-status-/, "the ratings of a check (good, average, bad) are PageSpeed's own colours"],
  [/--mo-comp-google-/, "the search-result preview is Google's own look, in light and dark"],
  [/transparent|#0000\b/, 'no colour'],
  [/(box-)?shadow/, 'a shadow is black over any colour'],
];
const named = /\b(?:white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|brown|cyan|magenta)\b/;
const fixed = new RegExp(`#[0-9a-fA-F]{3,8}\\b|\\b(?:rgb|rgba|hsl|hsla)\\(|(?<![\\w-])${named.source}(?![\\w-])`, 'i');

const cssBelow = (dir) =>
  readdirSync(join(SRC, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? cssBelow(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  );

const files = [
  'editor.css',
  ...readdirSync(SRC).filter((f) => /^Inline.*\.tsx$/.test(f)),
  ...(existsSync(join(SRC, 'editor')) ? cssBelow('editor') : []),
];
const problems = [];
for (const file of files) {
  let comment = false;
  readFileSync(join(SRC, file), 'utf8')
    .split('\n')
    .forEach((raw, i) => {
      let line = raw.replace(/url\("data:[^"]*"\)/g, 'url()').replace(/\/\*.*?\*\//g, '');
      if (comment) {
        if (!line.includes('*/')) return;
        line = line.slice(line.indexOf('*/') + 2);
        comment = false;
      }
      if (line.includes('/*')) {
        line = line.slice(0, line.indexOf('/*'));
        comment = true;
      }
      if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) return;
      if (fixed.test(line) && !allowed.some(([re]) => re.test(line)))
        problems.push(
          `src/${file}:${i + 1}: a fixed colour (${line.trim()}): use the theme's tokens (--mo-*, currentColor, color-mix) so it follows the section`,
        );
    });
}
if (problems.length) {
  console.error(`${problems.length} fixed colours in the editor's block parts:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log("The editor's block parts take their colours from the theme's tokens.");
