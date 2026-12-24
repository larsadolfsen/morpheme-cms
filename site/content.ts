import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, isBlogCategory } from './categories';
import { displayTitle } from './text';
import { isPreview } from './noindex.mjs';
import { renamedPreview } from '../lib/previewAddress.mjs';
import { isUnlisted, stateOf } from '@morphemecms/cms/lib/status.mjs';
import { pageH1 } from '@morphemecms/cms/src/sections.mjs';
import { h1Section, h1SectionColor, withoutH1 } from '@morphemecms/cms/lib/without-h1.mjs';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { entriesWithRows } from '@morphemecms/cms/lib/storage/pageBody.mjs';
import { config } from './siteConfig.mjs';

export { displayTitle, openingText } from './text';
export { h1Section, h1SectionColor, stateOf, withoutH1 };

export type Post = CollectionEntry<'blog'>;
export type Page = CollectionEntry<'pages'> & { data: { path: string } };

export const postPath = (post: Post) => `/${post.id}/`;

const stateHere = (data: { status?: string; publishAt?: string }) => {
  const state = stateOf(data);
  return state === 'draft' && import.meta.env.DEV ? 'published' : state;
};

const database =
  config.storage?.content === 'github'
    ? undefined
    : lazyGateway(() =>
        import('cloudflare:workers').then(
          ({ env }) => env.CONTENT,
          () => undefined,
        ),
      );

export async function getPosts({ unlisted = false, rows = true } = {}) {
  let posts = await getCollection('blog', ({ data }) => stateHere(data) === 'published');
  if (rows && database) posts = (await entriesWithRows(database, posts, { type: 'BlogPosting', addressOf: postPath })) as Post[];
  return posts.filter(({ data }) => unlisted || !isUnlisted(data)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function postsFor(
  { show = 'categories', categories = [], order = 'newest', picked = [] }: PostChoice,
  count: number,
): Promise<{ posts: Post[]; random: boolean }> {
  const posts = await getPosts();
  if (show === 'picked') return { posts: picked.map((id) => posts.find((p) => p.id === id)).filter((p) => p !== undefined), random: false };
  const pool = posts.filter((p) => !categories.length || p.data.categories.some((c) => categories.includes(c)));
  const random = order === 'random' && pool.length > count;
  return { posts: random ? pool : pool.slice(0, count), random };
}
export type PostChoice = {
  show?: 'all' | 'categories' | 'picked';
  categories?: string[];
  count?: string;
  order?: 'newest' | 'random';
  picked?: string[];
  link?: string;
};

export async function getPages({ previews = true, rows = true } = {}): Promise<Page[]> {
  let pages = (await getCollection('pages', ({ data }) => stateHere(data) === 'published')) as Page[];
  for (const page of pages) page.data.path = renamedPreview(page.data.path ?? `/${page.id}/`);
  if (rows && database)
    pages = (await entriesWithRows(database, pages, { type: 'WebPage', addressOf: (page) => page.data.path })) as Page[];
  return previews ? pages : pages.filter((p) => !isPreview(p.data.path));
}

const categoryNames = new Map(categories.map((c) => [c.slug, c.name]));
export const categoryName = (slug: string) => categoryNames.get(slug) ?? slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

export async function getCategories() {
  const posts = await getPosts({ rows: false });
  const counts = new Map<string, number>();
  for (const p of posts) for (const c of p.data.categories.filter(isBlogCategory)) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([slug, count]) => ({ slug, name: categoryName(slug), count }));
}

export function parentPage(page: Page, all: Page[]) {
  const folder = page.data.path.replace(/[^/]+\/$/, '');
  if (folder === '/') return undefined;
  return all.find((p) => p.data.path === folder);
}

export const pageHeading = (page: Page) => pageH1(page.body ?? '').heading ?? displayTitle(page.data.title);

export const pageHeadingHtml = (page: Page): string | undefined => pageH1(page.body ?? '').html;

export const testimonialId = (t: { name: string }) =>
  t.name
    .toLowerCase()
    .replace(/\u00e6/g, 'ae')
    .replace(/\u00f8/g, 'oe')
    .replace(/\u00e5/g, 'aa')
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
