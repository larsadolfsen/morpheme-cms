import { motionTiming } from '@morphemecms/cms/lib/motion';
import { cutList, showMore } from '@theme/ui/listMoreControl';

export default function list() {
  document.querySelectorAll<HTMLElement>('[data-list-more]').forEach(cutList);
  document.addEventListener('click', (e) => {
    const root = (e.target as Element | null)?.closest('.mo-block-more__button [aria-controls]')?.closest<HTMLElement>('[data-list-more]');
    if (root) showMore(root);
  });

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bodyOf = (d: HTMLDetailsElement) => d.querySelector<HTMLElement>('.mo-list__item-expand-body')!;

  document.querySelectorAll<HTMLDetailsElement>('details.mo-list__item-expand').forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open && !still())
        bodyOf(d).animate(
          [
            { opacity: 0, transform: 'translateY(0.5rem)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming('spatial'),
        );
    }),
  );

  if (!CSS.supports('selector(::details-content)')) {
    const glide = (d: HTMLDetailsElement, open: boolean) => {
      const body = bodyOf(d);
      if (open) d.open = true;
      const full = { height: `${body.offsetHeight}px`, paddingBottom: getComputedStyle(body).paddingBottom };
      const shut = { height: '0px', paddingBottom: '0px' };
      body.style.overflow = 'hidden';
      const run = body.animate(open ? [shut, full] : [full, shut], motionTiming('spatial'));
      run.onfinish = run.oncancel = () => {
        body.style.overflow = '';
        if (!open) d.open = false;
      };
    };
    document.querySelectorAll<HTMLDetailsElement>('details.mo-list__item-expand').forEach((d) => {
      const group = d.getAttribute('name');
      d.removeAttribute('name');
      d.querySelector('summary')!.addEventListener('click', (e) => {
        const others = [
          ...document.querySelectorAll<HTMLDetailsElement>(`details.mo-list__item-expand[data-group="${group}"][open]`),
        ].filter((o) => o !== d);
        if (still()) return others.forEach((o) => (o.open = false));
        e.preventDefault();
        if (d.open) return glide(d, false);
        others.forEach((o) => glide(o, false));
        glide(d, true);
      });
      d.dataset.group = group ?? '';
    });
  }
}
