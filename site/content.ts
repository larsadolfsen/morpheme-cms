import { getCollection, type CollectionEntry } from 'astro:content';
import footer from '@data/footer.json';
import { categories, isBlogCategory } from './categories';
import { displayTitle } from './text';
import { isPreview } from './noindex.mjs';
import { renamedPreview } from '../lib/previewAddress.mjs';
import { isUnlisted, stateOf } from '@morphemecms/cms/lib/status.mjs';
import { filledImage } from '@morphemecms/cms/src/imageAlt.mjs';
import { pageH1 } from '@morphemecms/cms/src/sections.mjs';
import { h1Section, h1SectionColor, withoutH1 } from '@morphemecms/cms/lib/without-h1.mjs';
import { lazyGateway } from '@morphemecms/cms/lib/storage/lazyGateway.mjs';
import { blockRows, drawable, entriesWithRows, headerRows, readAt, readingWithFiles } from '@morphemecms/cms/lib/storage/pageBody.mjs';
import { bodyOf } from '@morphemecms/cms/lib/storage/markdownExport.mjs';
import { headerFromFiles } from '@morphemecms/cms/lib/storage/headerDocuments.mjs';
import { headerLayout, mainMenuId, navItems } from './header.mjs';
import { cookieItem, cookieList } from './cookieList';
import { COOKIE_LIST, cookieFields } from '@morphemecms/cms/lib/storage/cookieList.mjs';
import type { CookieItem, SiteMenu } from '@morphemecms/cms/src/standard/site';
import { idOwners, pageIdOf } from '@morphemecms/cms/lib/storage/pageFileIds.mjs';
import { lookupBy } from '@morphemecms/cms/lib/storage/liveLoader.mjs';
import { referencesIn, selected } from '@morphemecms/cms/lib/storage/storage.mjs';
import { LISTS_TAG } from '@morphemecms/cms/lib/storage/cacheTags.mjs';
import { bundledGateway } from '@morphemecms/cms/lib/storage/buildGateway.mjs';
import { once, oncePerPage, readTags } from '@morphemecms/cms/lib/requestOnce.mjs';
import type { GatewayResult } from '@morphemecms/cms/lib/gateway/storage.mjs';
import {
  drawnPromotions,
  isOpened,
  LAST_PUBLISHED,
  placeOf,
  promotionBlockName,
  PROMOTIONS,
  promotionsFor,
  promotionsIn,
  reopenedOn,
  withoutDeadActions,
  withoutDeadButtons,
} from '@morphemecms/cms/lib/promotions.mjs';
import { appIdOf, blockNameOf } from '@morphemecms/cms/lib/appId.mjs';
import { active } from './apps';
import { config } from './siteConfig.mjs';

export { displayTitle, openingText } from './text';
export { h1Section, h1SectionColor, stateOf, withoutH1 };
export type { NavItem } from './header.mjs';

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
    return bodyOf(held, await blockRows(database!, [held]));
  });

export const cookieItems = (): Promise<CookieItem[]> =>
  once('cookies', async () => {
    readTags(COOKIE_LIST);
    const found = (await database?.get(VISITOR, { id: COOKIE_LIST })) as GatewayResult | undefined;
    if (found && !found.ok) throw new Error(found.error.message);
    const entries: Record<string, unknown>[] | undefined = found?.value?.itemListElement;
    return entries ? entries.map((entry) => cookieItem(cookieFields(entry))) : cookieList;
  });

export const cookieListSource = (built?: boolean) => (built && database ? '/cookie-list.json' : undefined);

const dataFiles = bundledGateway(
  import.meta.glob<string>(
    [
      '/src/data/site.json',
      '/src/data/headers/*.json',
      '/src/data/menus/*.json',
      '/src/data/promotions/*.json',
      '/src/drafts/data/promotions/*.json',
    ],
    { query: '?raw', import: 'default' },
  ),
);
const headerFile = Object.values(import.meta.glob<Record<string, unknown>>('/src/data/header.json', { eager: true, import: 'default' }))[0];
type Held = NonNullable<Awaited<ReturnType<typeof headerRows>>>;
const fileHeaders = new Map<string, Held>();
const layouts = new WeakMap<Held, ReturnType<typeof headerLayout>>();

const fileHeader = async (pageHeader = '') => {
  let held = fileHeaders.get(pageHeader);
  if (!held) {
    held = ((await headerRows(dataFiles, pageHeader)) ?? headerFromFiles(headerFile)) as Held;
    fileHeaders.set(pageHeader, held);
  }
  return held;
};

const heldHeader = (pageHeader?: string) =>
  once(`header:${pageHeader ?? ''}`, async () => (database && (await headerRows(database, pageHeader))) || fileHeader(pageHeader));

