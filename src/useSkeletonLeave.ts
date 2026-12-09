// What happens when a screen's skeleton (ListLoading.tsx, StartLoading.tsx) is replaced by its content: if the skeleton was showing, a copy of it stays
// over the arrived content and fades out while the content fades in on top (M3: "Once content is loaded, it quickly fades in on top of the skeleton
// loader"); the fades are in editor-screens.css (.mo-editor-list-leaving, [data-list-arrived]). A skeleton that was not showing yet leaves without a trace.
import { useLayoutEffect, type RefObject } from 'react';

export function useSkeletonLeave(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = root.current;
    return () => {
      if (!node || getComputedStyle(node).visibility !== 'visible') return;
      const rect = node.getBoundingClientRect();
      const copy = node.cloneNode(true) as HTMLElement;
      copy.classList.add('mo-editor-list-leaving');
      copy.setAttribute('aria-hidden', 'true');
      copy.style.cssText = `top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px`;
      const frame = node.closest('.mo-editor-content');
      // In the same commit as the content, so it never shows without it.
      copy.addEventListener('animationend', () => {
        copy.remove();
        frame?.removeAttribute('data-list-arrived');
      });
      document.body.append(copy);
      frame?.setAttribute('data-list-arrived', '');
    };
  }, []);
}
