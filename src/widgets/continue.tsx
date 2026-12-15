import { useEffect, useId, useState } from 'react';
import { locale, t } from '../i18n';
import { nameOf } from '../deploy';
import { icons } from '../site';
import { when } from '../when';
import { loadSavedTimes, saved } from '../savedTimes';
import { latestEdits } from '../startView.mjs';
import { startListOf, storedEdits } from '../startStorage';
import { useStartData } from '../startData';
import { SiteCard } from '../themeUi';
import { ListItem, segmentedListClass } from '../ui';

const SHOWN = 3;

const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export function ContinueWidget() {
  const { files, savedAt } = useStartData();
  const titleId = useId();
  const [edits] = useState(storedEdits);
  const startFiles = files.filter((f) => startListOf(f.path));
  const [history, setHistory] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    let live = true;
    const fromCache = () =>
      Object.fromEntries(startFiles.flatMap((f) => (saved.has(f.path) ? [[f.path, saved.get(f.path)!.date.getTime()]] : [])));
    loadSavedTimes(savedAt, startFiles).then(
      () => live && setHistory(fromCache()),
      () => live && setHistory(fromCache()),
    );
    return () => {
      live = false;
    };
  }, [startFiles.map((f) => `${f.path}@${f.oid}`).join()]);
  const rows = latestEdits(edits, history ?? {}).flatMap((edit) => {
    const collection = startListOf(edit.path);
    const file = collection && files.find((f) => f.path === edit.path);
    return collection && file ? [{ edit, collection, file }] : [];
  });
  return (
    <SiteCard kind="outlined" as="section" aria-labelledby={titleId} className="mo-editor-widget-list">
      <h2 id={titleId} className="mo-type-title-medium mo-editor-widget-list-title">
        {t.library.continueTitle}
      </h2>
      {rows.length ? (
        <ul className={segmentedListClass}>
          {rows.slice(0, SHOWN).map(({ edit, collection, file }) => (
            <ListItem
              key={edit.path}
              href={`#${edit.path}`}
              icon={icons[collection.id]}
              headline={nameOf(collection, file)}
              supporting={t.library.recentEdit(capital(collection.singular ?? collection.label), when(new Date(edit.at)))}
              truncate
            />
          ))}
        </ul>
      ) : (
        <p className="mo-type-body-medium mo-editor-widget-empty">{history ? t.library.continueEmpty : t.app.loading}</p>
      )}
    </SiteCard>
  );
}
