type CategoryData = { name: string; blogCategory?: boolean; seoTitle?: string; seoDescription?: string; shareImage?: string };

const files = import.meta.glob<CategoryData>('@data/categories/*.json', { eager: true, import: 'default' });

export const categories = Object.entries(files)
  .map(([file, c]) => ({ slug: file.replace(/^.*\/|\.json$/g, ''), ...c }))
  .sort((a, b) => a.slug.localeCompare(b.slug));

const notOnBlog = new Set(categories.filter((c) => c.blogCategory === false).map((c) => c.slug));
export const isBlogCategory = (slug: string) => !notOnBlog.has(slug);
