// The critical CSS of every built page is only the first screen's: at most 112 KB uncompressed, and never the whole sheet
// (lib/criticalCss.mjs). The shell's tokens and rules are the floor (about 22 KB of tokens and @property rules, then the button, header and
// footer rules); the largest page, blocks/section-colours (about 103 KB), shows every section colour on its first screen, and any site can. The limit guards against the whole sheet (about 550 KB) coming back, it does not ask a page to leave out what its first screen shows. A page whose critical CSS is the whole sheet makes the first paint wait for a megabyte of CSS.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const CRITICAL_LIMIT = 112 * 1024;

/** @param {string} dir */
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'editor' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

/** The problems with the critical CSS of every built page of a site.
 * @param {string} dist the built site @returns {string[]} */
export function criticalSizeProblems(dist) {
  const pages = htmlFiles(dist);
  const problems = pages.length ? [] : [`There is no built page in ${dist}.`];
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const critical = /<style data-critical>([\s\S]*?)<\/style>/.exec(html)?.[1];
    const page = relative(dist, file);
    if (critical === undefined) {
      // A page with no stylesheet link has nothing to inline.
      if (/<link\b[^>]*rel="stylesheet"/i.test(html)) problems.push(`${page}: no critical CSS (<style data-critical>).`);
      continue;
    }
    const bytes = Buffer.byteLength(critical);
    if (bytes > CRITICAL_LIMIT)
      problems.push(`${page}: the critical CSS is ${bytes} bytes, above ${CRITICAL_LIMIT} (only the first screen's rules belong in it).`);
    for (const [, href] of html.matchAll(/<link\b[^>]*data-mo-css[^>]*href="([^"]+)"/g)) {
      const sheet = join(dist, href.replace(/^\//, ''));
      try {
        if (bytes >= statSync(sheet).size) problems.push(`${page}: the critical CSS is the whole sheet (${href}).`);
      } catch {
        // A sheet that is not a file of the built site cannot be compared.
      }
    }
  }
  return problems;
}
