import { categoryOf } from '@morphemecms/cms/lib/cookieCategories.mjs';
import type { CookieItem } from '@morphemecms/cms/src/standard/site';

const files = import.meta.glob<Record<string, unknown>>('@data/cookie-list/*.json', { eager: true, import: 'default' });

const text = (v: unknown) => (v == null ? '' : String(v));

export const cookieItem = (c: Record<string, unknown>): CookieItem => ({
  name: text(c.name),
  provider: text(c.provider),
  purpose: text(c.purpose) || undefined,
  duration: text(c.duration) || undefined,
  category: categoryOf(c),
});

export const cookieList: CookieItem[] = Object.values(files).map(cookieItem);
