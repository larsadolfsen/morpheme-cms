import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DRAWN_BY_SCRIPT } from '../lib/criticalCss.mjs';

/** @param {string} dir */
export function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'editor' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

/** The pages of a built site that have a stylesheet but not their critical CSS inline, or the whole stylesheet inline. A page a script
 * draws (`client:only`) keeps its stylesheet link.
 * @param {string} dist the built site @returns {string[]} */
export function criticalInlineProblems(dist) {
  const pages = htmlFiles(dist);
  const problems = pages.length ? [] : [`There is no built page in ${dist}.`];
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const critical = /<style data-critical>([\s\S]*?)<\/style>/.exec(html)?.[1];
    const page = relative(dist, file);
    if (critical === undefined) {
      if (/<link\b[^>]*rel="stylesheet"/i.test(html) && !DRAWN_BY_SCRIPT.test(html))
        problems.push(`${page}: no critical CSS (<style data-critical>).`);
      continue;
    }
    for (const [, href] of html.matchAll(/<link\b[^>]*data-mo-css[^>]*href="([^"]+)"/g)) {
      const sheet = join(dist, href.replace(/^\//, ''));
      try {
        if (Buffer.byteLength(critical) >= statSync(sheet).size) problems.push(`${page}: the critical CSS is the whole sheet (${href}).`);
      } catch {}
    }
  }
  return problems;
}
