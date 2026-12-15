import { useId } from 'react';
import { t } from '../i18n';
import { collections, icons } from '../site';
import { when } from '../when';
import { entriesOf } from '../entries.mjs';
import { unfinishedOf } from '../unfinished.mjs';
import { useStartData } from '../startData';
import type { WidgetProps } from '../widgets';
import { SiteCard } from '../themeUi';
import { ListItem, LinkButton, keep, segmentedListClass } from '../ui';

const shown = 3;

const lists = collections.flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));

const statusText = (status: string, at: number | null) =>
  status === 'draft'
    ? t.library.status.draft
    : status === 'waiting'
      ? at === null
        ? t.library.status.unpublishedChanges
        : t.library.status.scheduledChanges(when(new Date(at)))
      : at === null
        ? t.library.status.scheduled
        : t.library.status.scheduledAt(when(new Date(at)));

export function UnfinishedWidget({ editing }: WidgetProps) {
  const { files } = useStartData();
  const titleId = useId();
  const rows = unfinishedOf(entriesOf(files, lists));
  if (!rows.length && !editing) return null;
  return (
    <SiteCard
      kind="outlined"
      as="section"
      aria-labelledby={titleId}
      className="mo-editor-widget-list"
      actions={
        rows.length > shown ? (
          <LinkButton kind="text" href={`#list/${rows[0].collection}`} onClick={() => keep(`${rows[0].collection}-status`, 'unfinished')}>
            {t.library.unfinishedShowAll}
          </LinkButton>
        ) : undefined
      }
    >
      <h2 id={titleId} className="mo-type-title-medium mo-editor-widget-list-title">
        {t.library.unfinishedTitle}
      </h2>
      {rows.length ? (
        <ul className={segmentedListClass}>
          {rows.slice(0, shown).map((row) => (
            <ListItem
              key={row.path}
              href={`#${row.path}`}
              icon={icons[row.collection]}
              headline={row.title}
              supporting={statusText(row.status, row.at)}
              truncate
            />
          ))}
        </ul>
      ) : (
        <p className="mo-type-body-medium mo-editor-widget-empty">{t.library.unfinishedEmpty}</p>
      )}
    </SiteCard>
  );
}
