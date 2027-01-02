import { useEffect } from 'react';

const marked = (name: string) => (history.state as { sheet?: string } | null)?.sheet === name;

/** The step back from a closed sheet, while the browser still takes it. */
let steppingBack: Promise<void> | undefined;

const stepBack = () => {
  steppingBack = new Promise((resolve) => {
    const onPop = () => {
      steppingBack = undefined;
      resolve();
    };
    window.addEventListener('popstate', onPop, { once: true });
  });
  history.back();
};

export function useSheetBack(open: boolean, close: () => void, name: string) {
  useEffect(() => {
    if (marked(name)) history.replaceState({ ...history.state, sheet: undefined }, '');
  }, [name]);

  useEffect(() => {
    if (!open) return;
    let left = false;
    const onPop = () => {
      if (!marked(name)) close();
    };
    const enter = () => {
      if (left) return;
      history.pushState({ ...history.state, sheet: name }, '');
      window.addEventListener('popstate', onPop);
    };
    if (steppingBack) void steppingBack.then(enter);
    else enter();
    return () => {
      left = true;
      window.removeEventListener('popstate', onPop);
      if (marked(name)) stepBack();
    };
  }, [open, close, name]);
}
