// The site's Worker: the CMS's Worker answers first (the editor, the redirects, the consent log, the notifications), and
// an address that is not a file in the build goes on to Astro, which renders the page from the database. Only those drawn
// pages are kept in the Worker's cache (wrangler.jsonc), so the CMS's Worker runs on every request.
import { WorkerEntrypoint } from 'cloudflare:workers';
import cms from '@morphemecms/cms/worker/index.js';
import { handle } from '@astrojs/cloudflare/handler';

export class DrawnPages extends WorkerEntrypoint {
  fetch(request) {
    return handle(request, this.env, this.ctx);
  }

  purge(tags) {
    return this.ctx.cache.purge({ tags });
  }
}

export default {
  ...cms,
  fetch(request, env, ctx) {
    const assets = {
      fetch: async (asked) => {
        const found = await env.ASSETS.fetch(asked);
        return found.status === 404 ? ctx.exports.DrawnPages.fetch(asked) : found;
      },
    };
    return cms.fetch(request, { ...env, ASSETS: assets }, ctx);
  },
};
