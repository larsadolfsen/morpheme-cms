import { t } from '../../../../i18n';
import { collections, icons } from '../../../data/settings/site';
import { when } from '../../../../when';
import { entriesOf } from '../../../data/dashboard/entries.mjs';
import { unfinishedOf } from '../../../data/dashboard/unfinished.mjs';
import { useStartData } from '../../../data/dashboard/startData';
import type { WidgetProps } from '../../../data/dashboard/widgets';
import { keep } from '../../../components/keep';
import { segmentedListClass } from '../../../../ui';
import Button from '@theme/ui/Button';
import { ListItem } from '@theme/ui/List';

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
  const rows = unfinishedOf(entriesOf(files, lists));
  if (!rows.length && !editing) return null;
  return (
    <>
      <h2 className="mo-typescale-title-medium mo-editor-widget-list-title">{t.library.unfinishedTitle}</h2>
      {rows.length ? (
        <ul className={segmentedListClass}>
          {rows.slice(0, shown).map((row) => {
            const Icon = icons[row.collection];
            return (
              <ListItem
                key={row.path}
                href={`#${row.path}`}
                leadingIcon={Icon && <Icon />}
                headline={row.title}
                supporting={statusText(row.status, row.at)}
                truncate
              />
            );
          })}
        </ul>
      ) : (
        <p className="mo-typescale-body-medium mo-editor-widget-empty">{t.library.unfinishedEmpty}</p>
      )}
      {rows.length > shown && (
        <Button kind="tonal" href={`#list/${rows[0].collection}`} onClick={() => keep(`${rows[0].collection}-status`, 'unfinished')}>
          {t.library.unfinishedShowAll}
        </Button>
      )}
    </>
  );
}
