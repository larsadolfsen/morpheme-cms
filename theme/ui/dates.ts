const pad = (n: number) => String(n).padStart(2, '0');

export function dateOf(day: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
}

export const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const today = () => dayOf(new Date());

export const monthOfDay = (day: string) => day.slice(0, 7);

export function addMonths(month: string, months: number): string {
  const [y, m] = month.split('-').map(Number);
  return dayOf(new Date(y, m - 1 + months, 1, 12)).slice(0, 7);
}

export function addDays(day: string, days: number): string {
  const d = dateOf(day)!;
  d.setDate(d.getDate() + days);
  return dayOf(d);
}

export function addMonthsToDay(day: string, months: number): string {
  const d = dateOf(day)!;
  const month = addMonths(monthOfDay(day), months);
  const [y, m] = month.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${month}-${pad(Math.min(d.getDate(), last))}`;
}

export const clampDay = (day: string, min = '', max = '') => (min && day < min ? min : max && day > max ? max : day);

export function weekStart(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    return (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1;
  } catch {
    return 1;
  }
}

export function weeksOf(month: string, locale: string): string[][] {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1, 12);
  const lead = (first.getDay() - (weekStart(locale) % 7) + 7) % 7;
  const length = new Date(y, m, 0).getDate();
  const cells = [...Array.from({ length: lead }, () => ''), ...Array.from({ length }, (_, i) => `${month}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push('');
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export function weekdaysOf(locale: string): { short: string; long: string }[] {
  const start = weekStart(locale);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2024, 0, ((start - 1 + i) % 7) + 1, 12);
    return { short: d.toLocaleDateString(locale, { weekday: 'narrow' }), long: d.toLocaleDateString(locale, { weekday: 'long' }) };
  });
}

const firstUp = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

export function monthName(month: string, locale: string, style: 'year' | 'long' | 'short' = 'year'): string {
  const d = dateOf(`${month}-01`)!;
  return firstUp(
    style === 'year' ? d.toLocaleDateString(locale, { month: 'long', year: 'numeric' }) : d.toLocaleDateString(locale, { month: style }),
    locale,
  );
}

export const dayName = (day: string, locale: string) =>
  dateOf(day)!.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const dayHeadline = (day: string, locale: string) =>
  firstUp(dateOf(day)!.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }), locale);

export const dayTyped = (day: string, locale: string) =>
  dateOf(day)!.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

export function dayFromTyped(text: string, locale: string): string | null {
  const numbers = text.match(/\d+/g);
  if (!numbers || numbers.length !== 3 || text.replace(/[\d\s./-]/g, '')) return null;
  const order = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(new Date(2024, 0, 1, 12))
    .map((p) => p.type)
    .filter((t) => t === 'day' || t === 'month' || t === 'year');
  const value = Object.fromEntries(order.map((t, i) => [t, numbers[i]]));
  if (value.year?.length !== 4) return null;
  const day = `${value.year}-${pad(Number(value.month))}-${pad(Number(value.day))}`;
  return dateOf(day) ? day : null;
}

export function daysFromTyped(text: string, locale: string): (string | null)[] {
  return text
    .split(/\s[–-]\s|\s*–\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => dayFromTyped(part, locale));
}

export function timeOf(time: string): { hour: number; minute: number } | null {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour <= 23 && minute <= 59 ? { hour, minute } : null;
}

export const timeString = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`;

export const twoDigits = pad;

export const timeTyped = (time: string, locale: string, twelve = false) => {
  const t = timeOf(time)!;
  return new Date(2024, 0, 1, t.hour, t.minute).toLocaleTimeString(
    locale,
    twelve ? { hour: 'numeric', minute: '2-digit', hourCycle: 'h12' } : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
  );
};

export const dayPeriods = (locale: string): [string, string] =>
  [9, 21].map(
    (hour) =>
      new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12' })
        .formatToParts(new Date(2024, 0, 1, hour))
        .find((p) => p.type === 'dayPeriod')?.value ?? (hour < 12 ? 'AM' : 'PM'),
  ) as [string, string];

export const timeSeparator = (locale: string) =>
  new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(2024, 0, 1, 14, 5))
    .find((p) => p.type === 'literal')
    ?.value.trim() || ':';

export function timeFromTyped(text: string, periods?: [string, string]): string | null {
  const m = /^\s*(\d{1,2})\s*[.:\s]?\s*(\d{2})\s*(\S*)\s*$/.exec(text);
  if (!m) return null;
  let hour = Number(m[1]);
  const said = m[3].toLowerCase().replace(/\./g, '');
  if (said) {
    const at = (periods ?? ['AM', 'PM']).findIndex((p) => p.toLowerCase().replace(/\./g, '') === said);
    const pm = at >= 0 ? at === 1 : said === 'pm' || said === 'p' ? true : said === 'am' || said === 'a' ? false : null;
    if (pm === null || !periods || hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (pm ? 12 : 0);
  }
  const time = timeString(hour, Number(m[2]));
  return timeOf(time) ? time : null;
}
