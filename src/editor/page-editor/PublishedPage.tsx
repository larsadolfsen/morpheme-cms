import { useEffect, useState } from 'react';
import { t } from '../../i18n';
import { EmptyNote } from '../../ui';
import { PageFrame } from '../components/PageFrame';

export function PublishedPage({ load, width, title }: { load: () => Promise<string>; width: number; title: string }) {
  const [html, setHtml] = useState('');
  const [problem, setProblem] = useState('');
  useEffect(() => {
    load().then(setHtml, (e: Error) => setProblem(e.message));
  }, []);
  if (!html) return <EmptyNote busy={!problem}>{problem || t.app.loading}</EmptyNote>;
  return <PageFrame html={html} width={width} title={title} />;
}
