import type { Template } from '../src/schema';

export { frontLeads } from '../src/standard/frontLeads';

export type StandardPage = {
  key: string;
  label: string;
  the: string;
  at?: string | null;
  template?: Template;
  needs?: { type: string; label: string };
  sameAs?: string;
};

export const standardPages: StandardPage[] = [
  {
    key: 'front',
    label: 'Home page',
    the: 'The home page',
    at: '/',
  },
  {
    key: 'blog',
    label: 'Blog page',
    the: 'The blog page',
    at: '/blog/',
    template: { required: ['posts'], max: { posts: 1 } },
    needs: { type: 'posts', label: 'Blog posts' },
  },
  { key: 'notFound', label: '404 page', the: 'The 404 page', at: null },
  { key: 'contact', label: 'Contact page', the: 'The contact page' },
  { key: 'privacy', label: 'Privacy policy', the: 'The privacy policy' },
  { key: 'cookies', label: 'Cookie policy', the: 'The cookie policy', sameAs: 'privacy' },
];

export function differentPages(paths: Record<string, string>): boolean {
  const own = standardPages.filter((p) => paths[p.key] && !(p.sameAs && paths[p.key] === paths[p.sameAs])).map((p) => paths[p.key]);
  return new Set(own).size === own.length;
}

export function standardPaths(text: string | undefined): Record<string, string> {
  try {
    const all = JSON.parse(text ?? '{}') as Record<string, unknown>;
    return Object.fromEntries(standardPages.flatMap((p) => (all[p.key] ? [[p.key, String(all[p.key])]] : [])));
  } catch {
    return {};
  }
}
