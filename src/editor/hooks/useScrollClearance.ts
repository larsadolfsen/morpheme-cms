import { useEffect } from 'react';

export function useScrollClearance(edge: 'top' | 'bottom', selector: string, active = true) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const name = `--mo-editor-clearance-${edge}`;
    const bars = () => [...document.querySelectorAll<HTMLElement>(selector)];
    const update = () => {
      const tallest = Math.max(0, ...bars().map((bar) => bar.offsetHeight));
      if (tallest) root.style.setProperty(name, `${tallest + 8}px`);
      else root.style.removeProperty(name);
    };
    const watch = new ResizeObserver(update);
    bars().forEach((bar) => watch.observe(bar));
    update();
    return () => {
      watch.disconnect();
      root.style.removeProperty(name);
    };
  }, [edge, selector, active]);
}
