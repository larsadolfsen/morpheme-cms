import { getPosts, postPath } from './content';
import standardPages from '@data/standard-pages.json';
import { fromContactBar } from '../lib/contactBar';

type PopupData = {
  enabled?: boolean;
  type?: string;
  where?: 'all' | 'some' | 'tags';
  image?: string;
  heading?: string;
  text?: string;
  pages?: string[];
  tags?: string[];
  trigger?: 'time' | 'scroll' | 'exit';
  delay?: string;
  scroll?: string;
  button?: 'booking' | 'phone' | 'page' | 'file' | 'none';
  label?: string;
  href?: string;
  file?: string;
};

export type Popup = {
  slug: string;
  type: string;
  image?: string;
  heading: string;
  text: string[];
  everywhere: boolean;
  pages: string[];
  tags: string[];
  trigger: 'time' | 'scroll' | 'exit';
  delay: number;
  scroll: number;
  button?: { to: 'booking' | 'phone' | 'page' | 'file'; label?: string; href?: string };
  data: Record<string, unknown>;
};

const files = import.meta.glob<PopupData>('@data/popups/*.json', { eager: true, import: 'default' });

export const popups: Popup[] = Object.entries(files)
  .filter(([, p]) => p.enabled !== false)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([file, p]): [string, PopupData] => [file, fromContactBar(p, standardPages.contact) as PopupData])
  .map(([file, p]) => ({
    slug: file.replace(/^.*\/|\.json$/g, ''),
    type: p.type || 'standard',
    image: p.image || undefined,
    heading: p.heading ?? '',
    text: (p.text ?? '')
      .split(/\n\s*\n/)
      .map((t) => t.trim())
      .filter(Boolean),
    everywhere: p.where === 'all',
    pages: p.where === 'tags' ? [] : (p.pages ?? []),
    tags: p.where === 'tags' ? (p.tags ?? []) : [],
    trigger: p.trigger === 'scroll' || p.trigger === 'exit' ? p.trigger : 'time',
    delay: Number(p.delay) || 0,
    scroll: Number(p.scroll) || 25,
    button: !p.button || p.button === 'none' ? undefined : { to: p.button, label: p.label, href: p.button === 'file' ? p.file : p.href },
    data: p as Record<string, unknown>,
  }));

export async function popupsAt(path: string) {
  const at = path.endsWith('/') ? path : `${path}/`;
  const tag = at.match(/^\/blog\/tags\/([^/]+)\/$/)?.[1];
  const post = !tag && popups.some((p) => p.tags.length) ? (await getPosts({ unlisted: true })).find((p) => postPath(p) === at) : undefined;
  const tags = tag ? [tag] : (post?.data.categories ?? []);
  return popups.filter((p) => p.everywhere || p.pages.includes(at) || p.tags.some((t) => tags.includes(t)));
}
