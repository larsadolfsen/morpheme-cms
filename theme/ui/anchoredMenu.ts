import { itemsOf, menuControl, placeMenu } from '@theme/ui/menuControl';
import { left } from '@theme/ui/sideSheetControl';

export type AnchoredMenuOptions = {
  anchor: HTMLElement;
  name: string;
  keepFocus?: boolean;
  onClose: () => void;
};

const anchorOfMenu = new WeakMap<HTMLElement, HTMLElement>();

const supportsAnchors = typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-end') && CSS.supports('anchor-name', '--a');

const namesOf = (anchor: HTMLElement) =>
  anchor.style
    .getPropertyValue('anchor-name')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);

const openerOf = (anchor: HTMLElement) => anchor.closest<HTMLElement>('button') ?? anchor.querySelector<HTMLElement>('button') ?? anchor;

export function anchoredMenu(menu: HTMLElement, { anchor, name, keepFocus, onClose }: AnchoredMenuOptions): () => void {
  const opener = openerOf(anchor);
  const byKey = opener.matches(':focus-visible');
  const inside = () => menu.contains(document.activeElement);

  anchorOfMenu.set(menu, anchor);
  if (!menu.matches(':popover-open')) menu.showPopover();
  if (supportsAnchors) anchor.style.setProperty('anchor-name', [...new Set([...namesOf(anchor), name])].join(', '));

  const place = () => {
    if (!anchor.isConnected || !anchor.getClientRects().length) return onClose();
    if (!supportsAnchors) placeMenu(menu, anchor);
  };
  place();

  const first = itemsOf(menu).find((i) => i.getAttribute('aria-checked') === 'true') ?? itemsOf(menu)[0];
  if (byKey) first?.focus({ preventScroll: true });
  else if (!keepFocus) menu.focus({ preventScroll: true });

  const unwire = menuControl(menu, anchor, {
    opened: 'by-page',
    dismiss: () => {
      if (inside()) opener.focus();
      onClose();
    },
  });

  const close = (e: Event) => {
    const target = e.target as Node;
    if (e.type === 'keydown') {
      const key = (e as KeyboardEvent).key;
      if (key === 'Tab' && !inside()) return onClose();
      if (key !== 'Escape') return;
      if (inside()) {
        e.preventDefault();
        e.stopPropagation();
        opener.focus();
      }
    } else if (menu.contains(target) || anchor.contains(target)) return;
    onClose();
  };
  const keepSelection = (e: MouseEvent) => {
    if ((e.target as Element).closest('.mo-menu__item')) e.preventDefault();
  };
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, close, true);
  menu.addEventListener('mousedown', keepSelection);
  addEventListener('scroll', place, { capture: true, passive: true });
  addEventListener('resize', place, { passive: true });

  return () => {
    unwire();
    for (const type of ['pointerdown', 'keydown']) document.removeEventListener(type, close, true);
    menu.removeEventListener('mousedown', keepSelection);
    removeEventListener('scroll', place, { capture: true });
    removeEventListener('resize', place);
    if (menu.matches(':popover-open')) menu.hidePopover();
    void left(menu).then(() => {
      if (anchorOfMenu.get(menu) === anchor && menu.matches(':popover-open')) return;
      const rest = namesOf(anchor).filter((n) => n !== name);
      if (rest.length) anchor.style.setProperty('anchor-name', rest.join(', '));
      else anchor.style.removeProperty('anchor-name');
    });
  };
}
