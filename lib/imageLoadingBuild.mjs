import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageLoadingScript, withImageLoading } from './imageLoading.mjs';

/** The Astro integration (astro.mjs, before csp()): the script in every built page of the site that has an image frame, and, as
 * `__MO_IMAGE_LOADING__`, for pages/pageSecurity.mjs to add to a page drawn on request. The editor's page (/editor/) has its own.
 * @returns {import('astro').AstroIntegration} */
export function imageLoading() {
  return {
    name: 'image-loading',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command === 'build') updateConfig({ vite: { define: { __MO_IMAGE_LOADING__: JSON.stringify(imageLoadingScript()) } } });
      },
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
