export default function actionBar() {
  const bar = document.querySelector('.mo-action-bar')!;
  if (CSS.supports('container-type', 'scroll-state')) return;
  let last = scrollY;
  addEventListener(
    'scroll',
    () => {
      if (Math.abs(scrollY - last) < 8) return;
      bar.toggleAttribute('data-hidden', scrollY > last && scrollY > 0);
      last = scrollY;
    },
    { passive: true },
  );
}
