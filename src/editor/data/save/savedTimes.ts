import type { RepoFile } from './github';
import type { Env } from '../../shell/App';

export const saved = new Map<string, { oid: string; date: Date }>();

export async function loadSavedTimes(savedAt: Env['savedAt'], files: RepoFile[]): Promise<boolean> {
  const missing = files.filter((f) => saved.get(f.path)?.oid !== f.oid);
  if (!missing.length) return false;
  const times = await savedAt(missing.map((f) => f.path));
  for (const f of missing) if (times[f.path]) saved.set(f.path, { oid: f.oid, date: times[f.path] });
  return true;
}
