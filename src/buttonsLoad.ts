import { standard } from '@site/standard';
import { copyViewOf, kindOf, type Button, type ButtonView } from './buttons';

export async function loadButtons(items: Button[] | undefined, shared?: Button[], { bar = false } = {}): Promise<ButtonView[]> {
  const list = items?.length ? items : (shared ?? []);
  const buttons = await Promise.all(
    list.map(async (b): Promise<ButtonView | null> => {
      if (b.to === 'copy') return b.copyText ? copyViewOf(b) : null;
      if (b.to === 'promotion' && !b.promotion) return null;
      const href = b.to === 'promotion' ? `#${b.promotion}` : (b.href ?? '');
      const target = b.to ? standard.buttons[b.to] : undefined;
      const own = b.label?.trim();
      const promotion = target ? undefined : await standard.promotion(href);
      if (promotion === null) return null;
      if (promotion) return { opens: promotion.id, text: own || promotion.name, kind: kindOf(b), icon: b.icon };
      const full = target && [own || target.text, target.after].filter(Boolean).join(' ');
      const [leadsTo, text] = target
        ? [target.href, bar ? own || target.text : full!]
        : [href || '/', own || (await standard.pageName(href))];
      const icon = b.icon || (bar ? (target?.open === 'booking' ? 'calendar_today' : b.to === 'phone' ? 'call' : 'arrow_forward') : '');
      return { href: leadsTo, text, label: bar && full !== text ? full : undefined, open: target?.open, kind: kindOf(b), icon };
    }),
  );
  return buttons.flatMap((b) => (b ? [b] : []));
}
