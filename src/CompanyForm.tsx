import { useState } from 'react';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import FormFrame from './editor/shell/FormFrame';
import PartFields, { hasPreview } from './PartFields';
import PartFieldPage from './PartFieldPage';
import PartFormProviders from './PartFormProviders';
import { useFieldPages } from './useFieldPages';
import { partChange } from './partChange';
import type { Part } from './schema';
import { clean, problemAt } from './editor/data/save/check';
import { partValues } from './partValues.mjs';
import { useWrongField } from './editor/blocks/fields/wrongField';
import type { FieldContext } from './editor/blocks/fields/context';
import type { Env } from './editor/shell/App';
import { standardFileOf } from './editor/data/files/standardFile.mjs';
import { config } from '@site/config';
import { lower, savedText } from './editor/data/save/deploy';
import { asWritten } from './editor/data/settings/site';
import { keptBy } from '@site/editor';
import { siteT, t } from './i18n';

type Props = { part: Part; env: Env; files: RepoFile[] };

export function usePartForm({ part, env, files }: Props) {
  const { file: path, at, fields } = part as Required<Part>;
  const notify = env.notify;
  const wrongField = useWrongField((text) => notify({ text, error: true }));
  const [base, setBase] = useState(() => files.find((f) => f.path === path) ?? { path, oid: '', text: '{}\n' });
  const dataOf = (text: string) => {
    const data = JSON.parse(text) as Record<string, any>;
    return part.upgrade ? (part.upgrade(data) as Record<string, any>) : data;
  };
  const valuesOf = (text: string) => {
    return partValues(dataOf(text), { at, names: fields.map((f) => f.name), defaults: part.defaults, upgradeValues: part.upgradeValues });
  };
  const [initial, setInitial] = useState(() => valuesOf(base.text));
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const context: FieldContext = {
    relations: env.relations,
    lists: env.lists,
    testimonials: env.testimonials,
    site: env.site,
    standardFile: (key) => standardFileOf(files, config.standardPages, config.folders.pages, key),
  };

  async function save() {
    if (wrongField.stop(problemAt(fields, values))) return;
    const data = dataOf(base.text);
    const target = at ? (data[at] ??= {}) : data;
    const typed = clean(fields, values);
    const cleaned = part.storedValues?.(typed) ?? typed;
    for (const f of fields) if (!(f.name in cleaned)) delete target[f.name];
    Object.assign(target, cleaned);
    const text = `${JSON.stringify(data, null, 2)}\n`;
    if (text === base.text) return notify({ text: t.company.noChanges });
    const kept = keptBy(path, data, files);
    if (kept) return notify(kept);
    const message = siteT.company.commit.edit(part.commit ?? asWritten(part).label.toLowerCase());
    const changes = [{ path, content: text, oid: base.oid || null }];
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const change = await partChange(
        lower(part.label),
        cleaned,
        part.changedTo,
        { api: (p, init) => env.appApi(part.id, p, init) },
        t.app.changes,
      );
      const oids = await env.commit(message, changes, change);
      const saved = { path, oid: oids[path], text };
      setBase(saved);
      setInitial(valuesOf(text));
      setValues(valuesOf(text));
      env.onSaved(saved);
      notify({ text: savedText(change), kind: 'saved' });
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return { base, values, setValues, dirty, saving, save, wrongField, context };
}

export default function CompanyForm({ part, env, files, at: route, page }: Props & { at?: string; page?: string }) {
  const form = usePartForm({ part, env, files });
  const { dirty, saving, save } = form;
  const open = useFieldPages(part, route, route, page);
  const pageOf = route ? (name: string) => `#${route}/${name}` : undefined;
  return (
    <PartFormProviders form={form} pageOf={pageOf}>
      {open ? (
        <PartFieldPage part={part} field={open} route={route!} form={form} back={{ href: `#${route}`, label: part.label }} />
      ) : (
        <FormFrame
          title={part.label}
          back={part.back ?? { href: '#company', label: t.common.parts.company }}
          dirty={dirty}
          saving={saving}
          onSave={save}
          panel={hasPreview(part)}
        >
          <PartFields part={part} files={files} env={env} form={form} />
        </FormFrame>
      )}
    </PartFormProviders>
  );
}
