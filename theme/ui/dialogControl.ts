// What a modal dialog (Dialog.tsx in its <dialog> with dialogModalClass, or the lightbox's) does in a browser, for the script that shows it (a block's or an app's): dialog(el)
// gives it its open() and close(). Native <dialog>: focus moves into it (a basic dialog takes it itself, dialogFocus.ts: no control looks chosen; the lightbox's
// close button has it) and back, Escape closes it, and screen readers know it is modal. Motion is CSS only (dialog.css, Enter and exit): the dialog enters and
// leaves on the scheme's springs, and close() takes effect at once, so nothing waits for the exit. Its close button (data-dialog-close: the lightbox's cross, or a
// button among a basic one's actions) and Escape close it, and a tap on the scrim (outside it) closes a basic one (the
// lightbox is closed by its button and Escape only); the page under it does not scroll
// while it is open.
import { openModal } from '@theme/ui/dialogFocus';
import { lightDismiss } from '@theme/ui/lightDismiss';

export type DialogControls = { open: () => void; close: () => void };

export function dialog(el: HTMLDialogElement): DialogControls {
  const holds = el.hasAttribute('data-lightbox');

  function open() {
    if (el.open) return;
    // A basic dialog opens with the focus on itself, not on a control; the lightbox keeps the browser's (its close button).
    if (holds) el.showModal();
    else openModal(el);
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    if (el.open) el.close();
  }

  // However it closes (a button, Escape, a tap on the scrim, close()), the page scrolls again.
  el.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
  });
  el.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', close));
  // A tap on the scrim (outside the box) closes a basic dialog (light dismiss: lightDismiss.ts).
  if (!holds) lightDismiss(el, close);

  return { open, close };
}
