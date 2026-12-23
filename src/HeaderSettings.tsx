import { useMemo, type ReactNode } from 'react';
import FormFrame from './FormFrame';
import { FieldList } from './editor/blocks/fields/FieldList';
import { Fields, type FieldContext } from './editor/blocks/fields/context';
import { ObjectFields } from './editor/blocks/fields/ObjectFields';
import { WrongField } from './editor/blocks/fields/wrongField';
import { DataFileFields } from './DataFileFields';
import { useDataFiles, type DataFilePart } from './editor/data/files/useDataFiles';
import { SettingsSections, useSettingsSections, type SettingsSection } from './SettingsSections';
import { PartPreview } from './partPreview';
import { headerDraft, swapHeader } from './editor/data/settings/headerPreview.mjs';
import { headerThemeOf } from './editor/shell/headerTheme';
import { backFrom, collections } from './editor/data/settings/site';
import type { FilesCollection } from './schema';
import type { Env } from './editor/shell/App';
import { t } from './i18n';

const FILES = { menu: 'menu', mobileMenu: 'mobile-menu', header: 'header-button' } as const;
const parts: DataFilePart[] = Object.values(FILES).flatMap((id) => {
  const collection = collections.find((c): c is FilesCollection => c.id === id && c.kind === 'files');
  return collection ? [{ collection, dataFile: collection.files[0] }] : [];
});
const at = (id: string) => parts.findIndex((p) => p.collection.id === id);

type Place = { id: string; label: string; file: number; field?: string };
const places: Place[] = parts.flatMap(({ collection, dataFile }, file): Place[] => {
  if (dataFile.root) return [{ id: collection.id, label: collection.label, file }];
  const groups = dataFile.fields
    .filter((f) => f.type === 'object' || f.type === 'markdown')
    .map((f) => ({ id: f.name, label: f.label, file, field: f.name }));
  const rest = dataFile.fields.some((f) => f.type !== 'object' && f.type !== 'markdown')
    ? [{ id: `${collection.id}-rest`, label: t.library.headerMenuButton, file }]
    : [];
  return [...groups, ...rest];
});
function placeOf(file: number, path: string) {
  const mine = places.filter((p) => p.file === file);
  return mine.find((p) => p.field === path.split('.')[0]) ?? mine.find((p) => !p.field)!;
}

type Values = Record<string, unknown>[];
const shapeOf = (values: Values) => ({
  menu: values[at(FILES.menu)] ?? {},
  mobileMenu: values[at(FILES.mobileMenu)] ?? {},
  header: values[at(FILES.header)] ?? {},
});

const back = backFrom('header');

export default function HeaderSettings({ env }: { env: Env }) {
  const layout = useSettingsSections(places);
  const form = useDataFiles(env, parts, (file, path) => {
    const { id } = placeOf(file, path);
    layout.unfold(id);
    layout.steer(id);
  });
  const context: FieldContext = { relations: env.relations, lists: env.lists, testimonials: env.testimonials, site: env.site };

  const swap = useMemo(() => {
    const draft = headerDraft(shapeOf(form.initial), shapeOf(form.values));
    return (doc: Document) => swapHeader(doc, draft, headerThemeOf());
  }, [form.initial, form.values]);

  const fieldsOf = ({ file, field }: Place): ReactNode => {
    const { dataFile } = parts[file];
    const value = form.values[file];
    const set = (v: unknown) => form.set(file, v as Record<string, unknown>);
    if (dataFile.root) return <DataFileFields dataFile={dataFile} value={value} onChange={set} add />;
    const own = dataFile.fields.find((f) => f.name === field);
    if (own?.type === 'object')
      return <ObjectFields field={own} value={value[own.name]} onChange={(v) => set({ ...value, [own.name]: v })} />;
    if (own) return <FieldList fields={[own]} value={value} onChange={set} />;
    return <FieldList fields={dataFile.fields.filter((f) => f.type !== 'object' && f.type !== 'markdown')} value={value} onChange={set} />;
  };
  const sections: SettingsSection[] = places.map((p) => ({
    id: p.id,
    label: p.label,
    content: <WrongField.Provider value={form.wrong(p.file)}>{fieldsOf(p)}</WrongField.Provider>,
  }));

  return (
    <Fields.Provider value={context}>
      <FormFrame title={t.common.parts.header} back={back} dirty={form.dirty} saving={form.saving} onSave={form.save}>
        <SettingsSections
          title={t.common.parts.header}
          top={<PartPreview part="header" swap={swap} />}
          sections={sections}
          state={layout}
        />
      </FormFrame>
    </Fields.Provider>
  );
}
