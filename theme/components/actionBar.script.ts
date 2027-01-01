export default function actionBar() {
  const bars = document.querySelectorAll<HTMLElement>('[data-place]');
  if (CSS.supports('container-type', 'scroll-state')) return;
  const toTop = document.querySelector('[data-place="corner"]:has(> [href="#top"])');
  let last = scrollY;
  const place = () => {
    for (const bar of bars) bar.toggleAttribute('data-hidden', (scrollY > last && scrollY > 0) || (bar === toTop && scrollY < innerHeight));
  };
  place();
  addEventListener(
    'scroll',
    () => {
      if (Math.abs(scrollY - last) < 8) return;
      place();
      last = scrollY;
    },
    { passive: true },
  );
}
