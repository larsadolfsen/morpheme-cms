import { categories } from './categories';

export type Seo = { title?: string; description?: string; image?: string; canonical?: string; noindex?: boolean; nofollow?: boolean };

type Texts = { seoTitle?: string; seoDescription?: string; shareImage?: string; canonical?: string; noindex?: boolean; nofollow?: boolean };
const pages: [string, Texts][] = categories.map((c): [string, Texts] => [`/blog/tags/${c.slug}/`, c]);

export const seo: Record<string, Seo> = Object.fromEntries(
  pages.map(([path, t]) => [
    path,
    {
      title: t.seoTitle || undefined,
      description: t.seoDescription || undefined,
      image: t.shareImage || undefined,
      canonical: t.canonical || undefined,
      noindex: t.noindex === true || undefined,
      nofollow: t.nofollow === true || undefined,
    },
  ]),
);
