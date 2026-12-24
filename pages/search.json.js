import { getPages, getPosts } from '@morphemecms/cms/site/content';
import { isNoindex } from '@morphemecms/cms/site/noindex.mjs';
import { standardPaths } from '@morphemecms/cms/site/standardPages';

export async function fileEntries() {
  const [posts, pages] = await Promise.all([getPosts(), getPages({ previews: false })]);
  return [
    ...pages
      .filter((page) => page.data.path !== standardPaths.notFound && !page.data.noindex && !isNoindex(page.data.path))
      .map((page) => ({ name: page.data.title, description: page.data.description, url: page.data.path })),
    ...posts
      .filter((post) => !post.data.noindex)
      .map((post) => ({ name: post.data.title, description: post.data.description, url: `/${post.id}/` })),
  ];
}

export const searchResponse = (found) => new Response(JSON.stringify(found), { headers: { 'Content-Type': 'application/json' } });

export const GET = async () => searchResponse(await fileEntries());
