import { createContext, useContext } from 'react';
import type { Env } from '../../shell/App';
import type { RepoFile } from '../save/github';

export type StartData = { files: RepoFile[]; savedAt: Env['savedAt']; builtAt: Date | null };

export const StartDataContext = createContext<StartData | null>(null);

export function useStartData(): StartData {
  const data = useContext(StartDataContext);
  if (!data) throw new Error('useStartData: no StartDataContext.Provider above this widget');
  return data;
}
