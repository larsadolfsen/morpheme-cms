import { useEffect } from 'react';

const marked = (name: string) => (history.state as { sheet?: string } | null)?.sheet === name;

export function useSheetBack(open: boolean, close: () => void, name: string) {
  useEffect(() => {
    if (marked(name)) history.replaceState({ ...history.state, sheet: undefined }, '');
  }, [name]);

  useEffect(() => {
    if (!open) return;
    history.pushState({ ...history.state, sheet: name }, '');
    const onPop = () => {
      if (!marked(name)) close();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (marked(name)) history.back();
    };
  }, [open, close, name]);
}