/** The header a page shows, as the app bars it draws: the one the site keeps in its database or data files, else `src/data/header.json`'s. */
export const headerFor = async (pageHeader?: string) => {
  const held = await heldHeader(pageHeader);
  let layout = layouts.get(held);
  if (!layout) {
    layout = headerLayout(held.header, held.rows, (text) => bodyOf({ text, url: '' }, held.rows));
    layouts.set(held, layout);
  }
  return layout;
};

/** The ID of each page and post kept in a file, by the file's path. */
const fileIds = () =>
  once('fileIds', async () => {
    const entries = await Promise.all([getCollection('pages'), getCollection('blog')]);
    const files = entries.flat().map(({ filePath, data }) => ({ path: filePath!, ids: data.id ? [data.id] : [] }));
    const owners = idOwners(files);
    return new Map(files.map(({ path, ids }) => [path, pageIdOf(path, ids, owners)]));
  });

const idOf = async (entry: { rowIds?: string[]; filePath?: string }) => entry.rowIds?.[0] ?? (await fileIds()).get(entry.filePath!)!;

/** A published menu's name and its items as they are drawn, from the database, else the data files; no items when neither has it. */
export const siteMenu = (id: string) =>
  once(`menu:${id}`, async (): Promise<SiteMenu> => {
    readTags(id);
    const menu = (database && (await lookupBy(database, VISITOR)([id])).get(id)) || (await lookupBy(dataFiles, VISITOR)([id])).get(id);
    if (!menu) return { items: [] };
    const wanted = [...referencesIn(menu.hasPart)];
    readTags(...wanted);
    const targets = new Map<string, { name: string; url: string }>();
    for (const page of await allPages()) targets.set(await idOf(page), { name: displayTitle(page.data.title), url: page.data.path });
    if (wanted.some((ref) => !targets.has(ref)))
      for (const post of await allPosts()) targets.set(await idOf(post), { name: post.data.title, url: postPath(post) });
    return { name: menu.name, items: navItems(menu.hasPart, targets) };
  });

/** The items of the menu the site's default header shows. */
export const mainMenu = async () => {
  const { header, rows } = await heldHeader();
  const id = mainMenuId(header, rows);
  return id ? (await siteMenu(id)).items : [];
};

export async function movedTo(path: string): Promise<string | undefined> {
  const held = (await database?.urls(VISITOR)) as GatewayResult | undefined;
  if (held && !held.ok) throw new Error(held.error.message);
  if (!held?.value.includes(path)) return undefined;
  const found = (await database?.get(VISITOR, { url: path })) as GatewayResult | undefined;
  if (found && !found.ok) throw new Error(found.error.message);
  const page = found?.ok ? found.value : undefined;
  return page && page.url !== path ? page.url : undefined;
}

const allPosts = () =>
  once('posts', async (): Promise<Post[]> => {
    const files = await getCollection('blog', ({ data }) => stateHere(data) === 'published');
    return database ? ((await entriesWithRows(database, files, { type: 'BlogPosting', addressOf: postPath })) as Post[]) : files;
  });

