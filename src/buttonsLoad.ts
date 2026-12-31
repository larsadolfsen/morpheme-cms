import { standard } from '@site/standard';
import { copyViewOf, kindOf, type Button, type ButtonView } from './buttons';

export async function loadButtons(items: Button[] | undefined, shared?: Button[]): Promise<ButtonView[]> {
  const list = items?.length ? items : (shared ?? []);
  const buttons = await Promise.all(
    list.map(async (b): Promise<ButtonView | null> => {
      if (b.to === 'copy') return b.copyText ? copyViewOf(b) : null;
      const href = b.href ?? '';
      const target = b.to ? standard.buttons[b.to] : undefined;
      const own = b.label?.trim();
      const promotion = target ? undefined : await standard.promotion(href);
      if (promotion === null) return null;
      if (promotion) return { opens: promotion.id, text: own || promotion.name, kind: kindOf(b), icon: b.icon };
      const [leadsTo, text] = target
        ? [target.href, [own || target.text, target.after].filter(Boolean).join(' ')]
        : [href || '/', own || (await standard.pageName(href))];
      return { href: leadsTo, text, kind: kindOf(b), icon: b.icon };
    }),
  );
  return buttons.flatMap((b) => (b ? [b] : []));
}
