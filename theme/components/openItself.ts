const KEY = 'promotions-closed';

/** Hides the page's notification before it is drawn, when the visitor has closed it. */
export const HIDE_CLOSED_SCRIPT = `try {
  const notification = document.querySelector('[data-promotion="top"]');
  notification.hidden = JSON.parse(localStorage.getItem('${KEY}')).includes(notification.id);
} catch {}`;

/** The promotions a visitor has closed, kept in the browser. */
export function closedPromotions() {
  const read = (): string[] => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]');
    } catch {
      return [];
    }
  };
  return {
    has: (id: string) => read().includes(id),
    add: (id: string) => {
      try {
        localStorage.setItem(KEY, JSON.stringify([...new Set([...read(), id])]));
      } catch {}
    },
  };
}

/** Opens a popup by itself once, `at` seconds (`time`) or percent of the page (`scroll`), or as the visitor leaves (`exit`). It waits for the cookie banner and other dialogs. */
export function openItself(popup: HTMLDialogElement, trigger: string | undefined, at: number, open: () => void) {
  const busy = () =>
    document.getElementById('cookie-consent')?.hidden === false ||
    [...document.querySelectorAll('dialog')].some((d) => d !== popup && d.open);
  const show = () => {
    if (popup.open) return;
    if (!busy()) return open();
    setTimeout(show, 1000);
  };
  const down = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? scrollY / max : 1;
  };
  if (trigger === 'scroll') {
    const share = Math.min(at / 100, 0.98);
    let keyboardAt = -Infinity;
    const byKeyboard = () => (keyboardAt = performance.now());
    addEventListener('keydown', byKeyboard, true);
    addEventListener('focusin', (e) => (e.target as Element | null)?.matches?.(':focus-visible') && byKeyboard(), true);
    const check = () => {
      if (performance.now() - keyboardAt < 1000) return;
      if (down() < share) return;
      removeEventListener('scroll', check);
      removeEventListener('keydown', byKeyboard, true);
      show();
    };
    addEventListener('scroll', check, { passive: true });
    setTimeout(check, 1000);
  } else if (trigger === 'exit') {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const leave = (e: MouseEvent) => {
        if (e.relatedTarget || e.clientY > 0) return;
        document.removeEventListener('mouseout', leave);
        show();
      };
      document.addEventListener('mouseout', leave);
    } else {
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
    setTimeout(show, at * 1000);
  }
}
