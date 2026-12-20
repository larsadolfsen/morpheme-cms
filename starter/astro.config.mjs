// @ts-check
// The site's Astro config: the CMS's (@morphemecms/cms/astro.mjs), from this site's src/site/, src/data/ and src/themes/, with
// the Cloudflare adapter, which renders the pages that are not files from the database. The static site stays in dist/, the
// server code and the Worker's generated configuration go to dist-server/. The adapter adds no binding of its own (no
// sessions, no image binding); prerendering runs in Node, which the CMS's build needs.
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import { siteConfig } from '@morphemecms/cms/astro.mjs';

const site = await siteConfig();

export default {
  ...site,
  build: { ...site.build, client: './', server: '../dist-server/' },
  session: false,
  cache: { provider: cacheCloudflare() },
  adapter: cloudflare({ prerenderEnvironment: 'node', imageService: 'passthrough' }),
};
