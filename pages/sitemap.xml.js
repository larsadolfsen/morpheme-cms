import { getCategories, getPages, getPosts, postPath } from '@morphemecms/cms/site/content';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { isStandardPath } from '@morphemecms/cms/site/standardPages';
import { hiddenFromSearch } from '@morphemecms/cms/lib/status.mjs';
import { config } from '@site/config';
import { isBuildable, isBuildableTag } from '@morphemecms/cms/site/buildable.mjs';

const BUILT = config.deploy?.pages === 'html';

const listed = (path, data, kind) => !hiddenFromSearch(data, kind) && !isNoindex(path) && (!data.canonical || data.canonical === path);

export async function GET({ site }) {
  const [pages, posts, categories] = await Promise.all([getPages({ previews: false }), getPosts({ unlisted: true }), getCategories()]);
  const entries = [
    ...pages.filter(({ data }) => !isStandardPath(data.path) && listed(data.path, data, 'page')).map(({ data }) => data.path),
    ...posts.filter((post) => listed(postPath(post), post.data, 'post')).map(postPath),
  ];
  const tags = categories.map(({ slug }) => slug);
  const paths = [
    ...(BUILT ? entries.filter(isBuildable) : entries),
    ...(BUILT ? tags.filter(isBuildableTag) : tags).map((slug) => `/blog/tags/${slug}/`),
  ];
  const urls = paths.map((path) => `<url><loc>${new URL(path, site).href.replaceAll('&', '&amp;')}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
