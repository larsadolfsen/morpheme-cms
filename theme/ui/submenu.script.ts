import { placeMenu, supportsAnchors } from './menuControl';

const openAfter = 150;
const closeAfter = 300;

/** Opens the menu of a button when a pointer rests on its item, and keeps it open on a click. */
function submenu(button: HTMLButtonElement) {
  const item = button.closest('li')!;
  const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
  const isOpen = () => menu.matches(':popover-open');
  let previewed = false;
  let timer: number | undefined;

  item.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !matchMedia('(hover: hover)').matches || !button.checkVisibility()) return;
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

export default function submenus() {
  document.querySelectorAll<HTMLButtonElement>('.mo-tabs button[popovertarget]').forEach(submenu);
}
