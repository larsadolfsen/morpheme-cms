import { useMemo, useState } from 'react';
import type { DataFile, FilesCollection } from '../../../schema';
import { ConflictError, type RepoFile } from '../save/github';
import { problemAt } from '../save/check';
import { useWrongField, type Wrong } from '../../blocks/fields/wrongField';
import { dataFileIn, dataOf, fieldsOf, valuesOf } from './dataFileValues';
import { asWritten } from '../settings/site';
import { changesText, lower, savedText } from '../save/deploy';
import type { Env } from '../../shell/App';
import { siteT, t } from '../../../i18n';

export type DataFilePart = { collection: FilesCollection; dataFile: DataFile };

type Values = Record<string, unknown>;

export function useDataFiles(env: Env, parts: DataFilePart[], onWrong?: (i: number, path: string) => void) {
  const { notify } = env;
  const [bases, setBases] = useState<RepoFile[]>(() =>
    parts.map((p) => dataFileIn(env.files, p.dataFile) ?? { path: p.dataFile.file, oid: '', text: '{}\n' }),
  );
  const read = (i: number, text: string) => valuesOf(text, fieldsOf(parts[i].dataFile), parts[i].dataFile, parts[i].collection, env.files);
  const initial = useMemo(() => bases.map((b, i) => read(i, b.text)), [bases]);
  const [values, setValues] = useState<Values[]>(initial);
  const [saving, setSaving] = useState(false);
  const wrongField = useWrongField((text) => notify({ text, error: true }));
  const [wrongIn, setWrongIn] = useState(-1);
  const changed = values.flatMap((v, i) => (JSON.stringify(v) !== JSON.stringify(initial[i]) ? [i] : []));

  async function save() {
    for (const i of changed) {
      const problem = problemAt(fieldsOf(parts[i].dataFile), values[i]);
      if (problem) {
        setWrongIn(i);
        onWrong?.(i, problem.path);
        wrongField.stop(problem);
        return false;
      }
    }
    const texts = changed
      .map((i) => ({ i, text: `${JSON.stringify(dataOf(fieldsOf(parts[i].dataFile), values[i], parts[i].dataFile), null, 2)}\n` }))
      .filter(({ i, text }) => text !== bases[i].text);
    if (!texts.length) {
      notify({ text: t.forms.nothingToSave });
      return false;
    }
    setSaving(true);
    notify({ text: t.common.saving });
    const done: string[] = [];
    try {
      for (const { i, text } of texts) {
        const { dataFile } = parts[i];
        const path = bases[i].path;
        const change = t.app.changes.edited(lower(dataFile.label));
        const message = siteT.forms.commit.edit(asWritten(dataFile).label.toLowerCase());
        const oids = await env.commit(message, [{ path, content: text, oid: bases[i].oid || null }], change);
        const saved = { path, oid: oids[path], text };
        setBases((all) => all.map((b, j) => (j === i ? saved : b)));
        setValues((all) => all.map((v, j) => (j === i ? read(i, text) : v)));
        env.onSaved(saved);
        done.push(change);
      }
      notify({ text: savedText(changesText(done)), kind: 'saved' });
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    values,
    initial,
    set: (i: number, v: Values) => setValues((all) => all.map((x, j) => (j === i ? v : x))),
    dirty: changed.length > 0,
    saving,
    save,
    wrong: (i: number): Wrong | null => (wrongIn === i ? wrongField.field : null),
  };
}
