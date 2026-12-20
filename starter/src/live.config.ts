import { defineLiveCollection } from 'astro/content/config';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { liveLoader } from '@morphemecms/cms/lib/storage/liveLoader.mjs';

const content = lazyGateway(async () => (await import('cloudflare:workers')).env.CONTENT);

export const collections = {
  webpages: defineLiveCollection({ loader: liveLoader(content, { type: 'WebPage' }) }),
  websites: defineLiveCollection({ loader: liveLoader(content, { type: 'WebSite' }) }),
};
