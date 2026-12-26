import { placeMenu, supportsAnchors } from './menuControl';

const openAfter = 150;
const closeAfter = 300;
const previewed = new Set<Element>();

function keepOpen(menu: Element) {
  for (let above: Element | null | undefined = menu; above; above = above.parentElement?.closest('[popover]')) previewed.delete(above);
}

function submenu(button: HTMLButtonElement) {
  const item = button.closest('li')!;
  const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
  const nested = menu.classList.contains('mo-menu__submenu');
  const isOpen = () => menu.matches(':popover-open');
  const place = () => isOpen() && placeMenu(menu, nested ? item : button, nested);
  let timer: number | undefined;

  item.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !matchMedia('(hover: hover)').matches || !button.checkVisibility()) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (isOpen()) return;
      previewed.add(menu);
      menu.showPopover({ source: button });
    }, openAfter);
  });
  item.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (previewed.has(menu) && !menu.contains(document.activeElement)) menu.hidePopover();
    }, closeAfter);
  });
  button.addEventListener('click', (e) => {
    clearTimeout(timer);
    if (previewed.has(menu)) e.preventDefault();
    keepOpen(menu);
  });
  item.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && !item.contains(relatedTarget as Node)) menu.hidePopover();
  });
  menu.addEventListener('beforetoggle', (e) => {
    if (e.newState === 'closed' && menu.contains(document.activeElement)) button.focus();
  });
  menu.addEventListener('toggle', () => {
    button.setAttribute('aria-expanded', String(isOpen()));
    if (!isOpen()) previewed.delete(menu);
    else if (!supportsAnchors) place();
  });
  return place;
}

export default function submenus() {
  const places = [...document.querySelectorAll<HTMLButtonElement>('.mo-tabs button[popovertarget]')].map(submenu);
  if (supportsAnchors) return;
  const place = () => places.forEach((one) => one());
  addEventListener('scroll', place, { capture: true, passive: true });
  addEventListener('resize', place, { passive: true });
}
