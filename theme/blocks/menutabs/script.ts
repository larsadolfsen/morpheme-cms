import { atLeast, type Breakpoint } from '@morphemecms/cms/lib/breakpoints.mjs';
import { placeMenu, supportsAnchors } from '@theme/ui/menuControl';
import { showTab } from '@theme/ui/tabs.script';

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
    const row = nav.querySelector('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) showTab(row, chosen);
    if (supportsAnchors) return;
    const menus = [...buttons].map((button) => ({ button, menu: document.getElementById(button.getAttribute('popovertarget')!)! }));
    const place = () => menus.forEach(({ button, menu }) => menu.matches(':popover-open') && placeMenu(menu, button));
    menus.forEach(({ menu }) => menu.addEventListener('toggle', place));
    addEventListener('scroll', place, { capture: true, passive: true });
    addEventListener('resize', place, { passive: true });
  });
}
