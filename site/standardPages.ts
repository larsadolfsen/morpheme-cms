import { slug } from 'github-slugger';
import paths from '@data/standard-pages.json';
import { pageAt, standardPageAt, type Page } from './content';
import { pageH1, partsOfMarkdown, sectionsFromParts } from '@morphemecms/cms/src/sections.mjs';

export const standardPaths: {
  front: string;
  blog: string;
  notFound: string;
  contact: string;
  privacy: string;
  cookies: string;
} = paths;

/** Whether a page is drawn somewhere else than at its own address: the front page, the blog page and the 404 page. */
export const isStandardPath = (path: string) => [standardPaths.front, standardPaths.blog, standardPaths.notFound].includes(path);

export type PageSection = { type: string; hidden?: boolean; heading?: string; body?: string } & Record<string, any>;
export type StandardPageView = { page: Page; heading: string; intro?: string; sections: PageSection[] };

async function read(key: 'blog' | 'notFound'): Promise<StandardPageView> {
  const page = await standardPageAt(standardPaths[key]);
  if (!page) throw new Error(`src/data/standard-pages.json: the page ${standardPaths[key]} doesn't exist, or it is a draft.`);
  await page.load?.();
  const sections = (sectionsFromParts(partsOfMarkdown(page.body ?? '')) as PageSection[]).filter((s) => !s.hidden);
  let intro: string | undefined;
  const first = sections[0];
  if (first?.type === 'text' && !first.heading && first.body) {
    const [paragraph, ...rest] = first.body.trim().split(/\n\s*\n/);
    intro = paragraph.trim();
    if (rest.length) first.body = rest.join('\n\n');
    else sections.shift();
  }
  return { page, heading: pageH1(page.body).heading || page.data.title, intro, sections };
}

export const blogPage = () => read('blog');
export const notFoundPage = () => read('notFound');

export const shownAt = (path: string) => (path === standardPaths.front ? '/' : path === standardPaths.blog ? '/blog/' : path);

export async function cookiesHref(): Promise<string> {
  const path = standardPaths.cookies;
  if (path !== standardPaths.privacy) return path;
  const page = await pageAt(path);
  const heading = (page?.body ?? '').match(/^#{2,6}\s+(.*cookie.*?)\s*#*\s*$/im)?.[1];
  return heading ? `${path}#${slug(heading)}` : path;
}
