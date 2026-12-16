import type { BlockData } from '../../blocks';
import type { TestimonialRow } from '../../fields';
import { siteT } from '../../i18n';
import { sharedIn } from '../../shared';
import { shownAt } from '../../images';
import { libraryAltPart } from '../../imageAlt.mjs';
import type { Image, ViewOf } from '../view';
import { chosen, tagsOf, tagsShown } from '.';
import { columnsOf, type ColumnsView } from '../columns';
import shared from './shared';

export type TestimonialView = {
  slug: string;
  name: string;
  image?: Image;
  context?: string;
  quote: string[];
  categories: string[];
  tags: { name: string; href?: string }[];
  anchor: string;
  href: string;
};
export type TestimonialTexts = { more: string; less: string };
export type TestimonialsView = ColumnsView & {
  layout?: string;
  testimonials: TestimonialView[];
  label: string;
  filters: { slug: string; name: string }[];
  texts: TestimonialTexts;
};

export const labelOf = (): string => siteT.blocks.testimonials.label;

const tagName = (data: BlockData, slug: string) => data.relations.categories?.find((o) => o.value === slug)?.label ?? slug;

export const shownTestimonials = (rows: TestimonialRow[], data: BlockData, showTopic = true): TestimonialView[] =>
  rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    ...(row.image
      ? {
          image: {
            src: shownAt(row.image),
            ...libraryAltPart(data.libraryAlt?.(row.image)),
            ...(row.alt?.trim() ? { alt: row.alt.trim() } : {}),
          },
        }
      : {}),
    context: row.context,
    quote: String(row.quote ?? '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    categories: row.categories ?? [],
    tags: showTopic ? (row.categories ?? []).map((slug) => ({ name: tagName(data, slug) })) : [],
    anchor: row.slug,
    href: '',
  }));

export const shownTexts = (data: BlockData) => sharedIn(data.site, 'testimonials', shared.values) as TestimonialTexts;

export const viewOf: ViewOf<TestimonialsView> = (props, data) => {
  const rows = chosen(props, data);
  return {
    ...columnsOf(props),
    layout: props.layout,
    testimonials: shownTestimonials(rows, data, tagsShown(props)),
    label: labelOf(),
    filters: props.layout === 'list' && props.filter !== false ? tagsOf(rows).map((slug) => ({ slug, name: tagName(data, slug) })) : [],
    texts: shownTexts(data),
  };
};
