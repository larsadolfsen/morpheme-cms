import { config } from '@site/config';
import { siteZone } from '../lib/cms-version.mjs';
import { locale, t } from './i18n';
import { whenParts } from './whenView.mjs';

export const timeZone = siteZone(config);
export const zoneName = timeZone.split('/').at(-1)!.replaceAll('_', ' ');

export function when(date: Date, { short = false } = {}) {
  const parts = whenParts(date, locale, t.common, timeZone);
  return short ? parts.short : t.common.at(parts.shown, parts.time);
}

/** A line for each time a page or a promotion has. */
export const timesText = ({ publishTime, unpublishTime }: { publishTime?: string; unpublishTime?: string }) => [
  ...(publishTime ? [t.forms.versions.scheduledLine(when(new Date(publishTime)))] : []),
  ...(unpublishTime ? [t.forms.versions.unpublishLine(when(new Date(unpublishTime)))] : []),
];

export const shortDate = (iso: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    : iso;
