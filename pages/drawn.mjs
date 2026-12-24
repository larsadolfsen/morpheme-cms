import { LISTS_TAG, PAGE_MAX_AGE, PAGES_TAG } from '../lib/storage/cacheTags.mjs';
import { inRequest } from '../lib/requestOnce.mjs';

export const DRAWN = {
  '/': 'index.astro',
  '/[...slug]': 'database-page.astro',
  '/404': '404.astro',
  '/blog': 'blog/index.astro',
  '/blog/tags/[category]': 'blog/tags/[category].astro',
  '/rss.xml': 'rss.xml.js',
  '/search.json': 'search.json.js',
  '/sitemap-content.xml': 'sitemap.xml.js',
};

/** @type {import('astro').MiddlewareHandler} */
export const onRequest = (context, next) =>
  inRequest(async () => {
    if (context.isPrerendered || !(context.routePattern in DRAWN)) return next();
    const { env } = await import('cloudflare:workers');
    context.locals.assets = env.ASSETS;
    const response = await next();
    if (response.status === 200) context.cache.set({ maxAge: PAGE_MAX_AGE, lastModified: new Date(), tags: [PAGES_TAG, LISTS_TAG] });
    return response;
  });
