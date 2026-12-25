import { lightDismiss } from '@theme/ui/lightDismiss';
import { bottomSheet } from '@theme/ui/bottomSheetControl';

const KEY = 'popups-closed';
const closed = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
};
const remember = (slug: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...closed(), slug])]));
  } catch {}
};

export default function popups() {
  // Those that can be shown (an app's that cannot, without its settings, says so with data-popup-off).
  const all = [...document.querySelectorAll<HTMLDialogElement>('dialog[data-popup]')].filter((d) => !d.querySelector('[data-popup-off]'));
  // A bottom sheet opens with its own control (its start height, the pull, the page held still); every dialog closes natively and leaves with its CSS exit.
  const controls = new Map(all.filter((d) => d.dataset.surface === 'bottom-sheet').map((d) => [d, bottomSheet(d)]));
  // The event `popup:open` goes to the dialog when it opens: a part's script (Calendly's widget loader) starts there.
  const openIt = (d: HTMLDialogElement) => {
    if (controls.has(d)) controls.get(d)!.open();
    else d.showModal();
    d.dispatchEvent(new Event('popup:open'));
  };
  const closeIt = (d: HTMLDialogElement) => d.open && d.close();
  for (const d of all) {
    const close = () => closeIt(d);
    d.addEventListener('close', () => remember(d.dataset.popup!));
    // An app's kind says the visitor is done (signed up): not shown again, also before it is closed.
    d.addEventListener('popup:done', () => remember(d.dataset.popup!));
    d.querySelector('[data-popup-close]')?.addEventListener('click', close);
    // A tap on the dimmed backdrop (outside the box) closes it (light dismiss: lightDismiss.ts).
    if (!controls.has(d)) lightDismiss(d, close);
    // Its button closes it first, so what it opens (the page, or an app's sheet over it) opens alone.
    d.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  }

  // A button that opens one of them, whenever it is tapped (not with a key held: a new tab).
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.<HTMLElement>('[data-open^="promotion:"]');
    const d = link && all.find((p) => `promotion:${p.dataset.popup}` === link.dataset.open);
    if (!d || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e as MouseEvent).button !== 0) return;
    e.preventDefault();
    all.forEach((p) => p !== d && p.open && closeIt(p));
    openIt(d);
  });

  // A button that books (`data-open="booking"`) opens the first bottom sheet of the page: an app's booking sheet.
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.<HTMLElement>('[data-open="booking"]');
    const d = link && [...controls.keys()][0];
    if (!d || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e as MouseEvent).button !== 0) return;
    e.preventDefault();
    all.forEach((p) => p !== d && p.open && closeIt(p));
    openIt(d);
  });

  // The one that opens by itself: the first the visitor has not closed.
  const popup = all.find((d) => !controls.has(d) && !closed().includes(d.dataset.popup!));
  if (popup) {
    // Not over the cookie banner (CookieConsent.astro), an app's dialog (a booking sheet) or another pop-up
    // (an app's, src/apps/): it waits until they are answered and closed.
    const busy = () =>
      document.getElementById('cookie-consent')?.hidden === false ||
      [...document.querySelectorAll('dialog')].some((d) => d !== popup && d.open);
    const show = () => {
      if (popup.open) return;
      if (!busy()) return openIt(popup);
      setTimeout(show, 1000);
    };

    // How far down the page is scrolled, 0 to 1 (1 for a page too short to scroll).
    const down = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      return max > 0 ? scrollY / max : 1;
    };
    const trigger = popup.dataset.trigger;
    if (trigger === 'scroll') {
      const at = Math.min(Number(popup.dataset.scroll) / 100, 0.98);
      // A scroll the keyboard makes (Tab moves the focus to a control further down, and the browser scrolls it into view; the arrow keys, Page Down, Space,
      // Home and End) never opens it: tabbing through a page must not cover it. The wheel, a touch and the scrollbar do.
      let keyboardAt = -Infinity;
      const byKeyboard = () => (keyboardAt = performance.now());
      addEventListener('keydown', byKeyboard, true);
      addEventListener('focusin', (e) => (e.target as Element | null)?.matches?.(':focus-visible') && byKeyboard(), true);
      const check = () => {
        // A smooth scroll to a focused control runs on for a while after the key.
        if (performance.now() - keyboardAt < 1000) return;
        if (down() < at) return;
        removeEventListener('scroll', check);
        removeEventListener('keydown', byKeyboard, true);
        show();
      };
      addEventListener('scroll', check, { passive: true });
      // A page too short to scroll (or opened further down) gets it without a scroll.
      setTimeout(check, 1000);
    } else if (trigger === 'exit') {
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        // The mouse leaves the window at the top: towards the tabs, the address bar or the back button.
        const leave = (e: MouseEvent) => {
          if (e.relatedTarget || e.clientY > 0) return;
          document.removeEventListener('mouseout', leave);
          show();
        };
        document.addEventListener('mouseout', leave);
      } else {
        // A phone has no mouse: a quick scroll back up, once the visitor has scrolled a screen down.
        let mark = { y: scrollY, t: performance.now() };
        let deepest = scrollY;
        const flick = () => {
          const now = performance.now();
          deepest = Math.max(deepest, scrollY);
          if (now - mark.t < 150) return;
          const speed = (mark.y - scrollY) / (now - mark.t);
          mark = { y: scrollY, t: now };
          if (deepest < innerHeight || speed < 1.5) return;
          removeEventListener('scroll', flick);
          show();
        };
        addEventListener('scroll', flick, { passive: true });
      }
    } else {
      setTimeout(show, Number(popup.dataset.delay) * 1000);
    }
  }
}