export const postAt = async (path: string) =>
  readAt(
    path,
    drawable(
      database,
      (await allPosts()).find((p) => postPath(p) === path),
    ),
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

export const pageAt = async (path: string) => readAt(path, drawable(database, (await pagesByPath()).get(path)));

/** The page a site can't be without (front, blog, 404): its file when the database holds its address but shows nothing there. */
export const standardPageAt = async (path: string) =>
  (await pageAt(path)) ??
  drawable(
    database,
    (await pageFiles()).find((p) => p.data.path === path),
  );

export async function getPages({ previews = true } = {}): Promise<Page[]> {
  readTags(LISTS_TAG);
  return (await allPages()).filter((p) => previews || !isPreview(p.data.path));
}

type Promotion = Record<string, any>;

const EDITOR = { kind: 'account' } as const;
const listed = async (source: typeof dataFiles, reader: { kind: string }, sort?: object): Promise<Promotion[]> => {
  const found = (await source.list(reader, { type: 'WebPageElement', filter: PROMOTIONS, sort })) as GatewayResult;
  if (!found.ok) throw new Error(found.error.message);
  return found.value;
};
const idsOf = (promotions: Promotion[]) => new Set<string>(promotions.map((promotion) => promotion['@id']));

let fromFiles: Promise<{ live: Promotion[]; ids: Set<string> }> | undefined;
const filePromotions = () =>
  (fromFiles ??= Promise.all([listed(dataFiles, VISITOR, LAST_PUBLISHED), listed(dataFiles, EDITOR)]).then(([live, all]) => ({
    live,
    ids: idsOf(all),
  })));
const rowPromotionIds = () => once('promotionIds', async () => (database ? idsOf(await listed(database, EDITOR)) : new Set<string>()));

const appBlocks = Object.keys(import.meta.glob('/src/apps/*/blocks/*/View.tsx'))
  .filter((file) => active.includes(appIdOf(file)))
  .map(blockNameOf);

/** The promotions a visitor may see that have a block to draw them, the one published last first. */
export const livePromotions = () =>
  once('promotions', async (): Promise<Promotion[]> => {
    const [{ live: files }, rows] = await Promise.all([filePromotions(), database ? listed(database, VISITOR, LAST_PUBLISHED) : []]);
    const held = files.length ? await rowPromotionIds() : new Set<string>();
    const live = [...rows, ...files.filter((file) => !held.has(file['@id']))];
    return drawnPromotions(selected(live, { sort: LAST_PUBLISHED }), appBlocks);
  });

const withImages = async (promotions: Promotion[]): Promise<Promotion[]> => {
  const ids = promotions.flatMap(({ image }) => image?.['@id'] ?? []);
  if (!ids.length) return promotions;
  readTags(...ids);
  const [files, rows] = await Promise.all([dataFiles, database].map((source) => source && lookupBy(source, VISITOR)(ids)));
  return promotions.map((promotion) => {
    const id = promotion.image?.['@id'];
    const record = id && (rows?.get(id) ?? files?.get(id));
    return record ? { ...promotion, image: filledImage(promotion.image, record) } : promotion;
  });
};

const linkedIds = () => oncePerPage('linkedIds', async () => new Set<string>());

const goneFrom = async (html: string, body = '', ids: string[]) => {
  const missing = ids.filter((id) => id !== 'top' && !html.includes(` id="${id}"`) && !body.includes(`{#${id}`));
  if (!missing.length) return new Set<string>();
  const [files, rows] = await Promise.all([dataFiles, database].map((source) => source && lookupBy(source, VISITOR)(missing)));
  return new Set(missing.filter((id) => !files?.has(id) && !rows?.has(id)));
};

/**
 * The parts of a page's HTML without the buttons that lead nowhere, and the promotions the page holds: those it shows by itself, and those a
 * button in its HTML opens, each with its place on the screen, whether it shows by itself, and whether a button in the corner can open it again.
 */
export const withPromotions = async (url: URL, parts: string[]) => {
  const drawn = parts.join('');
  const published = await livePromotions();
  const linked = [...(await linkedIds())];
  if (!published.length && !linked.length) return { html: parts, promotions: [] };
  const path = decodeURI(url.pathname).replace(/\/?$/, '/');
  const page = (await pagesByPath()).get(path);
  const post = page ? undefined : (await allPosts()).find((p) => postPath(p) === path);
  const entry = page ?? post;
  const targets = published.flatMap(({ potentialAction = [] }) => potentialAction.map((action: Promotion) => action.target ?? ''));
  const gone = await goneFrom(drawn, entry?.body, [
    ...linked,
    ...targets.filter((target: string) => /^#./.test(target)).map((target: string) => target.slice(1)),
  ]);
  const html = parts.map((part) => withoutDeadButtons(part, gone));
  const live = withoutDeadActions(published, gone);
  const here = { id: entry && (await idOf(entry)), url, tags: post?.data.categories ?? [] };
  const shown = promotionsFor(live, here);
  const reopened = reopenedOn(live, here);
  const byThemselves = idsOf(shown);
  const again = idsOf(reopened);
  const promotions = (await withImages(promotionsIn(live, [...reopened, ...shown], html.join('')))).map((promotion) => ({
    promotion,
    block: promotionBlockName(promotion)!,
    opens: isOpened(promotion),
    place: placeOf(promotion),
    byItself: byThemselves.has(promotion['@id']),
    reopens: again.has(promotion['@id']),
  }));
  return { html, promotions };
};

/** The promotion an address like `#g1h2` opens, `null` when it can't open now, or nothing when the address isn't a promotion's. */
export const promotionOpened = async (href = ''): Promise<{ id: string; name: string } | null | undefined> => {
  if (!/^#./.test(href)) return undefined;
  const id = href.slice(1);
  const live = (await livePromotions()).find((promotion) => promotion['@id'] === id);
  if (live) return isOpened(live) ? { id, name: live.name } : null;
  const [files, rows] = await Promise.all([filePromotions(), rowPromotionIds()]);
  if (files.ids.has(id) || rows.has(id)) return null;
  (await linkedIds()).add(id);
  return undefined;
};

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
