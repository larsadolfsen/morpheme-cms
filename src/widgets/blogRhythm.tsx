import { locale, t } from '../i18n';
import { collections } from '../site';
import { entriesOf } from '../entries.mjs';
import { isDue, lastPostOf, nextDue, weeksSince } from '../blogRhythm.mjs';
import { useStartData } from '../startData';
import type { WidgetProps } from '../widgets';
import { materialIcon } from '../icon';
import { LinkButton } from '../ui';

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
      <h2 className="mo-type-label-large">{t.library.blogRhythmWidgetLabel}</h2>
      <div>
        {last === null ? (
          <p className="mo-type-body-medium">{t.library.blogRhythmNone}</p>
        ) : due ? (
          <>
            <p className="mo-type-display-small">{t.library.blogRhythmWeeks(weeksSince(last, now))}</p>
            <p className="mo-type-body-medium">{t.library.blogRhythmSince}</p>
          </>
        ) : (
          <p className="mo-type-body-medium">
            {t.library.blogRhythmNext(
              nextDue(last, every).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
            )}
          </p>
        )}
      </div>
      {due && (
        <LinkButton kind="filled" href={NEW_POST} icon={materialIcon('edit')}>
          {last === null ? t.library.blogRhythmWriteFirst : t.library.blogRhythmWriteNew}
        </LinkButton>
      )}
    </>
  );
}
