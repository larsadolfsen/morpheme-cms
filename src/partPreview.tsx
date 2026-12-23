import { useEffect, useState } from 'react';
import { siteShell, documentHtml, PREVIEW_WIDTH } from './pagePreview';
import { EmptyNote } from './ui';
import { FieldGroup } from './editor/components/FieldGroup';
import { FormField } from './editor/components/FormField';
import { PageFrame } from './editor/components/PageFrame';
import { t } from './i18n';

const SETTLE = 250;

export function PartPreview({ part, swap }: { part: string; swap: (doc: Document) => void }) {
  const selector = `[data-editor="${part}"]`;
  const [shell, setShell] = useState<Document | null>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    siteShell('/', selector).then(setShell, (e) => setProblem(t.preview.failed((e as Error).message)));
  }, [selector]);

  useEffect(() => {
    if (!shell) return;
    let stopped = false;
    const timer = setTimeout(() => {
      const doc = shell.cloneNode(true) as Document;
      try {
        swap(doc);
      } catch (e) {
        return setProblem(t.preview.failed((e as Error).message));
      }
      documentHtml(doc).then((page) => !stopped && setHtml(page));
    }, SETTLE);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [shell, swap]);

  return (
    <FieldGroup label={t.preview.title}>
      {html ? (
        <>
          <FormField label={t.preview.phone}>
            <PageFrame html={html} width={PREVIEW_WIDTH.compact} title={t.preview.phone} part={selector} />
          </FormField>
          <FormField label={t.preview.computer}>
            <PageFrame html={html} width={PREVIEW_WIDTH.large} title={t.preview.computer} part={selector} />
          </FormField>
        </>
      ) : (
        <EmptyNote busy={!problem}>{problem || t.preview.making}</EmptyNote>
      )}
    </FieldGroup>
  );
}
