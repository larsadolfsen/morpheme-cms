import {
  chosenFrom,
  disabledKeywords,
  fragmentOf,
  isOtherFragment,
  matching,
  toggled,
} from '@morphemecms/cms/src/standard/cards/filter.mjs';
import { lightbox, type LightboxControls, type LightboxImage } from '@theme/ui/lightboxControl';

const MAX_LINES = 2;

function filter(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('ul.mo-block-cards');
  const box = root.querySelector<HTMLElement>('[data-cards-filter-box]');
  if (!list || !box) return;
  const entries = [...list.querySelectorAll<HTMLElement>(':scope > li')].map((li) => ({
    li,
    keywords: JSON.parse(li.dataset.keywords ?? '[]') as string[],
  }));
  const chips = [...box.querySelectorAll<HTMLButtonElement>('[data-keyword]')];
  const known = chips.map((chip) => chip.dataset.keyword ?? '');
  const clear = root.querySelector<HTMLButtonElement>('[data-cards-clear]');
  const count = root.querySelector<HTMLElement>('[data-cards-count]');
  const empty = root.querySelector<HTMLElement>('[data-cards-empty]');
  const set = box.querySelector<HTMLElement>('.mo-chip__set');
  let chosen: string[] = [];

  function apply(announce: boolean) {
    const shown = new Set(matching(entries, chosen));
    entries.forEach((entry) => (entry.li.hidden = !shown.has(entry)));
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
  window.addEventListener('hashchange', () => {
    if (isOtherFragment(location.hash)) return;
    chosen = chosenFrom(location.hash, known);
    apply(true);
  });
  apply(false);
}

export default function cardsBlock() {
  document.querySelectorAll<HTMLElement>('[data-cards-filter]').forEach(filter);
  const viewers = new WeakMap<HTMLElement, LightboxControls>();
  document.addEventListener('click', (e) => {
    const mouse = e as MouseEvent;
    if (mouse.defaultPrevented || mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;
    const card = (e.target as Element | null)?.closest<HTMLElement>('a[data-image]');
    const root = card?.closest<HTMLElement>('[data-cards-lightbox]');
    const el = root?.querySelector<HTMLDialogElement>('dialog[data-lightbox]');
    if (!card || !root || !el) return;
    const links = [...root.querySelectorAll<HTMLElement>('a[data-image]')].filter((a) => !a.closest<HTMLElement>('li')?.hidden);
    const at = links.indexOf(card);
    if (at < 0) return;
    let viewer = viewers.get(root);
    if (!viewer) viewers.set(root, (viewer = lightbox(el, { count: el.dataset.position ?? '{index} of {total}' })));
    const shown: LightboxImage[] = links.map((link) => {
      const img = link.querySelector<HTMLImageElement>('img')!;
      return {
        src: link.getAttribute('href') ?? img.currentSrc,
        srcset: img.getAttribute('srcset') ?? undefined,
        sizes: img.getAttribute('srcset') ? '100vw' : undefined,
        width: Number(img.getAttribute('width')) || undefined,
        height: Number(img.getAttribute('height')) || undefined,
        alt: img.alt,
        caption: link.closest<HTMLElement>('li')?.dataset.caption || undefined,
        from: img,
      };
    });
    e.preventDefault();
    viewer.open(shown, at, card);
  });
}
