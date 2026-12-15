import { locale, t } from './i18n';
import { whenParts } from './whenView.mjs';

export function when(date: Date, { short = false } = {}) {
  const parts = whenParts(date, locale, t.common);
  return short ? parts.short : t.common.at(parts.shown, parts.time);
}

export const shortDate = (iso: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    : iso;
