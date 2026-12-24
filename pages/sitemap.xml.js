import { getCategories, getPages, getPosts, postPath } from '@morphemecms/cms/site/content';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { standardPaths } from '@morphemecms/cms/site/standardPages';
import { hiddenFromSearch } from '@morphemecms/cms/lib/status.mjs';

const listed = (path, data, kind) => !hiddenFromSearch(data, kind) && !isNoindex(path) && (!data.canonical || data.canonical === path);

export async function GET({ site }) {
  const [pages, posts, categories] = await Promise.all([getPages({ previews: false }), getPosts({ unlisted: true }), getCategories()]);
  const standard = [standardPaths.front, standardPaths.blog, standardPaths.notFound];
  const main = [
    [standardPaths.front, '/'],
    [standardPaths.blog, '/blog/'],
  ].filter(([path, shown]) => {
    const data = pages.find((page) => page.data.path === path)?.data ?? {};
    return !hiddenFromSearch(data, 'page') && !isNoindex(shown) && [undefined, path, shown].includes(data.canonical);
  });
  const paths = [
    ...main.map(([, shown]) => shown),
    ...pages.filter(({ data }) => !standard.includes(data.path) && listed(data.path, data, 'page')).map(({ data }) => data.path),
    ...posts.filter((post) => listed(postPath(post), post.data, 'post')).map(postPath),
    ...categories.map((category) => `/blog/tags/${category.slug}/`),
  ];
  const urls = paths.map((path) => `<url><loc>${new URL(path, site).href.replaceAll('&', '&amp;')}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
