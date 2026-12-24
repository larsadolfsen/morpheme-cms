import { atLeast, type Breakpoint } from '@morphemecms/cms/lib/breakpoints.mjs';
import { placeMenu, supportsAnchors } from '@theme/ui/menuControl';

export default function menuTabs() {
  document.querySelectorAll<HTMLElement>('.mo-block-menutabs').forEach((nav) => {
    const buttons = nav.querySelectorAll<HTMLButtonElement>('button[popovertarget]');
    const from = nav.dataset.dropDownsFrom as Breakpoint | undefined;
    if (from && from !== 'compact') {
      const wide = matchMedia(atLeast(from));
      const show = () => buttons.forEach((button) => (button.hidden = !wide.matches));
      wide.addEventListener('change', show);
      show();
    }
    const row = nav.querySelector<HTMLElement>('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) {
      const tab = chosen.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      row.scrollLeft += Math.min(0, tab.left - box.left) + Math.max(0, tab.right - box.right);
    }
    if (supportsAnchors) return;
    buttons.forEach((button) => {
      const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
      const place = () => menu.matches(':popover-open') && placeMenu(menu, button);
      menu.addEventListener('toggle', place);
      addEventListener('scroll', place, { capture: true, passive: true });
      addEventListener('resize', place, { passive: true });
    });
  });
}
