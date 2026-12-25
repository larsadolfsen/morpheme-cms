import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { focusFirstRailItem, handleRailKey } from './navigationRailControl';

const STORED = 'navigation-rail';

const rememberedSide = () => {
  try {
    return sessionStorage.getItem(STORED);
  } catch {
    return null;
  }
};

const remember = (side: string, open: boolean) => {
  try {
    if (open) sessionStorage.setItem(STORED, side);
    else if (sessionStorage.getItem(STORED) === side) sessionStorage.removeItem(STORED);
  } catch {}
};

export default function navigationRail(root: ParentNode = document) {
  const wide = matchMedia(atLeast('expanded'));
  const page = document.documentElement;

  root.querySelectorAll<HTMLElement>('[data-navigation-rail]').forEach((rail) => {
    const scrim = rail.previousElementSibling?.matches('[data-navigation-rail-scrim]')
      ? (rail.previousElementSibling as HTMLElement)
      : null;
    const adaptive = rail.hasAttribute('data-navigation-rail-adaptive');
    const side = rail.classList.contains('mo-nav-rail--trailing') ? 'trailing' : 'leading';
    const hides = rail.classList.contains('mo-nav-rail__hide');
    const modal = () => rail.classList.contains('mo-nav-rail--modal');
    const inside = rail.querySelector<HTMLButtonElement>('[data-navigation-rail-menu]');
    const outside = rail.id
      ? [...document.querySelectorAll<HTMLButtonElement>(`[data-navigation-rail-menu][aria-controls="${CSS.escape(rail.id)}"]`)]
      : [];
    const menus = [inside, ...outside].filter((menu): menu is HTMLButtonElement => !!menu);
    let opener: HTMLButtonElement | null = null;

    const raise = () => {
      for (const layer of [scrim, rail]) {
        if (!layer?.popover) continue;
        if (layer.matches(':popover-open')) layer.hidePopover();
        layer.showPopover();
      }
    };

    const set = (expanded: boolean, byVisitor = true) => {
      if (byVisitor) page.dataset.navigationRailMotion = '';
      if (expanded) {
        raise();
        if (byVisitor) void rail.offsetWidth;
      }
      rail.toggleAttribute('data-expanded', expanded);
      for (const menu of menus) menu.setAttribute('aria-expanded', String(expanded));
      rail.querySelectorAll('.mo-nav-rail__header > .mo-extended-fab').forEach((fab) => fab.toggleAttribute('data-collapsed', !expanded));
      if (scrim) scrim.hidden = !expanded || !modal();
      if (adaptive) {
        if (expanded && !modal()) page.dataset.navigationRailRoom = side;
        else if (page.dataset.navigationRailRoom === side) delete page.dataset.navigationRailRoom;
        if (byVisitor && !modal()) remember(side, expanded);
      }
      if (!expanded && (hides || modal()) && rail.contains(document.activeElement)) (opener ?? outside[0] ?? inside)?.focus();
      if (expanded && modal()) focusFirstRailItem(rail);
    };

    const showLevel = (level: string) =>
      rail
        .querySelectorAll<HTMLElement>('[data-navigation-rail-level]')
        .forEach((part) => (part.hidden = part.dataset.navigationRailLevel !== level));

    rail.addEventListener('keydown', (e) => handleRailKey(e, rail, modal() && rail.hasAttribute('data-expanded')));

    for (const menu of menus)
      menu.addEventListener('click', () => {
        const expanded = !rail.hasAttribute('data-expanded');
        opener = expanded && menu !== inside ? menu : opener;
        set(expanded);
        if (expanded && !modal() && menu !== inside) inside?.focus();
      });
    scrim?.addEventListener('click', () => set(false));
    rail.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const opens = target.closest<HTMLElement>('[data-navigation-rail-opens]');
      const back = target.closest<HTMLElement>('[data-navigation-rail-back]');
      if (opens) {
        showLevel(opens.dataset.navigationRailOpens!);
        focusFirstRailItem(rail);
      } else if (back) {
        const from = back.closest<HTMLElement>('[data-navigation-rail-level]')!.dataset.navigationRailLevel!;
        showLevel(back.dataset.navigationRailBack!);
        rail.querySelector<HTMLElement>(`[data-navigation-rail-opens="${CSS.escape(from)}"]`)?.focus();
      } else if (modal() && target.closest('.mo-nav-rail__item, a[href]')) set(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal() && rail.hasAttribute('data-expanded')) set(false);
    });

    if (!adaptive) return;
    const adapt = () => {
      rail.classList.toggle('mo-nav-rail--modal', !wide.matches);
      set(wide.matches && rememberedSide() === side, false);
    };
    wide.addEventListener('change', adapt);
    adapt();
  });
}
