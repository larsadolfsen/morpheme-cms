import { chosenFrom, disabledTags, fragmentOf, matching, toggled } from '@morphemecms/cms/src/standard/imagegrid/filter.mjs';
import { lightbox, type LightboxImage } from '@theme/ui/lightboxControl';

const MAX_LINES = 2;

function grid(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('.mo-block-imagegrid__grid');
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
  const images = items.map((li) => ({
    li,
    src: li.querySelector('a[data-image]')?.getAttribute('href') ?? li.dataset.index ?? '',
    tags: (li.dataset.tags ?? '').split(',').filter(Boolean),
  }));
  const box = root.querySelector<HTMLElement>('[data-imagegrid-filter]');
  const chips = box ? [...box.querySelectorAll<HTMLButtonElement>('[data-tag]')] : [];
  const known = chips.map((chip) => chip.dataset.tag ?? '');
  const clear = root.querySelector<HTMLButtonElement>('[data-imagegrid-clear]');
  const count = root.querySelector<HTMLElement>('[data-imagegrid-count]');
  const empty = root.querySelector<HTMLElement>('[data-imagegrid-empty]');
  const set = box?.querySelector<HTMLElement>('.mo-chip__set');
  const start = (root.dataset.start ?? '').split(',').filter(Boolean);
  let chosen: string[] = [];

  function apply(announce: boolean) {
    const shown = new Set(matching(images, chosen));
    images.forEach((image) => (image.li.hidden = !shown.has(image)));
    const off = new Set(disabledTags(images, chosen, known));
    chips.forEach((chip) => {
      const tag = chip.dataset.tag ?? '';
      chip.setAttribute('aria-pressed', String(chosen.includes(tag)));
      chip.disabled = off.has(tag);
    });
    if (clear) clear.hidden = !chosen.length;
    if (empty) empty.hidden = shown.size > 0;
    if (count) {
      count.textContent = announce ? (count.dataset.template ?? '').replace('{count}', String(shown.size)) : '';
    }
  }

  function remember() {
    const fragment = fragmentOf(chosen);
    history.replaceState(history.state, '', `${location.pathname}${location.search}${fragment ? `#${fragment}` : ''}`);
  }

  function choose(next: string[]) {
    chosen = next;
    apply(true);
    remember();
  }

  if (box) {
    box.hidden = false;
    chosen = location.hash ? chosenFrom(location.hash, known) : start;
    if (set && set.getBoundingClientRect().height > MAX_LINES * (chips[0]?.getBoundingClientRect().height ?? 32) + 16) {
      set.classList.replace('mo-chip__set-wrap', 'mo-chip__set-scroll');
    }
    chips.forEach((chip) => chip.addEventListener('click', () => choose(toggled(chosen, chip.dataset.tag ?? ''))));
    clear?.addEventListener('click', () => {
      choose([]);
      chips[0]?.focus();
    });
    window.addEventListener('hashchange', () => {
      chosen = chosenFrom(location.hash, known);
      apply(true);
    });
    apply(false);
  }

  const el = root.querySelector<HTMLDialogElement>('dialog[data-lightbox]');
  if (!el || !root.hasAttribute('data-open')) return;
  const viewer = lightbox(el, { count: el.dataset.position ?? '{index} of {total}' });
  list.addEventListener('click', (e) => {
    const mouse = e as MouseEvent;
    if (mouse.defaultPrevented || mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;
    const card = (e.target as Element | null)?.closest<HTMLElement>('a[data-image]');
    const li = card?.closest<HTMLElement>('li');
    if (!card || !li) return;
    const visible = items.filter((item) => !item.hidden);
    const at = visible.indexOf(li);
    if (at < 0) return;
    const shown: LightboxImage[] = visible.map((item) => {
      const img = item.querySelector<HTMLImageElement>('img')!;
      return {
        src: item.querySelector<HTMLAnchorElement>('a[data-image]')?.getAttribute('href') ?? img.currentSrc,
        srcset: img.getAttribute('srcset') ?? undefined,
        sizes: img.getAttribute('srcset') ? '100vw' : undefined,
        width: Number(img.getAttribute('width')) || undefined,
        height: Number(img.getAttribute('height')) || undefined,
        alt: img.alt,
        caption: item.dataset.caption || undefined,
        from: img,
      };
    });
    e.preventDefault();
    viewer.open(shown, at, card);
  });
}

export default function imagegrid() {
  document.querySelectorAll<HTMLElement>('[data-imagegrid]').forEach(grid);
}
