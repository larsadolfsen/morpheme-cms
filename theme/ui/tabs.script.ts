export function showTab(row: Element, tab: Element) {
  const box = row.getBoundingClientRect();
  const at = tab.getBoundingClientRect();
  if (at.left < box.left) row.scrollLeft -= box.left - at.left;
  else if (at.right > box.right) row.scrollLeft += at.right - box.right;
}

export default function tabs() {
  for (const row of document.querySelectorAll('.mo-tabs')) {
    const chosen = row.querySelector('.mo-tabs__tab[aria-current]');
    if (chosen) showTab(row, chosen);
  }
  document.querySelectorAll<HTMLElement>('.mo-tabs[role="tablist"]').forEach((list) => {
    const all = () =>
      [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')].filter((tab) => tab.closest('[role="tablist"]') === list);
    const open = (to: HTMLButtonElement, scroll = true) => {
      for (const tab of all()) {
        const on = tab === to;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        const panel = tab.getAttribute('aria-controls');
        if (panel) document.getElementById(panel)?.toggleAttribute('hidden', !on);
      }
      if (scroll) showTab(list, to);
    };
    const first = all().find((tab) => tab.getAttribute('aria-selected') === 'true') ?? all()[0];
    if (first) open(first, false);

    list.addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement).closest<HTMLButtonElement>('[role="tab"]');
      if (tab && all().includes(tab)) open(tab);
    });
    list.addEventListener('keydown', (e) => {
      const tabs = all();
      const at = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (at < 0) return;
      const rtl = getComputedStyle(list).direction === 'rtl';
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      const to =
        step !== undefined ? (at + step + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (to < 0) return;
      e.preventDefault();
      open(tabs[to]);
      tabs[to].focus();
    });
  });
}
