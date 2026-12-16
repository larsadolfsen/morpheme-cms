const actions = 'a[href], button:not(:disabled), input:not(:disabled)';

export default function toolbar() {
  document.querySelectorAll<HTMLElement>('.mo-toolbar[role="toolbar"]').forEach((bar) => {
    const items = () => [...bar.querySelectorAll<HTMLElement>(actions)].filter((el) => el.closest('[role="toolbar"]') === bar);
    const vertical = bar.getAttribute('aria-orientation') === 'vertical';
    const pick = (to: HTMLElement) => items().forEach((el) => (el.tabIndex = el === to ? 0 : -1));
    const first = items()[0];
    if (first) pick(first);

    bar.addEventListener('focusin', (e) => {
      const at = items().find((el) => el === e.target);
      if (at) pick(at);
    });
    bar.addEventListener('keydown', (e) => {
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLElement);
      if (at < 0) return;
      const back = vertical ? 'ArrowUp' : 'ArrowLeft';
      const next = vertical ? 'ArrowDown' : 'ArrowRight';
      const to =
        e.key === next
          ? (at + 1) % all.length
          : e.key === back
            ? (at - 1 + all.length) % all.length
            : e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? all.length - 1
                : -1;
      if (to < 0 || all[at] instanceof HTMLInputElement) return;
      e.preventDefault();
      pick(all[to]);
      all[to].focus();
    });
  });
}
