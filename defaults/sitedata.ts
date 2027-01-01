import type { RepoFile } from '../src/editor/data/save/github';
import type { StandardSiteData } from '../src/standard/site';
import type { NavItem } from '../site/header.mjs';
import { categoryOf } from '../lib/cookieCategories.mjs';
import { cropOf, type Crop } from '../lib/crop.mjs';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { readingMinutes } from '../site/format';
import { isUnlisted, stateOf } from '../lib/status.mjs';
import { blockTexts } from '../site/site';
import { dynamicProblems, type Dynamic } from '../lib/dynamic-colors';
import { lowIconColors } from '../src/iconColor';
import { config } from '@site/config';
import { appIdOf, identifierOf } from '../lib/appId.mjs';

const manifests = import.meta.glob<{ identifier?: string }>('/src/apps/*/app.json', { eager: true, import: 'default' });

export type SitePage = { path: string; title: string; body: string };
export type SitePost = {
  slug: string;
  title: string;
  date: Date;
  image?: string;
  imageAlt?: string;
  imageCrop?: Crop;
  description?: string;
  categories: string[];
  minutes: number;
};
export type SiteData = {
  menus: StandardSiteData['menus'];
  mainMenu: NavItem[];
  pages: SitePage[];
  posts: SitePost[];
  contact: { name: string; role: string; phone: string; email: string; street: string; city: string };
  payment: { bank: string; reg: string; account: string } & Record<string, string>;
  booking: { heading: string; text: string };
  labels: { book: string; call: string };
  blocks: BlockTexts;
  buttons: StandardSiteData['buttons'];
  tagsOffBlog: string[];
  identity: StandardSiteData['identity'];
  apps: Record<string, Record<string, unknown>>;
  installed: string[];
  cookies: StandardSiteData['cookies'];
  lowIconColors: string[];
};

export type BlockTexts = typeof blockTexts;

const text = (v: unknown) => (v == null ? '' : String(v));

export function siteOf(
  files: RepoFile[],
  { menus, mainMenu }: Pick<SiteData, 'menus' | 'mainMenu'> = { menus: {}, mainMenu: [] },
): SiteData {
  const md = (folder: string) =>
    files
      .filter((f) => f.path.startsWith(`${folder}/`) && f.path.endsWith('.md'))
      .map((f) => {
        const { yaml, body } = splitFrontmatter(f.text);
        return { file: f.path.slice(folder.length + 1, -3), data: readFields(yaml) as Record<string, unknown>, body };
      });
  const json = (path: string) => {
    const file = files.find((f) => f.path === path);
    return (file ? JSON.parse(file.text) : {}) as Record<string, any>;
  };
  const contact = json('src/data/contact.json');
  const payment: Record<string, unknown> = json('src/data/payment.json') ?? {};
  const booking = json('src/data/booking.json');
  return {
    menus,
    mainMenu,
    pages: md('src/content/pages').map(({ file, data, body }) => ({
      path: text(data.path) || `/${file.replace(/\/index$/, '')}/`,
      title: text(data.title),
      body,
    })),
    posts: md('src/content/blog')
      .filter(({ data }) => stateOf(data) === 'published' && !isUnlisted(data))
      .map(({ file, data, body }) => ({
        slug: file,
        title: text(data.title),
        date: new Date(text(data.date)),
        image: text(data.image) || undefined,
        imageAlt: (data.imageDecorative !== true && text(data.imageAlt)) || undefined,
        imageCrop: cropOf(data.imageCrop),
        description: text(data.description) || undefined,
        categories: Array.isArray(data.categories) ? data.categories.map(String) : [],
        minutes: readingMinutes(body),
      }))
      .sort((a, b) => b.date.valueOf() - a.date.valueOf()),
    contact: {
      name: text(contact.name),
      role: text(contact.role),
      phone: text(contact.phone),
      email: text(contact.email),
      street: text(contact.street),
      city: text(contact.city),
    },
    payment: {
      ...Object.fromEntries(Object.entries(payment).map(([k, v]) => [k, text(v)])),
      bank: text(payment.bank),
      reg: text(payment.reg),
      account: text(payment.account),
    },
    booking: { heading: text(booking.heading), text: text(booking.text) },
    labels: { book: text(booking.book), call: text(booking.call) },
    identity: { name: text(contact.name), alternativeHeadline: text(contact.role), logo: config.logo || '/logo.svg' },
    tagsOffBlog: files
      .filter((f) => f.path.startsWith('src/data/categories/') && f.path.endsWith('.json') && JSON.parse(f.text).blogCategory === false)
      .map((f) => f.path.slice('src/data/categories/'.length, -'.json'.length)),
    apps: Object.fromEntries(
      Object.entries(manifests).map(([file, manifest]) => {
        const id = appIdOf(file);
        const identifier = identifierOf(id, manifest);
        return [id, identifier ? json(`${config.apps.settings}/${identifier}.json`) : {}];
      }),
    ),
    installed: ((json(config.apps.installed).installed ?? []) as unknown[]).map(String),
    cookies: files
      .filter((f) => f.path.startsWith(`${config.cookieList}/`) && f.path.endsWith('.json'))
      .map((f) => json(f.path))
      .map((c) => ({
        name: text(c.name),
        provider: text(c.provider),
        purpose: text(c.purpose) || undefined,
        duration: text(c.duration) || undefined,
        category: categoryOf(c),
      })),
    buttons: { booking: { text: text(booking.book) }, phone: { text: text(booking.call), after: text(contact.phone) } },
    blocks: Object.fromEntries(
      Object.entries(blockTexts).map(([block, texts]) => [block, { ...texts, ...(json(config.blockTexts)[block] ?? {}) }]),
    ) as BlockTexts,
    lowIconColors: lowIconColors(dynamicOf(files)),
  };
}

function dynamicOf(files: RepoFile[]): Dynamic | undefined {
  try {
    const dynamic = JSON.parse(files.find((f) => f.path === config.colors)?.text ?? '{}').dynamic;
    return dynamic && !dynamicProblems(dynamic).length ? dynamic : undefined;
  } catch {
    return undefined;
  }
}
