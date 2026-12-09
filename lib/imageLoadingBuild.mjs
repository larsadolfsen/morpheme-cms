// The build step that puts the image-loading script (lib/imageLoading.mjs) in every built page of the site, before csp() hashes the inline scripts.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageLoadingScript } from './imageLoading.mjs';

/** A page with the script at the end of its body, or the page as it is when it has no frame or already has the script.
 * @param {string} html @param {string} [script] */
export function withImageLoading(html, script = imageLoadingScript()) {
  if (!html.includes('mo-image-frame') || html.includes(`<script>${script}</script>`)) return html;
  return /<\/body\s*>/i.test(html) ? html.replace(/<\/body\s*>/i, () => `<script>${script}</script></body>`) : html;
}

/** The Astro integration (astro.mjs, before csp()): the script in every page of the site that has an image frame. The editor's page (/editor/) has its own.
 * @returns {import('astro').AstroIntegration} */
export function imageLoading() {
  return {
    name: 'image-loading',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const script = imageLoadingScript();
        let done = 0;
        for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
          if (!file.endsWith('.html') || file.split(/[\\/]/)[0] === 'editor') continue;
          const html = readFileSync(join(root, file), 'utf8');
          const out = withImageLoading(html, script);
          if (out !== html) {
            writeFileSync(join(root, file), out);
            done++;
          }
        }
        logger.info(`Image loading script in ${done} pages.`);
      },
    },
  };
}
