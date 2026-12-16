import { standard } from '@site/standard';
import { imageOf } from '../load';
import type { TestimonialItem } from '../site';
import type { Load } from '../view';
import { tagsShown } from '.';
import { columnsOf } from '../columns';
import shared from './shared';
import { labelOf, type TestimonialsView, type TestimonialTexts, type TestimonialView } from './view';

export const loadTestimonials = (items: TestimonialItem[], showTopic = true): Promise<TestimonialView[]> =>
  Promise.all(
    items.map(async (t) => {
      const anchor = standard.testimonials.anchor(t);
      return {
        slug: t.slug,
        name: t.name,
        ...(t.image ? { image: { ...imageOf(t.image), ...(t.alt ? { alt: t.alt } : {}) } } : {}),
        context: t.context,
        quote: t.quote,
        categories: t.categories,
        tags: showTopic ? await Promise.all(t.categories.map((slug) => standard.testimonials.tag(slug))) : [],
        anchor,
        href: `${standard.testimonials.page}#${anchor}`,
      };
    }),
  );

export const testimonialTexts = (texts?: Record<string, any>): TestimonialTexts => ({ ...shared.values, ...texts }) as TestimonialTexts;

export const load: Load<TestimonialsView> = async (props, { texts }) => {
  const all = standard.testimonials.list;
  const chosen = () => {
    if (props.show === 'all') return all;
    if (props.show === 'categories') {
      const wanted: string[] = props.categories ?? [];
      return all.filter((t) => !wanted.length || t.categories.some((c) => wanted.includes(c)));
    }
    if (props.show === 'picked')
      return ((props.picked ?? []) as string[]).map((slug) => all.find((t) => t.slug === slug)).filter((t) => t !== undefined);
    return all.filter((t) => t.frontPage);
  };
  const items = chosen();
  const slugs = props.layout === 'list' && props.filter !== false ? [...new Set(items.flatMap((t) => t.categories))] : [];
  return {
    ...columnsOf(props),
    layout: props.layout,
    testimonials: await loadTestimonials(items, tagsShown(props)),
    label: labelOf(),
    filters: await Promise.all(slugs.map(async (slug) => ({ slug, name: (await standard.testimonials.tag(slug)).name }))),
    texts: testimonialTexts(texts),
  };
};
