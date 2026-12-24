import { pagePolicy, scriptHashes, withPolicy } from '../lib/csp.mjs';
import { withImageLoading } from '../lib/imageLoading.mjs';
import { PICK } from '../theme/components/pickPosts.mjs';
import headers from './_headers.txt?raw';

const EVERY_PAGE = [...headers.match(/^\/\*\r?\n((?:[ \t]+.*\r?\n)+)/m)[1].matchAll(/([\w-]+):[ \t]*(.*\S)/g)];
const IMAGES = __MO_IMAGE_LOADING__;
const BUILT = [...'__MO_BUILT_SCRIPTS__'.split(' '), ...scriptHashes(`<script>${PICK}</script><script>${IMAGES}</script>`)];

/** @type {import('astro').MiddlewareHandler} */
export const onRequest = async ({ isPrerendered }, next) => {
  const response = await next();
  if (isPrerendered || !response.headers.get('content-type')?.startsWith('text/html')) return response;
  const html = withImageLoading(await response.text(), IMAGES);
  const page = new Response(withPolicy(html, pagePolicy(html, { site: __CSP_SOURCES__, built: BUILT })) ?? html, response);
  page.headers.delete('content-length');
  for (const [, name, value] of EVERY_PAGE) page.headers.set(name, value);
  return page;
};
