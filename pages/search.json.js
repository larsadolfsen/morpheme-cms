import { getPages, getPosts } from '@morphemecms/cms/site/content';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { standardPaths } from '@morphemecms/cms/site/standardPages';

export async function GET() {
  const [posts, pages] = await Promise.all([getPosts(), getPages({ previews: false })]);
  const found = [
    ...pages
      .filter(
        (page) => page.data.path !== standardPaths.notFound && !page.data.noindex && !page.data.unlisted && !isNoindex(page.data.path),
      )
      .map((page) => ({ name: page.data.title, description: page.data.description, url: page.data.path })),
    ...posts
      .filter((post) => !post.data.noindex)
      .map((post) => ({ name: post.data.title, description: post.data.description, url: `/${post.id}/` })),
  ];
  return new Response(JSON.stringify(found), { headers: { 'Content-Type': 'application/json' } });
}
