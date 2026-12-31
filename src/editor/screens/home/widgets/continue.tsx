import { useEffect, useState } from 'react';
import { locale, t } from '../../../../i18n';
import { nameOf } from '../../../data/save/deploy';
import { icons } from '../../../data/settings/site';
import { when } from '../../../../when';
import { loadSavedTimes, saved } from '../../../data/save/savedTimes';
import { latestEdits } from '../../../data/dashboard/startView.mjs';
import { startListOf, storedEdits } from '../../../data/dashboard/startStorage';
import { useStartData } from '../../../data/dashboard/startData';
import { EmptyNote, segmentedListClass, SupportingText } from '../../../../ui';
import { ListItem } from '@theme/ui/List';

const SHOWN = 3;

const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export function ContinueWidget() {
  const { files, savedAt } = useStartData();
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
    <>
      <h2 className="mo-typescale-title-medium">{t.library.continueTitle}</h2>
      <ul className={segmentedListClass}>
        {rows.slice(0, SHOWN).map(({ edit, collection, file }) => {
          const Icon = icons[collection.id];
          return (
            <ListItem
              key={edit.path}
              href={`#${edit.path}`}
              leadingIcon={Icon && <Icon />}
              headline={nameOf(collection, file)}
              supporting={t.library.recentEdit(capital(collection.singular ?? collection.label), when(new Date(edit.at)))}
              truncate
            />
          );
        })}
        {!rows.length && (
          <EmptyNote item>
            <SupportingText medium>{history ? t.library.continueEmpty : t.app.loading}</SupportingText>
          </EmptyNote>
        )}
      </ul>
    </>
  );
}
