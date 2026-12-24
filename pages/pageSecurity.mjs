import { LOADER, withCriticalCss } from '../lib/criticalCss.mjs';
import { pageExtractor } from '../lib/criticalExtract.mjs';
import { pagePolicy, scriptHashes, withPolicy } from '../lib/csp.mjs';
import { withImageLoading } from '../lib/imageLoading.mjs';
import { withIcons } from '../lib/materialAssets.mjs';
import { PICK } from '../theme/components/pickPosts.mjs';
import headers from './_headers.txt?raw';

const EVERY_PAGE = [...headers.match(/^\/\*\r?\n((?:[ \t]+.*\r?\n)+)/m)[1].matchAll(/([\w-]+):[ \t]*(.*\S)/g)];
const IMAGES = __MO_IMAGE_LOADING__;
const BUILT = [
  ...'__MO_BUILT_SCRIPTS__'.split(' '),
  ...scriptHashes(`<script>${PICK}</script><script>${IMAGES}</script><script>${LOADER}</script>`),
];

let extractor;

/** The drawn page with its own critical CSS inline, as a built page has it; as it is when that cannot be made.
 * @param {string} html @param {{ fetch: (url: URL) => Promise<Response> }} assets the built files @param {string} origin */
async function withPageCss(html, assets, origin) {
  const read = async (path) => {
    const response = await assets.fetch(new URL(path, origin));
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.text();
  };
  extractor ??= pageExtractor(read).catch(() => undefined);
  const extract = await extractor;
  return (extract && (await withCriticalCss(html, read, extract))) || html;
}

/** @type {import('astro').MiddlewareHandler} */
export const onRequest = async ({ isPrerendered, locals, url }, next) => {
  const response = await next();
  if (isPrerendered) return response;
  let body = response.body;
  if (response.headers.get('content-type')?.startsWith('text/html')) {
    const text = withImageLoading(await response.text(), IMAGES);
    const html = locals.assets ? await withPageCss(await withIcons(text, locals.assets, url.origin), locals.assets, url.origin) : text;
    body = withPolicy(html, pagePolicy(html, { site: __CSP_SOURCES__, built: BUILT })) ?? html;
  }
  const page = new Response(body, response);
  page.headers.delete('content-length');
  for (const [, name, value] of EVERY_PAGE) page.headers.set(name, value);
  return page;
};
