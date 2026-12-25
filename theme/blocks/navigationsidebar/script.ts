import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { focusFirstRailItem } from '@theme/ui/navigationRailControl';

const KEPT = 'mo-sidebar';

export default function navigationSidebar(root: ParentNode = document) {
  const wide = matchMedia(atLeast('expanded'));
  root.querySelectorAll<HTMLElement>('.mo-block-navigationsidebar').forEach((panel) => {
    const scroller = panel.querySelector<HTMLElement>('.mo-block-navigationsidebar__scroller')!;
    const sheet = panel.querySelector<HTMLElement>('.mo-block-navigationsidebar__sheet')!;
    const rail = panel.querySelector<HTMLElement>('.mo-nav-rail')!;
    const buttons = [...document.querySelectorAll<HTMLButtonElement>(`[data-sidebar-button][aria-controls="${CSS.escape(panel.id)}"]`)];
    const name = panel.getAttribute('aria-label')!;
    const kept = panel.hasAttribute('data-kept');
    let opener: HTMLButtonElement | undefined;
    let inert: HTMLElement[] = [];
    let seen = false;

    const modal = () => panel.hasAttribute('aria-modal');
    const mark = (open: boolean) => buttons.forEach((button) => button.setAttribute('aria-expanded', String(open)));
    const closedAt = () => (getComputedStyle(scroller).direction === 'rtl' ? -1 : 1) * sheet.offsetWidth;

    const beside = () => wide.matches && panel.hasAttribute('data-open');

    const stand = (open: boolean) => {
      panel.toggleAttribute('data-open', open);
      mark(open);
      if (!kept) return;
      document.documentElement.toggleAttribute('data-sidebar', open);
      try {
        if (open) sessionStorage.setItem(KEPT, '1');
        else sessionStorage.removeItem(KEPT);
      } catch {}
    };

    const outside = () => {
      const found: HTMLElement[] = [];
      for (let element = panel; element !== document.body && element.parentElement; element = element.parentElement)
        for (const sibling of element.parentElement.children)
          if (sibling !== element && sibling instanceof HTMLElement && !sibling.inert) found.push(sibling);
      return found;
    };

    const openModal = async () => {
      seen = false;
      panel.setAttribute('aria-modal', 'true');
      inert = outside();
      inert.forEach((element) => (element.inert = true));
      rail.classList.add('mo-nav-rail__modal');
      panel.showPopover();
      mark(true);
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: closedAt(), behavior: 'instant' });
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
      scroller.scrollTo({ left: 0 });
      focusFirstRailItem(rail);
    };

    const closed = () => {
      if (!modal()) return;
      panel.removeAttribute('aria-modal');
      panel.hidePopover();
      inert.forEach((element) => (element.inert = false));
      rail.classList.remove('mo-nav-rail__modal');
      mark(false);
      opener?.focus();
    };

    const slideOut = () => scroller.scrollTo({ left: closedAt() });

    const close = () => {
      if (modal()) return slideOut();
      if (panel.contains(document.activeElement)) opener?.focus();
      stand(false);
    };

    const open = () => {
      if (!wide.matches) return openModal();
      stand(true);
      focusFirstRailItem(rail);
    };

    const follow = () => {
      closed();
      if (wide.matches) {
        panel.removeAttribute('popover');
        panel.removeAttribute('role');
        panel.removeAttribute('aria-label');
      } else {
        panel.setAttribute('popover', 'manual');
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', name);
      }
      if (kept && document.documentElement.hasAttribute('data-sidebar')) panel.setAttribute('data-open', '');
      mark(beside());
    };

    buttons.forEach((button) =>
      button.addEventListener('click', () => {
        opener = button;
        if (modal() || beside()) close();
        else void open();
      }),
    );
    wide.addEventListener('change', follow);
    follow();

    new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)!.intersectionRatio >= 0.01) seen = true;
        else if (seen) closed();
      },
      { root: panel, threshold: 0.01 },
    ).observe(sheet);

    const show = (level: string) =>
      rail.querySelectorAll<HTMLElement>('[data-level]').forEach((part) => (part.hidden = part.dataset.level !== level));

    panel.addEventListener('click', (event) => {
      const target = event.target as Element;
      const opens = target.closest<HTMLElement>('[data-opens]');
      const back = target.closest<HTMLElement>('[data-back]');
      if (opens) {
        show(opens.dataset.opens!);
        focusFirstRailItem(rail);
      } else if (back) {
        const from = back.dataset.level!;
        show(back.dataset.back!);
        rail.querySelector<HTMLElement>(`[data-opens="${from}"]`)?.focus();
      } else if (!sheet.contains(target) || target.closest('.mo-nav-rail__menu') || (modal() && target.closest('a[href]'))) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !(modal() || panel.contains(document.activeElement))) return;
      const back = rail.querySelector<HTMLElement>('[data-back]:not([hidden])');
      if (back) back.click();
      else if (modal()) slideOut();
    });
  });
}
