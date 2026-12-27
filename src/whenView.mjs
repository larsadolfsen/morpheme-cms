export function whenParts(date, locale, words, timeZone, now = new Date()) {
  const day = (d) => d.toLocaleDateString('sv', { timeZone });
  const today = day(now);
  const yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  const dated = date.toLocaleDateString(locale, {
    timeZone,
    day: 'numeric',
    month: 'short',
    year: day(date).slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  });
  const isToday = day(date) === today;
  const shown = isToday ? words.today : day(date) === yesterday ? words.yesterday : dated;
  const time = date.toLocaleTimeString(locale, { timeZone, hour: 'numeric', minute: '2-digit' });
  return { today: isToday, shown, dated, time, short: isToday ? time : dated };
}
