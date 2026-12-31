import { COOKIE_CATEGORIES, type CookieCategory } from '../../../lib/cookieCategories.mjs';
import { siteT } from '../../i18n';
import { sharedIn } from '../../shared';
import type { CookieItem } from '../site';
import type { ViewOf } from '../view';
import shared from './shared';

export type CookieRow = { name: string; provider: string; purpose: string; duration: string; category: CookieCategory };
export type CookiesTexts = Record<'name' | 'provider' | 'purpose' | 'lasts' | 'category' | CookieCategory, string>;
export type CookiesView = { cookies: CookieRow[]; texts: CookiesTexts; label: string; source?: string };

const order = (c: CookieRow) => COOKIE_CATEGORIES.indexOf(c.category);

export const rowsOf = (cookies: CookieItem[]): CookieRow[] =>
  cookies
    .filter((c) => c.name)
    .map((c) => ({ name: c.name, provider: c.provider, purpose: c.purpose ?? '', duration: c.duration ?? '', category: c.category }))
    .sort((a, b) => order(a) - order(b) || a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name));

export const viewOf: ViewOf<CookiesView> = (_, data) => ({
  cookies: rowsOf(data.site.cookies),
  texts: sharedIn(data.site, 'cookies', shared.values) as CookiesTexts,
  label: siteT.blocks.cookies.label,
});
