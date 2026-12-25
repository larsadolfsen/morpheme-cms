import { getCollection, type CollectionEntry } from 'astro:content';
import footer from '@data/footer.json';
import menu from '@data/menu.json';
import { categories, isBlogCategory } from './categories';
import { displayTitle } from './text';
import { isPreview } from './noindex.mjs';
import { renamedPreview } from '../lib/previewAddress.mjs';
import { isUnlisted, stateOf } from '@morphemecms/cms/lib/status.mjs';
import { pageH1 } from '@morphemecms/cms/src/sections.mjs';
import { h1Section, h1SectionColor, withoutH1 } from '@morphemecms/cms/lib/without-h1.mjs';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { blockRows, bodyOf, entriesWithRows, headerRows, readAt, readingWithFiles } from '@morphemecms/cms/lib/storage/pageBody.mjs';
import { headerFromFiles } from '@morphemecms/cms/lib/storage/headerDocuments.mjs';
import { headerLayout, headerSidebar } from './header.mjs';
import { lookupBy } from '@morphemecms/cms/lib/storage/liveLoader.mjs';
import { LISTS_TAG } from '@morphemecms/cms/lib/storage/cacheTags.mjs';
import { bundledGateway } from '@morphemecms/cms/lib/storage/buildGateway.mjs';
import { once, readTags } from '@morphemecms/cms/lib/requestOnce.mjs';
import type { GatewayResult } from '@morphemecms/cms/lib/gateway/storage.mjs';
import { config } from './siteConfig.mjs';

export { displayTitle, openingText } from './text';
export { h1Section, h1SectionColor, stateOf, withoutH1 };

type FromRow = { rowIds?: string[]; load?: () => Promise<void> };
export type Post = CollectionEntry<'blog'> & FromRow;
export type Page = CollectionEntry<'pages'> & { data: { path: string } } & FromRow;

export const postPath = (post: Post) => `/${post.id}/`;

const stateHere = (data: { status?: string; publishAt?: string }) => {
  const state = stateOf(data);
  return state === 'draft' && import.meta.env.DEV ? 'published' : state;
};

const VISITOR = { kind: 'visitor' } as const;

const opened =
  config.storage?.content === 'github'
    ? undefined
    : lazyGateway(() =>
        import('cloudflare:workers').then(
          ({ env }) => env.CONTENT,
          () => undefined,
        ),
      );
const database = opened && { ...opened, urls: (reader: typeof VISITOR) => once('urls', () => opened.urls(reader)) };

export const reading =
  database &&
  readingWithFiles(database, bundledGateway(import.meta.glob<string>('/src/content/blog/**/*.md', { query: '?raw', import: 'default' })));

/** The footer's Markdown: the database's on a site that keeps its content there, else `src/data/footer.json`'s. */
export const footerText = (): Promise<string> =>
  once('footer', async () => {
    const found = (await database?.get(VISITOR, { id: 'footer' })) as GatewayResult | undefined;
    if (found && !found.ok) throw new Error(found.error.message);
    const held = found?.value;
    if (held?.text === undefined) return footer.text ?? '';
    return bodyOf(held, await blockRows(lookupBy(database, VISITOR), [held]));
  });

const dataFiles = bundledGateway(
  import.meta.glob<string>(['/src/data/site.json', '/src/data/headers/*.json'], { query: '?raw', import: 'default' }),
);
const headerFile = Object.values(import.meta.glob<Record<string, unknown>>('/src/data/header.json', { eager: true, import: 'default' }))[0];
const fileLayouts = new Map<string, ReturnType<typeof layoutOf>>();

const layoutOf = ({ header, rows }: NonNullable<Awaited<ReturnType<typeof headerRows>>>) => {
  const drawn = (text: string) => bodyOf({ text, url: '' }, rows);
  return { bars: headerLayout(header, rows, drawn), sidebar: headerSidebar(header, rows, drawn) };
};

const fileLayout = async (pageHeader = '') => {
  let layout = fileLayouts.get(pageHeader);
  if (!layout) {
    layout = layoutOf((await headerRows(dataFiles, pageHeader)) ?? headerFromFiles(headerFile, menu));
    fileLayouts.set(pageHeader, layout);
  }
  return layout;
};

/** The header a page shows, as the app bars it draws: the one the site keeps in its database or data files, else `src/data/header.json`'s. */
export const headerFor = (pageHeader?: string) =>
  once(`header:${pageHeader ?? ''}`, async () => {
    const found = database && (await headerRows(database, pageHeader));
    return found ? layoutOf(found) : fileLayout(pageHeader);
  });

export async function movedTo(path: string): Promise<string | undefined> {
  const held = (await database?.urls(VISITOR)) as GatewayResult | undefined;
  if (held && !held.ok) throw new Error(held.error.message);
  if (!held?.value.includes(path)) return undefined;
  const found = (await database?.get(VISITOR, { url: path })) as GatewayResult | undefined;
  if (found && !found.ok) throw new Error(found.error.message);
  const page = found?.ok ? found.value : undefined;
  return page?.previousUrls?.some((old: { url: string }) => old.url === path) ? page.url : undefined;
}

const allPosts = () =>
  once('posts', async (): Promise<Post[]> => {
    const files = await getCollection('blog', ({ data }) => stateHere(data) === 'published');
    return database ? ((await entriesWithRows(database, files, { type: 'BlogPosting', addressOf: postPath })) as Post[]) : files;
  });

export const postAt = async (path: string) =>
  readAt(
    path,
    (await allPosts()).find((p) => postPath(p) === path),
  );

export async function getPosts({ unlisted = false } = {}): Promise<Post[]> {
  readTags(LISTS_TAG);
  const posts = await allPosts();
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

const pageFiles = () =>
  once('pageFiles', async () => {
    const files = (await getCollection('pages', ({ data }) => stateHere(data) === 'published')) as Page[];
    for (const page of files) page.data.path = renamedPreview(page.data.path ?? `/${page.id}/`);
    return files;
  });

const allPages = () =>
  once('pages', async (): Promise<Page[]> => {
    const files = await pageFiles();
    return database
      ? ((await entriesWithRows(database, files, { type: 'WebPage', addressOf: (page) => page.data.path })) as Page[])
      : files;
  });

const pagesByPath = () => once('pagesByPath', async () => new Map((await allPages()).map((p) => [p.data.path, p])));

export const pageAt = async (path: string) => readAt(path, (await pagesByPath()).get(path));

/** The page a site can't be without (front, blog, 404): its file when the database holds its address but shows nothing there. */
export const standardPageAt = async (path: string) => (await pageAt(path)) ?? (await pageFiles()).find((p) => p.data.path === path);

export async function getPages({ previews = true } = {}): Promise<Page[]> {
  readTags(LISTS_TAG);
  return (await allPages()).filter((p) => previews || !isPreview(p.data.path));
}

const categoryNames = new Map(categories.map((c) => [c.slug, c.name]));
export const categoryName = (slug: string) => categoryNames.get(slug) ?? slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

export async function getCategories() {
  const posts = await getPosts();
  const counts = new Map<string, number>();
  for (const p of posts) for (const c of p.data.categories.filter(isBlogCategory)) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([slug, count]) => ({ slug, name: categoryName(slug), count }));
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
