import { lightDismiss } from '@theme/ui/lightDismiss';
import { bottomSheet } from '@theme/ui/bottomSheetControl';
import { closedIn, openItself } from './openItself';

const { has: isClosed, add: remember } = closedIn('popups-closed');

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
  const popup = all.find((d) => !controls.has(d) && !isClosed(d.dataset.popup!));
  if (popup) {
    const { trigger, scroll, delay } = popup.dataset;
    openItself(popup, trigger, Number(trigger === 'scroll' ? scroll : delay), () => openIt(popup));
  }
}
