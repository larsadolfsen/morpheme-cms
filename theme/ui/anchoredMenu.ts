import { itemsOf, menuControl, placeMenu, supportsAnchors } from '@theme/ui/menuControl';
import { left } from '@theme/ui/sideSheetControl';

export type AnchoredMenuOptions = {
  anchor: HTMLElement;
  name: string;
  keepFocus?: boolean;
  onClose: () => void;
};

const anchorOfMenu = new WeakMap<HTMLElement, HTMLElement>();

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

  if (!supportsAnchors) placeMenu(menu, anchor);
  const checkAnchor = () => {
    if (!anchor.isConnected || !anchor.getClientRects().length) onClose();
  };
  checkAnchor();

  const first = itemsOf(menu).find((i) => i.getAttribute('aria-checked') === 'true') ?? itemsOf(menu)[0];
  if (byKey) first?.focus({ preventScroll: true });
  else if (!keepFocus) menu.focus({ preventScroll: true });

  const dismiss = () => {
    if (inside()) opener.focus();
    onClose();
  };
  const unwire = menuControl(menu, anchor, dismiss);

  const onPointerDown = (e: PointerEvent) => {
    if (!menu.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Tab' && !inside()) return onClose();
    if (e.key !== 'Escape') return;
    if (inside()) {
      e.preventDefault();
      e.stopPropagation();
    }
    dismiss();
  };
  const keepSelection = (e: MouseEvent) => {
    if ((e.target as Element).closest('.mo-menu__item')) e.preventDefault();
  };
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  menu.addEventListener('mousedown', keepSelection);
  addEventListener('scroll', checkAnchor, { capture: true, passive: true });
  addEventListener('resize', checkAnchor, { passive: true });

  return () => {
    unwire();
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('keydown', onKeyDown, true);
    menu.removeEventListener('mousedown', keepSelection);
    removeEventListener('scroll', checkAnchor, { capture: true });
    removeEventListener('resize', checkAnchor);
    if (menu.matches(':popover-open')) menu.hidePopover();
    void left(menu).then(() => {
      if (anchorOfMenu.get(menu) === anchor && menu.matches(':popover-open')) return;
      const rest = namesOf(anchor).filter((n) => n !== name);
      if (rest.length) anchor.style.setProperty('anchor-name', rest.join(', '));
      else anchor.style.removeProperty('anchor-name');
    });
  };
}
