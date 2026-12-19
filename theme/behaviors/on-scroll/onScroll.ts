const pinned = (bar: HTMLElement) => ['sticky', 'fixed'].includes(getComputedStyle(bar).position);

export default function trackOnScroll(bar: HTMLElement) {
  const update = () => bar.toggleAttribute('data-stuck', scrollY > 0 && pinned(bar));
  update();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update, { passive: true });
  return () => {
    removeEventListener('scroll', update);
    removeEventListener('resize', update);
  };
}
