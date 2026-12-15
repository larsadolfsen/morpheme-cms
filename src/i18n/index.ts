import { config } from '@site/config';
import { appTexts as appFiles, texts } from '@site/texts';
import { daDK } from './da-DK';
import { enUS, type Messages } from './en-US';
import { translate } from '../../lib/translate.mjs';
import { setEditorDocumentLang } from '../../lib/documentLang.mjs';

export type { Messages };

export const messages = { 'da-DK': daDK, 'en-US': enUS } satisfies Record<string, Messages>;
export type Locale = keyof typeof messages;
export const locales = Object.keys(messages) as Locale[];

function canonical(code: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(code)[0];
  } catch {
    return undefined;
  }
}

const language = (code: string) => code.split('-')[0];

export function matchLocale(codes: readonly (string | null | undefined)[]): Locale | undefined {
  const known = codes.flatMap((c) => (c && canonical(c)) || []);
  return (
    known.map((c) => locales.find((l) => l === c)).find(Boolean) ??
    known.map((c) => locales.find((l) => language(l) === language(c))).find(Boolean)
  );
}

export const siteLocale: Locale = matchLocale([config.locale]) ?? 'da-DK';

const KEY = 'editor-locale';
const inBrowser = typeof window !== 'undefined' && typeof navigator !== 'undefined';

export function savedLocale(): Locale | 'auto' {
  try {
    return matchLocale([localStorage.getItem(KEY)]) ?? 'auto';
  } catch {
    return 'auto';
  }
}

export function setLocale(pick: Locale | 'auto') {
  try {
    if (pick === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pick);
  } catch {}
  location.reload();
}

export const browserLocale = (): Locale | undefined => (inBrowser ? matchLocale(navigator.languages ?? [navigator.language]) : undefined);

const saved = inBrowser ? savedLocale() : 'auto';

const siteLanguagePage = inBrowser && document.documentElement.hasAttribute('data-site-language');

export const locale: Locale = siteLanguagePage ? siteLocale : (saved !== 'auto' && saved) || browserLocale() || siteLocale;
export const t: Messages = messages[locale];

export const siteT: Messages = messages[siteLocale];

export const DEFAULTS_LOCALE: Locale = 'en-US';

export const translatingSite = locale !== siteLocale || locale !== DEFAULTS_LOCALE;

export type Texts = Partial<Record<string, Record<string, string>>>;

export const appTexts: Record<string, Texts> = Object.fromEntries(
  Object.entries(appFiles).map(([path, m]) => {
    const [folder, name] = path.split('/').slice(-3, -1);
    return [folder === 'blocks' ? `blocks/${name}` : name!, m.texts];
  }),
);

const own = Object.assign({}, ...Object.values(appTexts).map((a) => a[locale]), (texts as Texts)[locale]);

export function siteText(text: string, values?: Record<string, string | number>): string {
  return translate(own, text, values);
}

const inSite = Object.assign({}, ...Object.values(appTexts).map((a) => a[siteLocale]), (texts as Texts)[siteLocale]);

export function inSiteLanguage(text: string, values?: Record<string, string | number>): string {
  return translate(inSite, text, values);
}

export function localeName(code: Locale, inLanguage: Locale = code): string {
  try {
    const name = new Intl.DisplayNames([inLanguage], { type: 'language', languageDisplay: 'standard' }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(inLanguage) + name.slice(1);
  } catch {
    return code;
  }
}

if (typeof document !== 'undefined') setEditorDocumentLang(document, location.pathname, locale);
