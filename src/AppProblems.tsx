import { useEffect, useState } from 'react';
import { Notice } from './ui';
import { t } from './i18n';
import type { AppProblem } from '../lib/appProblems.mjs';
import { groupProblems, type ProblemLine } from '../lib/appProblemLines.mjs';

async function lastProblems(): Promise<AppProblem[]> {
  try {
    const res = await fetch('/api/apps/problems', { cache: 'no-store' });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return [];
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

const where = (l: ProblemLine) =>
  [
    l.place === 'hook'
      ? ((t.apps.changes as Record<string, string>)[l.hook ?? ''] ?? t.apps.problemPlaces.hook)
      : t.apps.problemPlaces[l.place],
    l.pages.length > 1 ? t.apps.problemPages(l.pages.length) : l.pages[0],
  ]
    .filter(Boolean)
    .join(' · ');

export default function AppProblems({ id }: { id: string }) {
  const [found, setFound] = useState<AppProblem[]>([]);
  useEffect(() => {
    let on = true;
    lastProblems().then((all) => on && setFound(all.filter((p) => p.app === id)));
    return () => {
      on = false;
    };
  }, [id]);
  if (!found.length) return null;
  return (
    <section className="mo-editor-group">
      <Notice title={t.apps.problemsTitle}>
        <ul className="mo-editor-stack-50">
          {groupProblems(found).map((l, i) => (
            <li key={i}>{t.apps.problemLine(where(l), l.message)}</li>
          ))}
        </ul>
      </Notice>
    </section>
  );
}
