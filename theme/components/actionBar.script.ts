export default function actionBar() {
  const bars = document.querySelectorAll('[data-place]');
  if (CSS.supports('container-type', 'scroll-state')) return;
  let last = scrollY;
  addEventListener(
    'scroll',
    () => {
      if (Math.abs(scrollY - last) < 8) return;
      for (const bar of bars) bar.toggleAttribute('data-hidden', scrollY > last && scrollY > 0);
      last = scrollY;
    },
    { passive: true },
  );
}
