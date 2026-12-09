// What happens when a screen's skeleton (ListLoading.tsx, StartLoading.tsx) is replaced by its content: if the skeleton was showing, a copy of it stays
// over the arrived content and fades out while the content fades in on top (M3: "Once content is loaded, it quickly fades in on top of the skeleton
// loader"); the fades are in editor-screens.css (.mo-editor-list-leaving, [data-list-arrived]). A skeleton that was not showing yet leaves without a trace.
// A skeleton that is replaced by another one in the same render (the start screen's: the files, then the dashboard) is no arrival: nothing fades.
import { useLayoutEffect, type RefObject } from 'react';

let pending: { copy: HTMLElement; frame: Element | null } | null = null;

export function useSkeletonLeave(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = root.current;
    // A new skeleton in the same render takes the place of the one that left.
    pending = null;
    return () => {
      if (!node || getComputedStyle(node).visibility !== 'visible') return;
      const rect = node.getBoundingClientRect();
      const copy = node.cloneNode(true) as HTMLElement;
      copy.classList.add('mo-editor-list-leaving');
      copy.setAttribute('aria-hidden', 'true');
      copy.style.cssText = `top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px`;
      const mine = { copy, frame: node.closest('.mo-editor-content') };
      pending = mine;
      // Before the next paint, so the content never shows without it.
      queueMicrotask(() => {
        if (pending !== mine) return;
        pending = null;
        const done = () => {
          copy.remove();
          mine.frame?.removeAttribute('data-list-arrived');
        };
        copy.addEventListener('animationend', done);
        document.body.append(copy);
        mine.frame?.setAttribute('data-list-arrived', '');
      });
    };
  }, []);
}
