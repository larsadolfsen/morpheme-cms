import { locale, t } from './i18n';

export const HEADINGS_FROM = 7;

export function headed<T>(items: T[], keyOf: (item: T) => string): { key: string | null; items: T[] }[] {
  if (items.length < HEADINGS_FROM) return items.length ? [{ key: null, items }] : [];
  return items.reduce<{ key: string | null; items: T[] }[]>((all, item) => {
    const key = keyOf(item);
    if (all.at(-1)?.key === key) all.at(-1)!.items.push(item);
    else all.push({ key, items: [item] });
    return all;
  }, []);
}

export const letterOf = (name: string) => {
  const first = /[\p{L}\p{N}]/u.exec(name)?.[0].toUpperCase() ?? '';
  return /\d/.test(first) ? '0–9' : first;
};

export function dateName(key: string) {
  if (!key) return t.common.noDate;
  const [year, month] = key.split('-');
  if (!month) return year;
  const name = new Date(Number(year), Number(month) - 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  return name[0].toLocaleUpperCase(locale) + name.slice(1);
}
