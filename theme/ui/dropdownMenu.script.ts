import { itemsOf, menuControl } from '@theme/ui/menuControl';

export default function dropdownMenu() {
  document.querySelectorAll<HTMLElement>('[data-dropdown-menu]').forEach((root) => {
    const button = root.querySelector<HTMLElement>('[data-dropdown-menu-button]');
    const menu = root.querySelector<HTMLElement>('[data-dropdown-menu-menu]');
    if (!button || !menu?.popover) return;

    menuControl(menu, button, () => {
      menu.hidePopover();
      button.focus();
    });

    button.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      menu.showPopover();
      const items = itemsOf(menu);
      items[e.key === 'ArrowDown' ? 0 : items.length - 1]?.focus();
    });

    root.addEventListener('focusout', (e) => {
      const to = e.relatedTarget as Node | null;
      if (to && !root.contains(to) && menu.matches(':popover-open')) menu.hidePopover();
    });
  });
}
