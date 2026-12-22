import { lightbox, type LightboxControls, type LightboxImage } from '@theme/ui/lightboxControl';

export default function cardsBlock() {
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
