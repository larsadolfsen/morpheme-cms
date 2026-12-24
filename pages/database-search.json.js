import { env } from 'cloudflare:workers';
import { getCollection } from 'astro:content';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { standardPaths } from '@morphemecms/cms/site/standardPages';
import { renamedPreview } from '@morphemecms/cms/lib/previewAddress.mjs';
import { LISTS_TAG, PAGE_MAX_AGE, PAGES_TAG } from '@morphemecms/cms/lib/storage/cacheTags.mjs';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { withDatabaseEntries } from '@morphemecms/cms/lib/searchIndex.mjs';

export const prerender = false;

export async function GET({ url, cache }) {
  const found = await (await env.ASSETS.fetch(new URL('/search-files.json', url))).json();
  const [pages, posts] = await Promise.all([getCollection('pages'), getCollection('blog')]);
  const files = new Set([...pages.map(({ id, data }) => renamedPreview(data.path ?? `/${id}/`)), ...posts.map(({ id }) => `/${id}/`)]);
  try {
    const all = await withDatabaseEntries(
      found,
      lazyGateway(async () => env.CONTENT),
      (path) => files.has(path) || path === standardPaths.notFound || isNoindex(path),
    );
    cache.set({ maxAge: PAGE_MAX_AGE, tags: [PAGES_TAG, LISTS_TAG] });
    return Response.json(all);
  } catch (error) {
    console.error(error);
    return Response.json(found);
  }
}
