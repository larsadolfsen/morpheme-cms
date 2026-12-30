import { motionTiming } from '@morphemecms/cms/lib/motion';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const buttonOf = (root: HTMLElement) => root.querySelector<HTMLElement>('.mo-block-more__button [aria-controls]');

export function cutList(root: HTMLElement) {
  root.setAttribute('data-cut', '');
  buttonOf(root)?.setAttribute('aria-expanded', 'false');
}

export function showMore(root: HTMLElement) {
  if (!root.hasAttribute('data-cut')) return;
  root.removeAttribute('data-cut');
  buttonOf(root)?.setAttribute('aria-expanded', 'true');
  const extra = [...root.querySelectorAll<HTMLElement>('[data-list-extra]')];
  extra[0]?.querySelector<HTMLElement>('summary, a, button')?.focus({ preventScroll: false });
  if (!calm())
    extra.forEach((item) =>
      item.animate(
        [
          { opacity: 0, transform: 'translateY(0.5rem)' },
          { opacity: 1, transform: 'none' },
        ],
        motionTiming('spatial'),
      ),
    );
}
