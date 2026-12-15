import type { ListedPost, SourceItem, StandardSite } from '../src/standard/site';
import { libraryAltPart } from '../src/imageAlt.mjs';
import { itemOfEntry } from '../src/standard/rows/rows.mjs';
import { asRowsOf, isEntryPath, parseDefinition } from '../lib/ownList.mjs';
import {
  categoryName,
  displayTitle,
  getCategories,
  getPages,
  getPosts,
  openingText,
  pageHeading,
  postPath,
  postsFor,
  testimonialId,
  type Page,
  type Post,
} from '../site/content';
import { allPostsCategory, allPostsLink } from '../site/home';
import { altFor, libraryAlt, libraryImages, placeholderOf, responsive } from '../site/images.mjs';
import { readingMinutes } from '../site/format';
import { testimonials, testimonialsPath } from '../site/testimonials';
import { cookieList } from '../site/cookieList';
import { PREVIEW } from '../site/noindex.mjs';
import { blockTexts, nav, site } from '../site/site';
import { popups } from '../site/popups';
import { opensOf } from '@site/opens';

const listedPost = (p: Post): ListedPost => ({
  href: postPath(p),
  title: p.data.title,
  description: p.data.description,
  image: p.data.image,
  imageAlt: p.data.image ? altFor(p.data.image, { alt: p.data.imageAlt, decorative: p.data.imageDecorative }).alt || undefined : undefined,
  date: p.data.date.toISOString(),
  minutes: readingMinutes(p.body),
});

let pages: Promise<Map<string, Page>> | undefined;
let tagPages: Promise<Set<string>> | undefined;
const byPath = () => (pages ??= getPages().then((all) => new Map(all.map((p) => [p.data.path, p]))));

type AsRows = { title: string; text?: string; icon?: string; href?: string; tags?: string };
const rowLists = new Map<string, { folder: string; asRows: AsRows }>(
  Object.values(
    import.meta.glob<{ lists?: { id: string; folder: string; asRows?: AsRows }[] }>('/src/apps/*/app.json', {
      eager: true,
      import: 'default',
    }),
  )
    .flatMap((manifest) => manifest.lists ?? [])
    .flatMap((l) => (l.asRows ? [[l.id, { folder: l.folder, asRows: l.asRows }] as const] : [])),
);
const dataFiles = import.meta.glob<Record<string, unknown>>('@data/*/*.json', { import: 'default' });
const ownDefinitions = import.meta.glob<string>('@data/*/_list.json', { query: '?raw', import: 'default' });

export const standard: StandardSite = {
  texts: blockTexts,
  async source(id): Promise<{ items: SourceItem[]; page?: string }> {
    if (id === 'posts') {
      const items = (await getPosts()).map((p) => ({ ...listedPost(p), text: p.data.description, tags: p.data.categories }));
      return { items, page: this.posts.all({}).href };
    }
    if (id === 'testimonials') {
      const items = testimonials.map((t) => ({
        title: t.name,
        text: t.quote[0],
        href: `${testimonialsPath}#${testimonialId(t)}`,
        tags: t.categories,
      }));
      return { items, page: testimonialsPath };
    }
    let list = rowLists.get(id);
    if (!list) {
      const file = Object.keys(ownDefinitions).find((f) => f.split('/').slice(-2)[0] === id);
      const { definition } = file ? parseDefinition(await ownDefinitions[file]()) : {};
      if (!definition) return { items: [] };
      list = { folder: id, asRows: asRowsOf(definition) };
    }
    const folder = list.folder.split('/').pop();
    const entries = await Promise.all(
      Object.entries(dataFiles)
        .filter(([file]) => isEntryPath(file) && file.split('/').slice(-2)[0] === folder)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(async ([, load]) => load()),
    );
    entries.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    return { items: entries.map((e) => itemOfEntry(e, list.asRows) as SourceItem) };
  },
  async pageOpening(href, preview) {
    const all = await byPath();
    const page = all.get(href);
    if (!page) return undefined;
    return openingText(((preview && all.get(PREVIEW + href.slice(1))) || page).body);
  },
  async pageName(href) {
    const page = (await byPath()).get(href);
    return page ? pageHeading(page) : (nav.flatMap((n) => [n, ...(n.children ?? [])]).find((n) => n.href === href)?.label ?? href);
  },
  async pageTitle(href) {
    const page = (await byPath()).get(href);
    return page ? displayTitle(page.data.title) : nav.flatMap((n) => [n, ...(n.children ?? [])]).find((n) => n.href === href)?.label;
  },
  buttons: {
    booking: { href: site.bookingPath, text: site.labels.book, open: 'booking' },
    phone: { href: site.phoneHref, text: site.labels.call, after: site.phone },
  },
  picked(target, value) {
    const promotion = target === 'promotion' ? popups.find((p) => p.slug === value) : undefined;
    const opens = promotion && opensOf(promotion.type);
    if (!opens) return undefined;
    if (opens.as) return this.buttons[opens.as];
    return { href: `#${value}`, text: promotion.heading, open: `promotion:${value}` };
  },
  cookies: cookieList,
  images: {
    list: () => libraryImages(),
    tag: async (slug) => categoryName(slug),
  },
  testimonials: {
    list: testimonials,
    page: testimonialsPath,
    anchor: testimonialId,
    async tag(slug) {
      tagPages ??= getCategories().then((all) => new Set(all.map((c) => c.slug)));
      return {
        name: categoryName(slug),
        href: (await tagPages).has(slug) ? `/blog/tags/${slug}/` : undefined,
      };
    },
  },
  posts: {
    async choose(choice, count) {
      const { posts, random } = await postsFor(choice as Parameters<typeof postsFor>[0], count);
      return { posts: posts.map(listedPost), random };
    },
    async list(categories) {
      return (await getPosts()).filter((p) => !categories.length || p.data.categories.some((c) => categories.includes(c))).map(listedPost);
    },
    all(choice) {
      const tag = allPostsCategory(choice);
      return { href: allPostsLink(choice), tag: tag ? categoryName(tag) : undefined };
    },
    image: (src) => {
      return { ...responsive(src), placeholder: placeholderOf(src), ...libraryAltPart(libraryAlt(src)) };
    },
  },
};
