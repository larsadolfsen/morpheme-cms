const pinned = (bar: HTMLElement) => ['sticky', 'fixed'].includes(getComputedStyle(bar).position);

export default function trackOnScroll(bar: HTMLElement) {
  let start = 0;
  let folded = false;
  const unfold = () => {
    if (!folded) return;
    folded = false;
    bar.removeAttribute('data-collapsed');
    bar.style.marginBlockEnd = '';
  };
  const fold = () => {
    if (!bar.matches('.mo-app-bar--medium-flexible, .mo-app-bar--large-flexible') || bar.hasAttribute('data-collapsed')) return;
    const style = getComputedStyle(bar);
    const saved = bar.offsetHeight - parseFloat(style.gridTemplateRows);
    if (!(saved > 0) || scrollY < start + saved) return;
    const margin = parseFloat(style.marginBlockEnd) + saved;
    folded = true;
    bar.setAttribute('data-collapsed', '');
    bar.style.marginBlockEnd = `${margin}px`;
  };
  const stack = () => {
    let height = 0;
    for (let other = bar.previousElementSibling; other; other = other.previousElementSibling)
      if (other.matches(".mo-app-bar[data-scroll-behavior='Sticky']")) height += (other as HTMLElement).offsetHeight;
    bar.style.setProperty('--mo-comp-app-bar-stack-offset', `${height}px`);
  };
  const update = () => {
    stack();
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    const rect = bar.getBoundingClientRect();
    const stuck = scrollY > 0 && pinned(bar) && rect.top <= top + 1;
    bar.toggleAttribute('data-stuck', stuck);
    if (stuck) return fold();
    start = Math.max(0, rect.top + scrollY - top);
    unfold();
  };
  const resize = () => {
    unfold();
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
