import { createContext, useState, useMemo } from 'react';
import type { Problem } from '../../data/save/check';
import { t } from '../../../i18n';

export type Wrong = { path: string; at: number; clear: () => void };

export const WrongField = createContext<Wrong | null>(null);

export function useWrongField(say: (text: string) => void, open?: (path: string) => void) {
  const [wrong, setWrong] = useState<{ path: string; at: number } | null>(null);
  const field = useMemo<Wrong | null>(() => wrong && { ...wrong, clear: () => setWrong(null) }, [wrong]);
  const stop = (found: Problem | Problem[] | null) => {
    const all = Array.isArray(found) ? found : found ? [found] : [];
    const problem = all[0] ?? null;
    mark(problem);
    if (problem) say(all.length > 1 ? `${t.common.problems(all.length)}. ${problem.text}` : problem.text);
    return !!problem;
  };
  const mark = (problem: Problem | null) => {
    if (problem) open?.(problem.path);
    setWrong(problem && { path: problem.path, at: Date.now() });
  };
  return { field, stop, mark };
}
