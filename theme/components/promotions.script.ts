import { closedIn, openItself } from './openItself';

export default function promotions() {
  const closed = closedIn('promotions-closed');
  const dialogs = [...document.querySelectorAll<HTMLDialogElement>('dialog[data-promotion]')];
  const open = (dialog: HTMLDialogElement) => {
    if (dialog.open) return;
    for (const other of dialogs) if (other.open) other.close();
    dialog.showModal();
    dialog.dispatchEvent(new Event('promotion:open'));
  };

  for (const dialog of dialogs) {
    const remember = () => closed.add(dialog.id);
    dialog.addEventListener('close', remember);
    dialog.addEventListener('promotion:done', remember);
    dialog.addEventListener('click', (event) => (event.target as Element).closest('a') && dialog.close());
    dialog.addEventListener('command', (event) => {
      if ((event as Event & { command: string }).command !== 'show-modal') return;
      event.preventDefault();
      open(dialog);
    });
    const { promotion, openAt } = dialog.dataset;
    if (promotion !== 'button' && !closed.has(dialog.id))
      openItself(dialog, promotion, Number(openAt ?? 0), () => closed.has(dialog.id) || open(dialog));
  }

  if (!('commandForElement' in HTMLButtonElement.prototype))
    document.addEventListener('click', (event) => {
      const button = (event.target as Element).closest('button[commandfor]');
      const dialog = dialogs.find(({ id }) => id === button?.getAttribute('commandfor'));
      const command = button?.getAttribute('command');
      if (dialog && command === 'show-modal') open(dialog);
      if (dialog && command === 'close') dialog.close();
    });

  const bar = document.querySelector<HTMLElement>('.mo-action-bar');
  if (bar && !CSS.supports('container-type', 'scroll-state')) {
    let last = scrollY;
    addEventListener(
      'scroll',
      () => {
        if (Math.abs(scrollY - last) < 8) return;
        bar.toggleAttribute('data-hidden', scrollY > last && scrollY > 0);
        last = scrollY;
      },
      { passive: true },
    );
  }
}
