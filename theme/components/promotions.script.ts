import type { BottomSheetControls } from '@theme/ui/bottomSheetControl';
import { barsAbove, stackUnder } from '@theme/behaviors/on-scroll/onScroll';
import { closedPromotions, donePromotions, openItself } from './openItself';

export default function promotions() {
  const closed = closedPromotions();
  const done = donePromotions();
  const dialogs = [...document.querySelectorAll<HTMLDialogElement>('dialog[data-promotion]')];
  const sheets = new Map<HTMLDialogElement, BottomSheetControls>();
  const opened = (dialog: HTMLDialogElement) => dialog.dispatchEvent(new Event('promotion:open'));
  const open = (dialog: HTMLDialogElement) => {
    if (dialog.open) return;
    for (const other of dialogs) if (other.open) other.close();
    const sheet = sheets.get(dialog);
    if (sheet) sheet.open();
    else dialog.showModal();
    opened(dialog);
  };

  for (const dialog of dialogs) {
    const remember = () => {
      closed.add(dialog.id);
      document.dispatchEvent(new Event('promotions:change'));
    };
    dialog.addEventListener('close', remember);
    dialog.addEventListener('promotion:done', () => {
      done.add(dialog.id);
      remember();
    });
    if (document.querySelector(`[data-reopens="${dialog.id}"]`) && dialog.querySelector('input, select, textarea'))
      void import('./typedText').then(({ keepTyped }) => keepTyped(dialog));
    dialog.addEventListener('click', (event) => (event.target as Element).closest('a') && dialog.close());
    dialog.addEventListener('command', (event) => {
      if ((event as Event & { command: string }).command !== 'show-modal') return;
      event.preventDefault();
      open(dialog);
    });
    if (dialog.querySelector('[data-bottom-sheet-container]'))
      dialog.addEventListener(
        'promotion:open',
        async () => sheets.set(dialog, (await import('@theme/ui/bottomSheetControl')).bottomSheet(dialog)),
        { once: true },
      );
    else if (dialog.hasAttribute('closedby') && !('closedBy' in HTMLDialogElement.prototype))
      void import('@theme/ui/lightDismiss').then(({ lightDismiss }) => lightDismiss(dialog, () => dialog.close()));
    if (dialog.open) queueMicrotask(() => dialog.open && opened(dialog));
    const { promotion, openAt } = dialog.dataset;
    if (promotion !== 'button' && !closed.has(dialog.id))
      openItself(dialog, promotion, Number(openAt ?? 0), () => closed.has(dialog.id) || open(dialog));
  }

  const notification = document.querySelector<HTMLElement>('[data-place="top"]');
  if (notification) {
    const { documentElement } = document;
    const room = parseFloat(getComputedStyle(documentElement).scrollPaddingTop);
    stackUnder(notification, barsAbove);
    new ResizeObserver(() => (documentElement.style.scrollPaddingTop = `${room + notification.offsetHeight}px`)).observe(notification);
    notification.addEventListener('command', (event) => {
      if ((event as Event & { command: string }).command !== '--close') return;
      closed.add(notification.id);
      notification.hidden = true;
    });
    notification.addEventListener('promotion:done', () => closed.add(notification.id));
    addEventListener('pageshow', () => (notification.hidden ||= closed.has(notification.id)));
  }

  if (!('commandForElement' in HTMLButtonElement.prototype))
    document.addEventListener('click', (event) => {
      const button = (event.target as Element).closest('button[commandfor]');
      const isTarget = ({ id }: Element) => id === button?.getAttribute('commandfor');
      const command = button?.getAttribute('command');
      if (command === 'close') return dialogs.find(isTarget)?.close();
      const target = [...dialogs, ...(notification ? [notification] : [])].find(isTarget);
      target?.dispatchEvent(Object.assign(new Event('command', { cancelable: true }), { command }));
    });
}
