import { useEffect } from 'react';

/** Hears an event in the page's frame, which the editor's own document doesn't get. */
export function usePageEvent(frame: HTMLIFrameElement | null, type: 'pointerdown' | 'scroll', onEvent?: () => void) {
  useEffect(() => {
    const page = frame?.contentDocument;
    if (!page || !onEvent) return;
    page.addEventListener(type, onEvent, { passive: true });
    return () => page.removeEventListener(type, onEvent);
  }, [frame, type, onEvent]);
}
