import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const FabPresenceContext = createContext<((change: 1 | -1) => void) | null>(null);

export function useCountFabs() {
  const [count, setCount] = useState(0);
  const report = useCallback((change: 1 | -1) => setCount((n) => n + change), []);
  return { count, report };
}

export function useRegisterFab(active: boolean) {
  const report = useContext(FabPresenceContext);
  useEffect(() => {
    if (!active || !report) return;
    report(1);
    return () => report(-1);
  }, [active, report]);
}
