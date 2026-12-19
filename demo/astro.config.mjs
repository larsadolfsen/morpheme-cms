// @ts-check
// The demo is a static site: its Worker is the CMS's own (wrangler.jsonc at the package root), so it builds without the starter's adapter.
import { siteConfig } from '@morphemecms/cms/astro.mjs';

export default await siteConfig();
