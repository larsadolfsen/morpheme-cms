import { standard } from '@site/standard';
import { copyViewOf, kindOf, targets, type Button, type ButtonView } from './buttons';

export async function loadButtons(items: Button[] | undefined, shared?: Button[], { bar = false } = {}): Promise<ButtonView[]> {
  const list = items?.length ? items : (shared ?? []);
  const buttons = await Promise.all(
    list.map(async (b): Promise<ButtonView | null> => {
      if (b.to === 'copy') return b.copyText ? copyViewOf(b) : null;
      const picks = targets.some((o) => o.value === b.to && o.pick);
      const target = b.to && b.to !== 'page' ? (picks ? standard.picked(b.to, b.open ?? '') : standard.buttons[b.to]) : undefined;
      if (picks && !target) return null;
      const own = b.label?.trim();
      const promotion = target ? undefined : await standard.promotion(b.href);
      if (promotion === null) return null;
      if (promotion) return { opens: promotion.id, text: own || promotion.name, kind: kindOf(b), icon: b.icon };
      const full = target && [own || target.text, target.after].filter(Boolean).join(' ');
      const [href, text] = target
        ? [target.href, bar ? own || target.text : full!]
        : [b.href || '/', own || (await standard.pageName(b.href ?? ''))];
      const icon = b.icon || (bar ? (target?.open === 'booking' ? 'calendar_today' : b.to === 'phone' ? 'call' : 'arrow_forward') : '');
      return { href, text, label: bar && full !== text ? full : undefined, open: target?.open, kind: kindOf(b), icon };
    }),
  );
  return buttons.flatMap((b) => (b ? [b] : []));
}
