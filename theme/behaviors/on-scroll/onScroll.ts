export default function trackOnScroll(bar: HTMLElement) {
  const update = () => bar.toggleAttribute('data-stuck', scrollY > 0);
  update();
  addEventListener('scroll', update, { passive: true });
  return () => removeEventListener('scroll', update);
}
