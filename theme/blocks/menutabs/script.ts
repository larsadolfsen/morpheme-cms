import { placeMenu, supportsAnchors } from '@theme/ui/menuControl';
import { showTab } from '@theme/ui/tabs.script';

export default function menuTabs() {
  document.querySelectorAll<HTMLElement>('.mo-block-menutabs').forEach((nav) => {
    const row = nav.querySelector('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) showTab(row, chosen);
    if (supportsAnchors) return;
    const menus = [...nav.querySelectorAll<HTMLElement>('button[popovertarget]')].map((button) => ({
      button,
      menu: document.getElementById(button.getAttribute('popovertarget')!)!,
    }));
    const place = () => menus.forEach(({ button, menu }) => menu.matches(':popover-open') && placeMenu(menu, button));
    menus.forEach(({ menu }) => menu.addEventListener('toggle', place));
    addEventListener('scroll', place, { capture: true, passive: true });
    addEventListener('resize', place, { passive: true });
  });
}
