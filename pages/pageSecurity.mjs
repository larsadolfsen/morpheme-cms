import { pagePolicy, scriptHashes, withPolicy } from '../lib/csp.mjs';
import { withIcons } from '../lib/materialAssets.mjs';
import { PICK } from '../theme/components/pickPosts.mjs';
import headers from './_headers.txt?raw';

const EVERY_PAGE = [...headers.match(/^\/\*\r?\n((?:[ \t]+.*\r?\n)+)/m)[1].matchAll(/([\w-]+):[ \t]*(.*\S)/g)];
const BUILT = [...'__MO_BUILT_SCRIPTS__'.split(' '), ...scriptHashes(`<script>${PICK}</script>`)];

/** @type {import('astro').MiddlewareHandler} */
export const onRequest = async ({ isPrerendered, locals, url }, next) => {
  const response = await next();
  if (isPrerendered || !response.headers.get('content-type')?.startsWith('text/html')) return response;
  const text = await response.text();
  const html = locals.assets ? await withIcons(text, locals.assets, url.origin) : text;
  const page = new Response(withPolicy(html, pagePolicy(html, { site: __CSP_SOURCES__, built: BUILT })) ?? html, response);
  page.headers.delete('content-length');
  for (const [, name, value] of EVERY_PAGE) page.headers.set(name, value);
  return page;
};
