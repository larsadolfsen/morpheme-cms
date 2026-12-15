import { cut, defineBlock, plain } from '../../blocks';
import { isOver, untilTime } from '../../../lib/notice.mjs';
import { locale, t } from '../../i18n';
import { materialIcon } from '../../icon';

function untilLine(until: unknown): string {
  const at = untilTime(String(until ?? ''));
  if (at === null) return '';
  const zone = { timeZone: 'Europe/Copenhagen' } as const;
  const day = new Date(at).toLocaleDateString(locale, { ...zone, day: 'numeric', month: 'short', year: 'numeric' });
  const time = new Date(at).toLocaleTimeString(locale, { ...zone, hour: '2-digit', minute: '2-digit' });
  return isOver(String(until)) ? t.blocks.notice.over(day, time) : t.blocks.notice.shownUntil(day, time);
}

export default defineBlock({
  group: 'banners',
  label: t.blocks.notice.label,
  icon: materialIcon('info'),
  hint: t.blocks.notice.hint,
  inline: {
    item: '',
    single: true,
    fields: ['text'],
    settings: ['until'],
    texts: { addAbove: '', addBelow: '', row: t.blocks.notice.label, settings: t.blocks.notice.until },
  },
  fields: [
    { name: 'text', label: t.blocks.notice.text, type: 'markdown', required: true },
    { name: 'until', label: t.blocks.notice.until, type: 'datetime', hint: t.blocks.notice.untilHint },
  ],
  detail: (p) => [cut(plain(p.text), 140), untilLine(p.until)],
  over: (p) => isOver(String(p.until ?? '')),
});
