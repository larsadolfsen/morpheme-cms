export default function actionBar() {
  const bars = document.querySelectorAll<HTMLElement>('[data-place]');
  if (CSS.supports('container-type', 'scroll-state')) return;
  const button = document.querySelector('[data-place="corner"]');
  const waits = button?.matches(':has(> [href="#top"])');
  let last = scrollY;
  const place = (atEnd: boolean) => {
    const down = scrollY > last && scrollY > 0;
    for (const bar of bars)
      bar.toggleAttribute('data-hidden', bar === button ? (down && !atEnd) || (waits && scrollY < innerHeight) : down);
  };
  place(false);
  addEventListener(
    'scroll',
    () => {
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      if (Math.abs(scrollY - last) < 8 && !atEnd) return;
      place(atEnd);
      last = scrollY;
    },
    { passive: true },
  );
}
