import { placeMenu, supportsAnchors } from '@theme/ui/menuControl';
import { showTab } from '@theme/ui/tabs.script';

const openAfter = 150;
const closeAfter = 300;

export default function menuTabs() {
  const canHover = matchMedia('(hover: hover)');
  document.querySelectorAll<HTMLElement>('.mo-block-menutabs').forEach((nav) => {
    const row = nav.querySelector('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) showTab(row, chosen);
    nav.querySelectorAll<HTMLButtonElement>('button[popovertarget]').forEach((button) => submenu(button, canHover));
  });
}

function submenu(button: HTMLButtonElement, canHover: MediaQueryList) {
  const item = button.closest('li')!;
  const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
  const isOpen = () => menu.matches(':popover-open');
  let previewed = false;
  let timer: number | undefined;

  item.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !canHover.matches || !button.checkVisibility()) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (isOpen()) return;
      previewed = true;
      menu.showPopover({ source: button });
    }, openAfter);
  });
  item.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => previewed && menu.hidePopover(), closeAfter);
  });
  button.addEventListener('click', (e) => {
    if (previewed) e.preventDefault();
    previewed = false;
  });
  item.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && !item.contains(relatedTarget as Node)) menu.hidePopover();
  });

  const nested = menu.classList.contains('mo-menu__submenu');
  const place = () => isOpen() && placeMenu(menu, nested ? item : button, nested);
  menu.addEventListener('toggle', () => {
    button.setAttribute('aria-expanded', String(isOpen()));
    if (!isOpen()) previewed = false;
    else if (!supportsAnchors) place();
  });
  if (supportsAnchors) return;
  addEventListener('scroll', place, { capture: true, passive: true });
  addEventListener('resize', place, { passive: true });
}
