export default function actionBar() {
  if (CSS.supports('container-type', 'scroll-state')) return;
  const bars = document.querySelectorAll('[data-place]:not([data-place="corner"])');
  const buttons = [...document.querySelectorAll('[data-place="corner"]')].map((button) => ({
    button,
    waits: button.matches(':has(> [href="#top"])'),
  }));
  let last = scrollY;
  const place = (atEnd: boolean) => {
    const down = scrollY > last && scrollY > 0;
    for (const bar of bars) bar.toggleAttribute('data-hidden', down);
    for (const { button, waits } of buttons) button.toggleAttribute('data-hidden', (down && !atEnd) || (waits && scrollY < innerHeight));
  };
  place(false);
  addEventListener(
    'scroll',
    () => {
      const atEnd = buttons.length > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      if (Math.abs(scrollY - last) < 8 && !atEnd) return;
      place(atEnd);
      last = scrollY;
    },
    { passive: true },
  );
}
