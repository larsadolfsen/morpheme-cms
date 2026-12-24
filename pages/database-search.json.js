import { env } from 'cloudflare:workers';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { standardPaths } from '@morphemecms/cms/site/standardPages';
import { LISTS_TAG, PAGE_MAX_AGE, PAGES_TAG } from '@morphemecms/cms/lib/storage/cacheTags.mjs';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { withDatabaseEntries } from '@morphemecms/cms/lib/searchIndex.mjs';
import { fileEntries, searchResponse } from './search.json.js';

export const prerender = false;

export async function GET({ cache }) {
  const found = await withDatabaseEntries(
    await fileEntries(),
    lazyGateway(async () => env.CONTENT),
    (url) => url === standardPaths.notFound || isNoindex(url),
  );
  cache.set({ maxAge: PAGE_MAX_AGE, tags: [PAGES_TAG, LISTS_TAG] });
  return searchResponse(found);
}
