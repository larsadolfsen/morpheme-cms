import { addressTag, PAGE_MAX_AGE, pageTags } from '../lib/storage/cacheTags.mjs';
import { inRequest, tagsRead } from '../lib/requestOnce.mjs';

export const DRAWN = {
  '/': 'index.astro',
  '/[...slug]': 'database-page.astro',
  '/404': '404.astro',
  '/blog': 'blog/index.astro',
  '/blog/tags/[category]': 'blog/tags/[category].astro',
  '/cookie-list.json': 'cookie-list.json.js',
  '/rss.xml': 'rss.xml.js',
  '/search.json': 'search.json.js',
  '/sitemap-content.xml': 'sitemap.xml.js',
};

/** What a build reads, kept for all its pages: its copy of the database doesn't change. @type {Map<string, any>} */
const inBuild = new Map();

/** @type {import('astro').MiddlewareHandler} */
export const onRequest = (context, next) =>
  inRequest(
    async () => {
      if (context.isPrerendered || !(context.routePattern in DRAWN)) return next();
      const { env } = await import('cloudflare:workers');
      context.locals.assets = env.ASSETS;
      const response = await next();
      if (response.status !== 200) return response;
      const body = await response.arrayBuffer();
      const tags = pageTags([addressTag(decodeURIComponent(context.url.pathname)), ...tagsRead()]);
      context.cache.set({ maxAge: PAGE_MAX_AGE, lastModified: new Date(), tags });
      return new Response(body, response);
    },
    context.isPrerendered && import.meta.env.PROD ? inBuild : undefined,
  );
