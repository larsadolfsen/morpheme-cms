import type { CookieCategory } from '../../lib/cookieCategories.mjs';
import type { NavItem } from '../../site/header.mjs';

export type ButtonTargetName = { value: string; label: string; note?: string; pick?: string; pickLabel?: string };

export type ButtonText = { text: string; after?: string; open?: string };

export type PostChoice = {
  show?: string;
  categories?: string[];
  count?: string;
  order?: string;
  picked?: string[];
  link?: string;
};

export type ListedPost = {
  href: string;
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  date: string;
  minutes: number;
};

export type SiteIdentity = { name: string; alternativeHeadline: string; logo: string };

export type SiteMenu = { name?: string; items: NavItem[] };

export type SiteMenus = Record<string, SiteMenu>;

export type StandardSiteData = {
  identity: SiteIdentity;
  menus: SiteMenus;
  pages: { path: string; title: string }[];
  posts: {
    slug: string;
    title: string;
    image?: string;
    imageAlt?: string;
    description?: string;
    date: Date;
    minutes: number;
    categories: string[];
  }[];
  tagsOffBlog: string[];
  buttons: Record<string, ButtonText>;
  cookies: CookieItem[];
};

export type CookieItem = { name: string; provider: string; purpose?: string; duration?: string; category: CookieCategory };

export type TestimonialItem = {
  slug: string;
  name: string;
  image?: string;
  alt?: string;
  context?: string;
  quote: string[];
  categories: string[];
  frontPage: boolean;
};

export type SourceItem = {
  title: string;
  text?: string;
  icon?: string;
  href?: string;
  tags: string[];
  entry?: Record<string, unknown>;
};

export type StandardSite = {
  identity: SiteIdentity;
  menu(id: string): Promise<SiteMenu>;
  source(id: string): Promise<{ items: SourceItem[]; page?: string }>;
  texts: Record<string, Record<string, any>>;
  pageOpening(href: string, preview?: boolean): Promise<string | undefined>;
  pageName(href: string): Promise<string>;
  pageTitle(href: string): Promise<string | undefined>;
  buttons: Record<string, ButtonText & { href: string }>;
  picked(target: string, value: string): (ButtonText & { href: string }) | undefined;
  promotion(href?: string): Promise<{ id: string; name: string } | null | undefined>;
  cookies: () => Promise<CookieItem[]>;
  cookiesSource: (built?: boolean) => string | undefined;
  testimonials: {
    list: TestimonialItem[];
    page: string;
    anchor(t: TestimonialItem): string;
    tag(slug: string): Promise<{ name: string; href?: string }>;
  };
  posts: {
    choose(choice: PostChoice, count: number): Promise<{ posts: ListedPost[]; random: boolean }>;
    list(categories: string[]): Promise<ListedPost[]>;
    all(choice: PostChoice): { href: string; tag?: string };
    image(src: string): { srcset?: string; width?: number; height?: number; alt?: string };
  };
};
