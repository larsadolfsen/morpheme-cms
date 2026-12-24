import { atLeast, type Breakpoint } from '@morphemecms/cms/lib/breakpoints.mjs';
import { placeMenu, supportsAnchors } from '@theme/ui/menuControl';

export default function menuTabs() {
  document.querySelectorAll<HTMLElement>('.mo-block-menutabs').forEach((nav) => {
    const row = nav.querySelector<HTMLElement>('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) {
      const tab = chosen.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      row.scrollLeft += Math.min(0, tab.left - box.left) + Math.max(0, tab.right - box.right);
    }
    const buttons = nav.querySelectorAll<HTMLButtonElement>('button[popovertarget]');
    const from = nav.dataset.dropDownsFrom as Breakpoint | undefined;
    if (from && from !== 'compact') {
      const wide = matchMedia(atLeast(from));
      const show = () => buttons.forEach((button) => (button.hidden = !wide.matches));
      wide.addEventListener('change', show);
      show();
    }
    if (supportsAnchors) return;
    buttons.forEach((button) => {
      const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
      menu.addEventListener('toggle', (e) => (e as ToggleEvent).newState === 'open' && placeMenu(menu, button));
    });
  });
}
