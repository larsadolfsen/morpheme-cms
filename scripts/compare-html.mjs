import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { stripAll } from '../lib/stripAll.mjs';

const ROOT = `${process.cwd()}/`;
const IGNORE_CLASSES = process.argv.includes('--ignore-classes');
const [before, after = 'dist'] = process.argv
  .slice(2)
  .filter((a) => a !== '--ignore-classes')
  .map((d) => resolve(ROOT, d));
if (!before || !existsSync(before) || !existsSync(after)) {
  console.error('Usage: npx morpheme compare-html [--ignore-classes] <built site before> [built site after, else dist]');
  process.exit(1);
}

const pages = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.html') && !f.startsWith('editor/') && statSync(join(dir, f)).isFile())
    .sort();

const attributes = (tag) =>
  tag.replace(/^<([a-zA-Z][\w-]*)(\s[^>]*?)?\s*\/?>$/, (all, name, attrs = '') => {
    const seen = new Set();
    const list = [...attrs.matchAll(/\s([^\s=]+)(?:="([^"]*)")?/g)]
      .map(([, n, v]) => [n.toLowerCase(), v])
      .filter(([n, v]) => !(n === 'class' && (IGNORE_CLASSES || !v)) && !n.startsWith('data-astro-cid-') && !seen.has(n) && seen.add(n))
      .map(([n, v]) => [
        n,
        n === 'style'
          ? v?.replace(/([:;])\s+/g, '$1').replace(/;$/, '')
          : n === 'class'
            ? v?.split(/\s+/).filter(Boolean).sort().join(' ')
            : v,
      ])
      .map(([n, v]) => (v ? `${n}="${v}"` : n));
    return `<${name}${list.length ? ` ${list.sort().join(' ')}` : ''}>`;
  });

const normal = (html) =>
  stripAll(stripAll(html, /<script type="module"[^>]*>[\s\S]*?<\/script\b[^>]*>/g), /<!--[\s\S]*?-->/g)
    .replace(/(<astro-island\b[^>]*?\sprefix=")r\d+"/g, '$1r"')
    .replace(/\/_astro\/([\w.-]+?)\.[\w-]{8}\.(\w+)/g, '/_astro/$1.$2')
    .replace(/<[a-zA-Z][^<>]*>/g, attributes)
    .replace(/>\s+/g, '>')
    .replace(/\s+</g, '<')
    .replace(/\s+/g, ' ')
    .trim();

const was = new Set(pages(before));
const now = pages(after);
const problems = [];
for (const page of now) {
  if (!was.has(page)) {
    problems.push(`${page}: only exists after.`);
    continue;
  }
  was.delete(page);
  const a = normal(readFileSync(join(before, page), 'utf8'));
  const b = normal(readFileSync(join(after, page), 'utf8'));
  if (a === b) continue;
  let i = 0;
  while (a[i] === b[i]) i++;
  const around = (s) => s.slice(Math.max(0, i - 120), i + 200);
  problems.push(`${page}:\n  before: …${around(a)}…\n  after:  …${around(b)}…`);
}
for (const page of was) problems.push(`${page}: only exists before.`);

if (problems.length) {
  console.error(`${problems.length} of ${now.length} pages are not the same (${relative(ROOT, before)} and ${relative(ROOT, after)}):\n`);
  console.error(problems.join('\n\n'));
  process.exit(1);
}
console.log(`The ${now.length} pages are the same.`);
