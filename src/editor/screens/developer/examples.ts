import { categoryOf } from '../../../../lib/cookieCategories.mjs';
import type { BlockData } from '../../../blocks';
import { siteOf } from '@site/editor';
import { t } from '../../../i18n';
import { apps, listExamples } from '../../data/settings/site';
import { withDefaults } from '../../data/save/check';
import type { FolderCollection } from '../../../schema';

export const exampleImage = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e6e3df"/><circle cx="470" cy="120" r="48" fill="#cfc9c2"/><path d="M0 330 170 190l140 120 90-70 240 160H0z" fill="#b9b2aa"/></svg>',
)}`;

const slug = (s: string) =>
  s
    .toLocaleLowerCase()
    .replace(/\u00e6/g, 'ae')
    .replace(/\u00f8/g, 'oe')
    .replace(/\u00e5/g, 'aa')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function exampleData(): BlockData {
  const e = t.parts.examples;
  const pages = e.pages.map((title) => ({ path: `/${slug(title)}/`, title, body: '' }));
  const tags = e.tags.map((name) => ({ value: slug(name), label: name }));
  const posts = e.posts.map((title, i) => ({
    slug: slug(title),
    title,
    date: new Date(2026, 9, 20 - i * 7),
    image: exampleImage,
    description: e.text,
    categories: [tags[i % tags.length].value],
    minutes: 3 + i,
  }));
  const testimonials = e.testimonials.map((x, i) => ({
    slug: slug(x.name),
    name: x.name,
    image: i === 0 ? exampleImage : undefined,
    context: x.context,
    quote: x.quote,
    categories: [tags[i % tags.length].value],
    frontPage: true,
  }));
  const site = {
    ...siteOf([]),
    pages,
    posts,
    contact: e.contact,
    payment: e.payment,
    booking: e.booking,
    labels: e.labels,
    buttons: { booking: { text: e.labels.book }, phone: { text: e.labels.call, after: e.contact.phone } },
    cookies: e.cookies.map((c) => ({ ...c, category: categoryOf(c) })),
    apps: Object.fromEntries(apps.flatMap((a) => (a.settings ? [[a.id, { ...a.settings.values, ...a.settings.example }]] : []))),
  };
  return {
    lists: listExamples,
    testimonials,
    relations: {
      pages: pages.map((p) => ({ value: p.path, label: p.title })),
      fixed: [],
      blog: posts.map((p) => ({ value: p.slug, label: p.title })),
      categories: tags,
      testimonials: testimonials.map((x) => ({ value: x.slug, label: x.name })),
      promotions: [],
    },
    site,
  };
}

export function kindExample(list: FolderCollection, kind: string): Record<string, unknown> {
  const name = list.kinds!;
  const fields = list.fields.filter((f) => f.only?.field !== name || f.only.is.includes(kind));
  return withDefaults(fields, { ...t.parts.examples.entry, image: exampleImage, [name]: kind });
}
