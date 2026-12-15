import { standard } from '@site/standard';
import type { Load } from '../view';
import { targets, type Button } from './fields';
import { kindOf, type ButtonsView, type ButtonView } from './view';

export async function loadButtons(items: Button[] | undefined, shared?: Button[], { bar = false } = {}): Promise<ButtonView[]> {
  const list = items?.length ? items : (shared ?? []);
  const buttons = await Promise.all(
    list.map(async (b): Promise<ButtonView | null> => {
      const picks = targets.some((o) => o.value === b.to && o.pick);
      const target = b.to && b.to !== 'page' ? (picks ? standard.picked(b.to, b.open ?? '') : standard.buttons[b.to]) : undefined;
      if (picks && !target) return null;
      const own = b.label?.trim();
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

export const load: Load<ButtonsView> = async (props, { texts }) => ({ buttons: await loadButtons(props.items, texts.items) });
