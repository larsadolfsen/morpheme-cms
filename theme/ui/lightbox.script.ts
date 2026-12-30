import { lightbox, type LightboxControls, type LightboxImage } from '@theme/ui/lightboxControl';

const OPENS = '[data-lightbox-image], [data-lightbox-video]';

function shownIn(el: HTMLElement): LightboxImage {
  const { lightboxVideo, title = '', aspect, caption } = el.dataset;
  if (lightboxVideo)
    return {
      src: '',
      alt: '',
      video: { src: lightboxVideo, title, ratio: Number(aspect) || undefined },
      from: el.querySelector<HTMLElement>('[data-video]') ?? el,
    };
  const img = el.querySelector<HTMLImageElement>('img')!;
  const srcset = img.getAttribute('srcset') ?? undefined;
  return {
    src: el.getAttribute('href') ?? img.getAttribute('src') ?? img.currentSrc,
    srcset,
    sizes: srcset && '100vw',
    width: Number(img.getAttribute('width')) || undefined,
    height: Number(img.getAttribute('height')) || undefined,
    alt: img.alt,
    caption,
    from: img,
  };
}

export default function openLightboxes() {
  const viewers = new WeakMap<HTMLDialogElement, LightboxControls>();
  const open = (chosen: HTMLElement) => {
    const root = chosen.closest<HTMLElement>(':has(> dialog[data-lightbox])');
    const dialog = root?.querySelector<HTMLDialogElement>(':scope > dialog[data-lightbox]');
    if (!root || !dialog) return false;
    let viewer = viewers.get(dialog);
    if (!viewer) viewers.set(dialog, (viewer = lightbox(dialog, { count: dialog.dataset.position ?? '{index} of {total}' })));
    const all = [...root.querySelectorAll<HTMLElement>(OPENS)].filter((el) => !el.closest('[hidden]'));
    viewer.open(all.map(shownIn), all.indexOf(chosen), chosen.closest<HTMLElement>('[data-carousel-item]') ?? chosen);
    return true;
  };
  document.addEventListener(
    'click',
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const chosen = (e.target as Element | null)?.closest<HTMLElement>(OPENS);
      if (!chosen || !open(chosen)) return;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target as Element | null;
    const chosen = item?.matches('[data-carousel-item]') && item.querySelector<HTMLElement>(OPENS);
    if (chosen && open(chosen)) e.preventDefault();
  });
}
