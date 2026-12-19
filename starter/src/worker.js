// The site's Worker: the CMS's Worker answers first (the editor, the redirects, the consent log, the notifications), and
// an address that is not a file in the build goes on to Astro, which renders the page from the database.
import cms from '@morphemecms/cms/worker/index.js';
import { handle } from '@astrojs/cloudflare/handler';

export default {
  ...cms,
  fetch(request, env, ctx) {
    const assets = {
      fetch: async (asked) => {
        const found = await env.ASSETS.fetch(asked);
        return found.status === 404 ? handle(asked, env, ctx) : found;
      },
    };
    return cms.fetch(request, { ...env, ASSETS: assets }, ctx);
  },
};
