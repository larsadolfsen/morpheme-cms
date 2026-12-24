import { locale, t } from '../../../../i18n';
import { collections } from '../../../data/settings/site';
import { entriesOf } from '../../../data/dashboard/entries.mjs';
import { isDue, lastPostOf, nextDue, weeksSince } from '../../../data/dashboard/blogRhythm.mjs';
import { useStartData } from '../../../data/dashboard/startData';
import type { WidgetProps } from '../../../data/dashboard/widgets';
import Button from '@theme/ui/Button';

const lists = collections.flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));
const NEW_POST = '#new/blog';

export function BlogRhythmWidget({ settings, editing }: WidgetProps) {
  const { files } = useStartData();
  const every = String(settings.every ?? 'month');
  const now = Date.now();
  const last = lastPostOf(entriesOf(files, lists), now);
  const due = last === null || isDue(last, every, now);
  if (!due && !editing) return null;
  return (
    <>
      <h2 className="mo-typescale-label-large">{t.library.blogRhythmWidgetLabel}</h2>
      <div>
        {last === null ? (
          <p className="mo-typescale-body-medium">{t.library.blogRhythmNone}</p>
        ) : due ? (
          <>
            <p className="mo-typescale-display-small">{t.library.blogRhythmWeeks(weeksSince(last, now))}</p>
            <p className="mo-typescale-body-medium">{t.library.blogRhythmSince}</p>
          </>
        ) : (
          <p className="mo-typescale-body-medium">
            {t.library.blogRhythmNext(
              nextDue(last, every).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
            )}
          </p>
        )}
      </div>
      {due && (
        <Button kind="filled" href={NEW_POST} icon="edit">
          {last === null ? t.library.blogRhythmWriteFirst : t.library.blogRhythmWriteNew}
        </Button>
      )}
    </>
  );
}
