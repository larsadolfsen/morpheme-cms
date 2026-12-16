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
      copy.addEventListener('animationend', () => {
        copy.remove();
        frame?.removeAttribute('data-list-arrived');
      });
      document.body.append(copy);
      frame?.setAttribute('data-list-arrived', '');
    };
  }, []);
}
