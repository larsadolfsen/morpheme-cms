export default function trackOnScroll(bar: HTMLElement) {
  let start = 0;
  let width = innerWidth;
  const unfold = () => {
    if (!bar.style.marginBlockEnd) return;
    bar.removeAttribute('data-collapsed');
    bar.style.marginBlockEnd = '';
  };
  const fold = () => {
    if (!bar.matches('.mo-app-bar--medium-flexible, .mo-app-bar--large-flexible') || bar.hasAttribute('data-collapsed')) return;
    const style = getComputedStyle(bar);
    const saved = parseFloat(style.gridTemplateRows.split(' ')[1] ?? '');
    if (!(saved > 0) || scrollY < start + saved) return;
    bar.style.marginBlockEnd = `${parseFloat(style.marginBlockEnd) + saved}px`;
    bar.setAttribute('data-collapsed', '');
  };
  const stack = () => {
    let height = 0;
    for (let other = bar.previousElementSibling; other; other = other.previousElementSibling)
      if (other.matches(".mo-app-bar[data-scroll-behavior='Sticky']")) height += (other as HTMLElement).offsetHeight;
    bar.style.setProperty('--mo-comp-app-bar-stack-offset', `${height}px`);
  };
  const update = () => {
    stack();
    const { position, top: inset } = getComputedStyle(bar);
    const top = parseFloat(inset) || 0;
    const rect = bar.getBoundingClientRect();
    const stuck = scrollY > 0 && (position === 'sticky' || position === 'fixed') && rect.top <= top + 1;
    bar.toggleAttribute('data-stuck', stuck);
    if (stuck) return fold();
    start = Math.max(0, rect.top + scrollY - top);
    unfold();
  };
  const resize = () => {
    if (innerWidth !== width) unfold();
    width = innerWidth;
    update();
  };
  update();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', resize, { passive: true });
  return () => {
    removeEventListener('scroll', update);
    removeEventListener('resize', resize);
    unfold();
    bar.style.removeProperty('--mo-comp-app-bar-stack-offset');
  };
}
