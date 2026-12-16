import { settings } from './settings';

type TestimonialData = {
  name: string;
  image?: string;
  alt?: string;
  context?: string;
  quote: string;
  categories?: string[];
  frontPage: boolean;
  order: number;
};

export type Testimonial = {
  slug: string;
  name: string;
  image?: string;
  alt?: string;
  context?: string;
  quote: string[];
  categories: string[];
  frontPage: boolean;
};

const files = import.meta.glob<TestimonialData>('@data/testimonials/*.json', { eager: true, import: 'default' });

export const testimonials: Testimonial[] = Object.entries(files)
  .map(([file, t]) => ({ file, t }))
  .sort((a, b) => a.t.order - b.t.order || a.file.localeCompare(b.file))
  .map(({ file, t }) => ({
    slug: file.replace(/^.*\/|\.json$/g, ''),
    name: t.name,
    image: t.image || undefined,
    alt: t.alt || undefined,
    context: t.context || undefined,
    quote: t.quote
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    categories: t.categories ?? [],
    frontPage: t.frontPage,
  }));

export const testimonialsPath = settings.testimonialsPath;
