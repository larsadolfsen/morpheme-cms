import { useId } from 'react';
import { locale, t } from '../i18n';
import { collections } from '../site';
import { entriesOf } from '../entries.mjs';
import { isDue, lastPostOf, nextDue, weeksSince } from '../blogRhythm.mjs';
import { useStartData } from '../startData';
import type { WidgetProps } from '../widgets';
import { SiteCard } from '../themeUi';
import { ArrowLink } from '../ui';

const lists = collections.flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));
const NEW_POST = '#new/blog';

export function BlogRhythmWidget({ settings, editing }: WidgetProps) {
  const { files } = useStartData();
  const titleId = useId();
  const every = String(settings.every ?? 'month');
  const now = Date.now();
  const last = lastPostOf(entriesOf(files, lists), now);
  const due = last === null || isDue(last, every, now);
  if (!due && !editing) return null;
  const text =
    last === null
      ? t.library.blogRhythmNone
      : due
        ? t.library.blogRhythmLast(weeksSince(last, now))
        : t.library.blogRhythmNext(
            nextDue(last, every).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
          );
  return (
    <SiteCard
      kind="outlined"
      as="section"
      aria-labelledby={titleId}
      className="mo-editor-widget-text"
      actions={
        due ? (
          <ArrowLink href={NEW_POST}>{last === null ? t.library.blogRhythmWriteFirst : t.library.blogRhythmWriteNew}</ArrowLink>
        ) : undefined
      }
    >
      <h2 id={titleId} className="mo-type-title-medium mo-editor-widget-title">
        {t.library.blogRhythmWidgetLabel}
      </h2>
      <p className="mo-editor-caption">{text}</p>
    </SiteCard>
  );
}
