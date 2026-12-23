import { motionTiming } from '@morphemecms/cms/lib/motion';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function cutMoreRows(root: HTMLElement) {
  const button = root.querySelector<HTMLElement>('.mo-block-more__button button, .mo-block-more__button [aria-controls]');
  root.setAttribute('data-cut', '');
  button?.setAttribute('aria-expanded', 'false');
}

export function showMoreRows(root: HTMLElement) {
  if (!root.hasAttribute('data-cut')) return;
  root.removeAttribute('data-cut');
  const extra = [...root.querySelectorAll<HTMLElement>('[data-extra]')];
  root.querySelector<HTMLElement>('.mo-block-more__button [aria-controls]')?.setAttribute('aria-expanded', 'true');
  const first = extra[0];
  first?.querySelector<HTMLElement>('summary, a, button')?.focus({ preventScroll: false });
  if (!calm())
    extra.forEach((row) =>
      row.animate(
        [
          { opacity: 0, transform: 'translateY(0.5rem)' },
          { opacity: 1, transform: 'none' },
        ],
        motionTiming('spatial'),
      ),
    );
}
