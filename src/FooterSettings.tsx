import FormFrame from './editor/shell/FormFrame';
import { FieldList } from './editor/blocks/fields/FieldList';
import { Fields, type FieldContext } from './editor/blocks/fields/context';
import { WrongField } from './editor/blocks/fields/wrongField';
import { useDataFiles, type DataFilePart } from './editor/data/files/useDataFiles';
import { SettingsSections, useSettingsSections, type SettingsSection } from './SettingsSections';
import { backFrom, collections } from './editor/data/settings/site';
import type { FilesCollection } from './schema';
import type { Env } from './editor/shell/App';
import { t } from './i18n';

const collection = collections.find((c): c is FilesCollection => c.id === 'footer' && c.kind === 'files');
const parts: DataFilePart[] = collection ? [{ collection, dataFile: collection.files[0] }] : [];

const places = [{ id: 'text', label: t.library.footerSections.text, names: ['text'] }];
const placeOf = (path: string) => places.find((p) => p.names.includes(path.split('.')[0])) ?? places[0];

const back = backFrom('footer');

export default function FooterSettings({ env }: { env: Env }) {
  const layout = useSettingsSections(places);
  const form = useDataFiles(env, parts, (_file, path) => {
    const { id } = placeOf(path);
    layout.unfold(id);
    layout.steer(id);
  });
  const context: FieldContext = { relations: env.relations, lists: env.lists, testimonials: env.testimonials, site: env.site };

  const sections: SettingsSection[] = places.map((p) => ({
    id: p.id,
    label: p.label,
    content: parts[0] && (
      <WrongField.Provider value={form.wrong(0)}>
        <FieldList
          fields={parts[0].dataFile.fields.filter((f) => p.names.includes(f.name))}
          value={form.values[0]}
          onChange={(v) => form.set(0, v as Record<string, unknown>)}
        />
      </WrongField.Provider>
    ),
  }));

  return (
    <Fields.Provider value={context}>
      <FormFrame title={t.common.parts.footer} back={back} dirty={form.dirty} saving={form.saving} onSave={form.save}>
        <SettingsSections title={t.common.parts.footer} sections={sections} state={layout} />
      </FormFrame>
    </Fields.Provider>
  );
}
