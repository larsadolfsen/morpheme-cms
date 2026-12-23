import { type Breakpoint, atLeast } from '../../../lib/breakpoints.mjs';
import { useState, useEffect } from 'react';

export function useAtLeast(name: Exclude<Breakpoint, 'compact'>) {
  return useMedia(atLeast(name));
}

function useMedia(query: string) {
  const [is, setIs] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const change = () => setIs(list.matches);
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, [query]);
  return is;
}
