import { animate } from 'motion';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { openModal } from '@theme/ui/dialogFocus';
import { lightDismiss } from '@theme/ui/lightDismiss';

export type DialogControls = { open: () => void; close: () => Promise<void> };

export function dialog(el: HTMLDialogElement): DialogControls {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const holds = el.hasAttribute('data-lightbox');
  let closing = false;

  function open() {
    if (el.open) return;
    if (holds) el.showModal();
    else openModal(el);
    document.documentElement.style.overflow = 'hidden';
  }

  async function close() {
    if (!el.open || closing) return;
    closing = true;
    if (!reduce) await animate(el, { opacity: 0, y: 16 }, motionSpring('spatial', 'fast'));
    el.close();
    el.style.transform = '';
    el.style.opacity = '';
    document.documentElement.style.overflow = '';
    closing = false;
  }

  el.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', close));
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  if (!holds) lightDismiss(el, close);

  return { open, close };
}
