// The site's Worker: the CMS's Worker answers first (the editor, the redirects, the consent log, the notifications), and
// an address that is not a file in the build goes on to Astro, which renders the page from the database. Only those drawn
// pages are kept in the Worker's cache (wrangler.jsonc), so the CMS's Worker runs on every request.
import { WorkerEntrypoint } from 'cloudflare:workers';
import cms from '@morphemecms/cms/worker/index.js';
import { handleContent } from '@morphemecms/cms/worker/editor-content.js';
import { handle } from '@astrojs/cloudflare/handler';
import { demoWrite } from './demoWrite.js';

const write = demoWrite({ handleContent });

const withDemoScripts = async (response, request, assets) => {
  if (!response.headers.get('content-type')?.startsWith('text/html')) return response;
  const listed = await assets.fetch(new URL('/demo-scripts.json', request.url));
  if (!listed.ok) return response;
  const scripts = await listed.json();
  const script = scripts[new URL(request.url).pathname] ?? scripts['*'];
  return new HTMLRewriter().on('body', { element: (body) => void body.append(script, { html: true }) }).transform(response);
};

export class DrawnPages extends WorkerEntrypoint {
  async fetch(request) {
    return withDemoScripts(await handle(request, this.env, this.ctx), request, this.env.ASSETS);
  }

  purge(tags) {
    return this.ctx.cache.purge({ tags });
  }
}

export default {
  ...cms,
  async fetch(request, env, ctx) {
    const mine = await write(request, env, ctx);
    if (mine) return mine;
    const assets = {
      fetch: async (asked) => {
        const found = await env.ASSETS.fetch(asked);
        return found.status === 404 ? ctx.exports.DrawnPages.fetch(asked) : found;
      },
    };
    return cms.fetch(request, { ...env, ASSETS: assets }, ctx);
  },
};
