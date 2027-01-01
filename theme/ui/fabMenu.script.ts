export function setUpFabMenu(root: HTMLElement): () => void {
  const button = root.querySelector<HTMLButtonElement>('.mo-fab-menu__button');
  const list = root.querySelector<HTMLElement>('.mo-fab-menu__list');
  if (!button || !list) return () => {};
  const tooltip = root.querySelector('.mo-tooltip');
  const items = () => [...list.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')];
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';

  const outside = (e: PointerEvent) => {
    if (!root.contains(e.target as Node)) set(false);
  };
  function set(open: boolean, focus?: 'first' | 'button') {
    button!.setAttribute('aria-expanded', String(open));
    const name = open ? button!.dataset.closeLabel : button!.dataset.label;
    if (name) {
      button!.setAttribute('aria-label', name);
      tooltip!.textContent = name;
    }
    list!.hidden = !open;
    if (open) document.addEventListener('pointerdown', outside, true);
    else document.removeEventListener('pointerdown', outside, true);
    if (focus === 'button') button!.focus();
    else if (focus) items()[0]?.focus();
  }

  const toggle = (e: MouseEvent) => {
    const open = !isOpen();
    set(open, open && e.detail === 0 ? 'first' : undefined);
  };
  const keys = (e: KeyboardEvent) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      set(false, 'button');
      return;
    }
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[(to + all.length) % all.length].focus();
  };
  const choice = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a[href], button')) set(false, 'button');
  };
  const left = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (isOpen() && to && !root.contains(to)) set(false);
  };

  button.addEventListener('click', toggle);
  root.addEventListener('keydown', keys);
  list.addEventListener('click', choice);
  root.addEventListener('focusout', left);
  return () => {
    button.removeEventListener('click', toggle);
    root.removeEventListener('keydown', keys);
    list.removeEventListener('click', choice);
    root.removeEventListener('focusout', left);
    document.removeEventListener('pointerdown', outside, true);
  };
}

export default function fabMenu() {
  document.querySelectorAll<HTMLElement>('[data-fab-menu]').forEach((root) => setUpFabMenu(root));
}
