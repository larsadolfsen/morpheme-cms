import { focusFirstRailItem, handleRailKey } from './navigationRailControl';

export default function navigationRail() {
  document.querySelectorAll<HTMLElement>('[data-navigation-rail]').forEach((rail) => {
    const scrim = rail.previousElementSibling?.matches('[data-navigation-rail-scrim]')
      ? (rail.previousElementSibling as HTMLElement)
      : null;
    const modal = rail.classList.contains('mo-nav-rail__modal');
    const hides = rail.classList.contains('mo-nav-rail__hide');
    const inside = rail.querySelector<HTMLButtonElement>('[data-navigation-rail-menu]');
    const outside = rail.id
      ? [...document.querySelectorAll<HTMLButtonElement>(`[data-navigation-rail-menu][aria-controls="${CSS.escape(rail.id)}"]`)]
      : [];
    const menus = [inside, ...outside].filter((menu): menu is HTMLButtonElement => !!menu);
    let opener: HTMLButtonElement | null = null;

    const set = (expanded: boolean) => {
      rail.toggleAttribute('data-expanded', expanded);
      for (const menu of menus) menu.setAttribute('aria-expanded', String(expanded));
      rail.querySelectorAll('.mo-nav-rail__header > .mo-extended-fab').forEach((fab) => fab.toggleAttribute('data-collapsed', !expanded));
      if (scrim) scrim.hidden = !expanded;
      if (!expanded && (hides || modal) && rail.contains(document.activeElement)) (opener ?? outside[0] ?? inside)?.focus();
      if (expanded && modal) focusFirstRailItem(rail);
    };

    rail.addEventListener('keydown', (e) => handleRailKey(e, rail, modal && rail.hasAttribute('data-expanded')));

    for (const menu of menus)
      menu.addEventListener('click', () => {
        const expanded = !rail.hasAttribute('data-expanded');
        opener = expanded && menu !== inside ? menu : opener;
        set(expanded);
        if (expanded && !modal && menu !== inside) inside?.focus();
      });
    rail.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const toggle = target.closest<HTMLElement>('.mo-nav-rail__toggle');
      if (toggle) {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        const group = toggle.closest('.mo-nav-rail__row')?.nextElementSibling;
        if (group instanceof HTMLElement) group.hidden = !open;
      } else if (modal && target.closest('.mo-nav-rail__item, .mo-nav-rail__subitem')) set(false);
    });
    if (!modal) return;
    scrim?.addEventListener('click', () => set(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && rail.hasAttribute('data-expanded')) set(false);
    });
  });
}
