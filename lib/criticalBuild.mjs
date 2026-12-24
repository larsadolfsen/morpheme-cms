import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withCriticalCss } from './criticalCss.mjs';
import { pageExtractor } from './criticalExtract.mjs';

/** A built file of the site by its address, or `undefined` when there is none. @param {string} root the built site @param {string} path */
export const builtFile = (root, path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : undefined);

/** @param {string} root the built site */
const builtExtractor = (root) => pageExtractor((path) => builtFile(root, path));

/** The Astro integration (astro.mjs): critical CSS in every page of the site after it is built. The editor's page (/editor/) keeps its link.
 * @param {{ extractor?: (root: string) => Promise<((input: { html: string, css: string }) => Promise<string | undefined> | string | undefined) | undefined> }} [options] @returns {import('astro').AstroIntegration} */
export function criticalCss({ extractor = builtExtractor } = {}) {
  return {
    name: 'critical-css',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const extract = await extractor(root).catch(() => undefined);
        if (!extract) return logger.warn('Critical CSS: css-select or htmlparser2 is not installed, the pages keep their stylesheet link.');
        const sheets = new Map();
        const read = (href) => {
          const path = href.split('?')[0];
          if (!sheets.has(path)) sheets.set(path, builtFile(root, path));
          return sheets.get(path);
        };
        let done = 0;
        const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
          (f) => f.endsWith('.html') && f.split(/[\\/]/)[0] !== 'editor',
        );
        for (const file of files) {
          const html = readFileSync(join(root, file), 'utf8');
          const out = await withCriticalCss(html, read, extract);
          if (out) {
            writeFileSync(join(root, file), out);
            done++;
          }
        }
        logger.info(`Critical CSS in ${done} of ${files.length} pages; the others keep their stylesheet link.`);
      },
    },
  };
}
