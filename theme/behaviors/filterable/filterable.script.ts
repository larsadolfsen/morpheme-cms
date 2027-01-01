import { chosenFrom, disabledKeywords, fragmentOf, isOtherFragment, matching, toggled } from './filterRules.mjs';

const MAX_LINES = 2;

/** Shows the chips of one list and filters it by them. */
export function startFilter(root: HTMLElement) {
  const view = root.ownerDocument.defaultView!;
  const { history, location } = view;
  const box = root.querySelector<HTMLElement>('[data-filter-chips]')!;
  const items = [...root.querySelector<HTMLElement>('[data-filter-items]')!.children] as HTMLElement[];
  const entries = items.map((item) => ({ item, keywords: JSON.parse(item.dataset.keywords ?? '[]') as string[] }));
  const chips = [...box.querySelectorAll<HTMLButtonElement>('[data-keyword]')];
  const known = chips.map((chip) => chip.dataset.keyword ?? '');
  const clear = root.querySelector<HTMLButtonElement>('[data-filter-clear]');
  const count = root.querySelector<HTMLElement>('[data-filter-count]');
  const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
  const set = box.querySelector<HTMLElement>('.mo-chip__set');
  let chosen: string[] = [];

  function apply(announce: boolean) {
    const shown = new Set(matching(entries, chosen));
    entries.forEach((entry) => (entry.item.hidden = !shown.has(entry)));
    const off = new Set(disabledKeywords(entries, chosen, known));
    chips.forEach((chip) => {
      const keyword = chip.dataset.keyword ?? '';
      chip.setAttribute('aria-pressed', String(chosen.includes(keyword)));
      chip.disabled = off.has(keyword);
    });
    if (clear) clear.hidden = !chosen.length;
    if (empty) empty.hidden = shown.size > 0;
    if (count) count.textContent = announce ? (count.dataset.template ?? '').replace('{count}', String(shown.size)) : '';
  }

  function choose(next: string[]) {
    chosen = next;
    apply(true);
    const fragment = fragmentOf(chosen);
    history.replaceState(history.state, '', `${location.pathname}${location.search}${fragment ? `#${fragment}` : ''}`);
  }

  box.hidden = false;
  chosen = chosenFrom(location.hash, known);
  if (set && new Set(chips.map((chip) => chip.offsetTop)).size > MAX_LINES) {
    set.classList.replace('mo-chip__set-wrap', 'mo-chip__set-scroll');
  }
  chips.forEach((chip) => chip.addEventListener('click', () => choose(toggled(chosen, chip.dataset.keyword ?? ''))));
  clear?.addEventListener('click', () => {
    choose([]);
    chips[0]?.focus();
  });
  view.addEventListener('hashchange', () => {
    if (isOtherFragment(location.hash)) return;
    chosen = chosenFrom(location.hash, known);
    apply(true);
  });
  apply(false);
}

export default function filterable() {
  document.querySelectorAll<HTMLElement>('[data-filterable]').forEach(startFilter);
}
