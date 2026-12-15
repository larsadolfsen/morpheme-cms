export function whenParts(date, locale, words, now = new Date()) {
  const day = (d) => d.toLocaleDateString('sv');
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const dated = date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
  const isToday = day(date) === day(now);
  const shown = isToday ? words.today : day(date) === day(yesterday) ? words.yesterday : dated;
  const time = date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  return { today: isToday, shown, dated, time, short: isToday ? time : dated };
}
