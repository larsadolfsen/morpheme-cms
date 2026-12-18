import { nextInMenu } from '@morphemecms/cms/lib/menuTypeAhead.mjs';

const gap = 4;
const edge = 8;

export const itemsOf = (menu: HTMLElement) =>
  [...menu.querySelectorAll<HTMLElement>('.mo-menu__item')].filter(
    (i) => i.parentElement?.closest('.mo-menu') === menu && !i.matches(':disabled, [aria-disabled="true"]'),
  );

const submenuOf = (item: Element) =>
  item.getAttribute('popovertarget') ? document.getElementById(item.getAttribute('popovertarget')!) : null;

export function placeMenu(menu: HTMLElement, opener: HTMLElement, beside = false) {
  const at = opener.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = menu;
  let left = beside ? at.right : at.left;
  let top = beside ? at.top : at.bottom + gap;
  if (left + w > innerWidth - edge) left = beside ? at.left - w : at.right - w;
  if (top + h > innerHeight - edge) top = beside ? at.bottom - h : at.top - gap - h;
  menu.style.left = `${Math.max(edge, left)}px`;
  menu.style.top = `${Math.max(edge, top)}px`;
}

export type MenuControl = {
  /** How the menu is opened: by the browser from its own button, or by the page from an element it names. */
  opened: 'by-button' | 'by-page';
  /** Closes the menu, handing the focus back to what opened it when the focus is in the menu. */
  dismiss: () => void;
};

export function menuControl(menu: HTMLElement, opener: HTMLElement, { opened, dismiss }: MenuControl): () => void {
  const anchored = CSS.supports('position-area', 'block-end');
  const stop = new AbortController();
  const { signal } = stop;
  const menus = [menu, ...menu.querySelectorAll<HTMLElement>('.mo-menu__submenu[popover]')];
  let focusOnOpen: 'first' | null = 'first';
  let resting: number | undefined;
  const openers = new Map<HTMLElement, HTMLElement>();
  const openOn = (m: HTMLElement, which: 'first' | 'last') => {
    focusOnOpen = null;
    if (!m.matches(':popover-open')) m.showPopover();
    focusOnOpen = 'first';
    const items = itemsOf(m);
    items[which === 'first' ? 0 : items.length - 1]?.focus();
  };

  for (const m of menus) {
    const own = m === menu;
    const from = own ? opener : menu.querySelector<HTMLElement>(`[popovertarget="${CSS.escape(m.id)}"]`);
    if (!from) continue;
    openers.set(m, from);
    if (own && opened === 'by-page') continue;
    from.setAttribute('aria-expanded', 'false');
    itemsOf(m).forEach((i) => (i.tabIndex = -1));
    m.addEventListener(
      'toggle',
      (e) => {
        const open = (e as ToggleEvent).newState === 'open';
        from.setAttribute('aria-expanded', String(open));
        if (open) {
          if (!anchored) placeMenu(m, from, !own);
          if (focusOnOpen && !m.contains(document.activeElement)) itemsOf(m)[0]?.focus();
          focusOnOpen = 'first';
        } else if (m.contains(document.activeElement)) from.focus();
      },
      { signal },
    );
  }
  if (!anchored) {
    const replace = () => openers.forEach((from, m) => m.matches(':popover-open') && placeMenu(m, from, m !== menu));
    addEventListener('scroll', replace, { capture: true, passive: true, signal });
    addEventListener('resize', replace, { passive: true, signal });
  }

  menu.addEventListener(
    'keydown',
    (e) => {
      const target = e.target as HTMLElement;
      const item = target.closest<HTMLElement>('.mo-menu__item');
      const m = item ? item.parentElement?.closest<HTMLElement>('.mo-menu') : target.closest<HTMLElement>('.mo-menu');
      if (!m) return;
      const items = itemsOf(m);
      const at = item ? items.indexOf(item) : -1;
      const sub = item && submenuOf(item);
      if (e.key === 'Tab') {
        dismiss();
        return;
      }
      if (e.key === 'ArrowRight' && sub) {
        e.preventDefault();
        openOn(sub, 'first');
        return;
      }
      if (e.key === 'ArrowLeft' && m !== menu) {
        e.preventDefault();
        m.hidePopover();
        return;
      }
      const to = nextInMenu(
        e,
        items.map((i) => i.querySelector('.mo-menu__item-label')?.textContent ?? ''),
        at,
      );
      if (to === undefined) return;
      e.preventDefault();
      items[(to + items.length) % items.length]?.focus();
    },
    { signal },
  );

  menu.addEventListener(
    'click',
    (e) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>('.mo-menu__item');
      if (!item || submenuOf(item) || item.matches(':disabled, [aria-disabled="true"]')) return;
      const role = item.getAttribute('role');
      if (role === 'menuitemcheckbox') item.setAttribute('aria-checked', String(item.getAttribute('aria-checked') !== 'true'));
      if (role === 'menuitemradio') {
        const group = item.closest('[role="group"], [role="menu"]');
        group?.querySelectorAll('[role="menuitemradio"]').forEach((r) => {
          if (r.closest('[role="group"], [role="menu"]') === group) r.setAttribute('aria-checked', String(r === item));
        });
      }
      dismiss();
    },
    { signal },
  );

  menu.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const item = (e.target as HTMLElement).closest<HTMLElement>('.mo-menu__item');
      const m = item?.parentElement?.closest<HTMLElement>('.mo-menu');
      if (!item || !m) return;
      clearTimeout(resting);
      const sub = submenuOf(item);
      resting = window.setTimeout(() => {
        m.querySelectorAll<HTMLElement>('.mo-menu__submenu:popover-open').forEach((s) => {
          if (s !== sub && s.parentElement?.closest('.mo-menu') === m) s.hidePopover();
        });
        if (sub && !sub.matches(':popover-open') && !item.matches(':disabled')) {
          focusOnOpen = null;
          sub.showPopover();
        }
      }, 150);
    },
    { signal },
  );
  menu.addEventListener('pointerleave', () => clearTimeout(resting), { signal });

  return () => {
    clearTimeout(resting);
    stop.abort();
  };
}

export function openFirst(menu: HTMLElement, which: 'first' | 'last') {
  menu.showPopover();
  const items = itemsOf(menu);
  items[which === 'first' ? 0 : items.length - 1]?.focus();
}
