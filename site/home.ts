import setting from '@data/standard-pages.json';
import { getPages, type Page, type PostChoice } from './content';
import { isBlogCategory } from './categories';
import { pageH1, partsOfMarkdown, sectionsFromParts } from '@morphemecms/cms/src/sections.mjs';
import { frontLeads } from '@site/standardPages';

type Link = { label: string; href: string };

type Sections = {
  testimonials: { heading: string; show?: string };
  cards: { heading: string; design?: string; items: { icon?: string; image?: string; title: string; text: string; href?: string }[] };
  steps: { heading: string; items: { title: string; text: string }[] };
  posts: { heading: string } & PostChoice;
  text: { heading?: string; body: string };
  top: {
    settings: { color: string; image?: string; alt?: string; width?: 'full' };
    items: ({ markdown: string; block?: undefined } | { block: { type: string; props: Record<string, unknown> }; markdown?: undefined })[];
  };
};

export const allPostsCategory = (choice: { show?: string; categories?: string[]; link?: string }) => {
  const slug = choice.link || (choice.show !== 'picked' && choice.categories?.length === 1 ? choice.categories[0] : null);
  return slug && isBlogCategory(slug) ? slug : null;
};
export const allPostsLink = (choice: { show?: string; categories?: string[]; link?: string }) => {
  const category = allPostsCategory(choice);
  return category ? `/blog/tags/${category}/` : '/blog/';
};

export type SectionType = keyof Sections;
export type HomeSection = { [T in SectionType]: { type: T; hidden?: boolean; sectionColor?: string } & Sections[T] }[SectionType];

export const frontPath = setting.front;

export type FrontPage = { page: Page; heading: string; headingHtml?: string; sections: HomeSection[] };

export async function frontPage(): Promise<FrontPage> {
  const page = (await getPages({ previews: false })).find((p) => p.data.path === frontPath);
  if (!page) throw new Error(`src/data/standard-pages.json: the front page, ${frontPath}, does not exist, or it is a draft.`);
  await page.load?.();
  const body = page.body ?? '';
  const sections = sectionsFromParts(partsOfMarkdown(body), frontLeads, { colors: true }) as HomeSection[];
  const h1 = pageH1(body);
  return { page, heading: h1.heading || page.data.title, headingHtml: h1.html, sections: sections.filter((s) => !s.hidden) };
}

export const sectionOf = <T extends SectionType>(sections: HomeSection[], type: T) =>
  sections.find((s): s is Extract<HomeSection, { type: T }> => s.type === type);
