import { showTab } from '@theme/ui/tabs.script';

export default function menuTabs() {
  document.querySelectorAll<HTMLElement>('.mo-block-menutabs').forEach((nav) => {
    const row = nav.querySelector('.mo-tabs')!;
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) showTab(row, chosen);
  });
}
