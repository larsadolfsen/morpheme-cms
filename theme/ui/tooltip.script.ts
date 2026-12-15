const SHOW_MS = 500;
const HIDE_MS = 150;
const EDGE = 8;
const placedByCss =
  typeof CSS !== 'undefined' && CSS.supports('anchor-name: --a') && CSS.supports('anchor-scope: --a') && CSS.supports('position-area: top');

export default function tooltips() {
  document.querySelectorAll<HTMLElement>('[data-tooltip]').forEach((anchor) => {
    const tip = anchor.querySelector<HTMLElement>('.mo-tooltip');
    if (!tip) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const place = () => {
      if (placedByCss) return;
      anchor.removeAttribute('data-tooltip-below');
      tip.style.removeProperty('--mo-comp-tooltip-shift');
      const at = anchor.getBoundingClientRect();
      if (at.top - tip.offsetHeight - EDGE < 0) anchor.setAttribute('data-tooltip-below', '');
      const box = tip.getBoundingClientRect();
      const shift = Math.max(EDGE - box.left, Math.min(0, innerWidth - EDGE - box.right));
      if (shift) tip.style.setProperty('--mo-comp-tooltip-shift', `${shift}px`);
    };
    const show = () => {
      clearTimeout(timer);
      if (anchor.hasAttribute('data-tooltip-open')) return;
      if (placedByCss) {
        tip.style.display = 'none';
        void tip.offsetHeight;
        tip.style.removeProperty('display');
        void tip.offsetHeight;
      }
      anchor.setAttribute('data-tooltip-open', '');
      place();
    };
    const hide = () => {
      clearTimeout(timer);
      anchor.removeAttribute('data-tooltip-open');
    };
    const later = (run: () => void, ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(run, ms);
    };

    let hovered = false;
    let focused = false;
    anchor.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      hovered = true;
      later(show, SHOW_MS);
    });
    anchor.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      hovered = false;
      if (!focused) later(hide, HIDE_MS);
    });
    anchor.addEventListener('focusin', (e) => {
      if (!(e.target as HTMLElement).matches(':focus-visible')) return;
      focused = true;
      show();
    });
    anchor.addEventListener('focusout', (e) => {
      if (anchor.contains(e.relatedTarget as Node | null)) return;
      focused = false;
      if (!hovered) later(hide, HIDE_MS);
    });
    anchor.addEventListener('pointerdown', (e) => !tip.contains(e.target as Node) && hide());
    addEventListener('keydown', (e) => e.key === 'Escape' && anchor.hasAttribute('data-tooltip-open') && hide());
  });
}
