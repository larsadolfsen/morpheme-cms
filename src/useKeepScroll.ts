import { useEffect, useLayoutEffect, useRef } from 'react';

export function useKeepScroll(away: boolean) {
  const scrolled = useRef(0);
  useEffect(() => {
    if (away) return;
    const keep = () => (scrolled.current = scrollY);
    addEventListener('scroll', keep, { passive: true });
    return () => removeEventListener('scroll', keep);
  }, [away]);
  useLayoutEffect(() => {
    scrollTo(0, away ? 0 : scrolled.current);
  }, [away]);
}
