import { openModal } from '@theme/ui/dialogFocus';
import { lightDismiss } from '@theme/ui/lightDismiss';

export type DialogControls = { open: () => void; close: () => void };

export function dialog(el: HTMLDialogElement, closing?: (close: () => void) => void): DialogControls {
  const holds = el.hasAttribute('data-lightbox');

  function open() {
    if (el.open) return;
    if (holds) el.showModal();
    else openModal(el);
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    if (!el.open) return;
    if (closing) closing(() => el.close());
    else el.close();
  }

  el.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
  });
  if (closing)
    el.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
  el.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', close));
  if (!holds) lightDismiss(el, close);

  return { open, close };
}
