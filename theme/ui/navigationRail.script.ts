import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { focusFirstRailItem, handleRailKey, NAVIGATION_RAIL_STORAGE } from './navigationRailControl';

const isRemembered = (side: string) => {
  try {
    return sessionStorage.getItem(`${NAVIGATION_RAIL_STORAGE}-${side}`) !== null;
  } catch {
    return false;
  }
};

const remember = (side: string, open: boolean) => {
  try {
    if (open) sessionStorage.setItem(`${NAVIGATION_RAIL_STORAGE}-${side}`, '');
    else sessionStorage.removeItem(`${NAVIGATION_RAIL_STORAGE}-${side}`);
  } catch {}
};

const foldsKey = (rail: HTMLElement) => `${NAVIGATION_RAIL_STORAGE}-folds-${rail.ariaLabel}`;

const openFolds = (rail: HTMLElement) => {
  try {
    for (const id of JSON.parse(sessionStorage.getItem(foldsKey(rail)) ?? '[]')) setFold(rail, id, true);
  } catch {}
};

const setFold = (rail: HTMLElement, id: string, open: boolean) => {
  const fold = rail.querySelector<HTMLElement>(`[data-navigation-rail-fold="${CSS.escape(id)}"]`);
  fold?.toggleAttribute('open', open);
  fold?.querySelector('.mo-list__item-expand-button')?.setAttribute('aria-expanded', String(open));
};

const rememberFolds = (rail: HTMLElement) => {
  const open = [...rail.querySelectorAll<HTMLElement>('[data-navigation-rail-fold][open]')].map((fold) => fold.dataset.navigationRailFold);
  try {
    sessionStorage.setItem(foldsKey(rail), JSON.stringify(open));
  } catch {}
};

export default function navigationRail(root: ParentNode = document) {
  const wide = matchMedia(atLeast('expanded'));
  const page = document.documentElement;
  const listeners = new AbortController();
  const { signal } = listeners;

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
        layer.togglePopover(false);
        layer.togglePopover(true);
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
        page.toggleAttribute(`data-navigation-rail-room-${side}`, expanded && !modal());
        if (byVisitor && !modal()) remember(side, expanded);
      }
      if (!expanded && (hides || modal()) && rail.contains(document.activeElement)) (opener ?? outside[0] ?? inside)?.focus();
      if (expanded && modal()) focusFirstRailItem(rail);
    };

    const showLevel = (level: string) =>
      rail
        .querySelectorAll<HTMLElement>('[data-navigation-rail-level]')
        .forEach((part) => (part.hidden = part.dataset.navigationRailLevel !== level));

    rail.addEventListener('keydown', (e) => handleRailKey(e, rail, modal() && rail.hasAttribute('data-expanded')), { signal });

    for (const menu of menus)
      menu.addEventListener(
        'click',
        () => {
          const expanded = !rail.hasAttribute('data-expanded');
          opener = expanded && menu !== inside ? menu : opener;
          set(expanded);
          if (expanded && !modal() && menu !== inside) inside?.focus();
        },
        { signal },
      );
    scrim?.addEventListener('click', () => set(false), { signal });
    rail.addEventListener(
      'click',
      (e) => {
        const target = e.target as HTMLElement;
        const opens = target.closest<HTMLElement>('[data-navigation-rail-opens]');
        const back = target.closest<HTMLElement>('[data-navigation-rail-back]');
        const fold = target.closest('.mo-list__item-expand-button')?.closest<HTMLElement>('[data-navigation-rail-fold]');
        if (fold) {
          setFold(rail, fold.dataset.navigationRailFold!, !fold.hasAttribute('open'));
          rememberFolds(rail);
        } else if (opens) {
          showLevel(opens.dataset.navigationRailOpens!);
          focusFirstRailItem(rail);
        } else if (back) {
          const opened = rail.querySelector<HTMLElement>(`[data-navigation-rail-opens="${CSS.escape(back.dataset.navigationRailBack!)}"]`);
          showLevel(opened?.closest<HTMLElement>('[data-navigation-rail-level]')?.dataset.navigationRailLevel ?? '');
          opened?.focus();
        } else if (modal() && target.closest('.mo-nav-rail__item, a[href]')) set(false);
      },
      { signal },
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && modal() && rail.hasAttribute('data-expanded')) set(false);
      },
      { signal },
    );

    openFolds(rail);
    if (!adaptive) return;
    const adapt = () => {
      rail.classList.toggle('mo-nav-rail--modal', !wide.matches);
      set(wide.matches && isRemembered(side), false);
    };
    wide.addEventListener('change', adapt, { signal });
    window.addEventListener('pageshow', (e) => e.persisted && adapt(), { signal });
    adapt();
  });
  return () => listeners.abort();
}
