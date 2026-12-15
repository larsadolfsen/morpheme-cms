import { useMemo } from 'react';
import FormFrame from './FormFrame';
import { FieldList, Fields, WrongField, type FieldContext } from './fields';
import { useDataFiles, type DataFilePart } from './useDataFiles';
import { SettingsSections, useSettingsSections, type SettingsSection } from './SettingsSections';
import { PartPreview } from './partPreview';
import { footerDraft, swapFooter } from './footerPreview.mjs';
import { backFrom, collections } from './site';
import type { FilesCollection } from './schema';
import type { Env } from './App';
import { t } from './i18n';

const collection = collections.find((c): c is FilesCollection => c.id === 'footer' && c.kind === 'files');
const parts: DataFilePart[] = collection ? [{ collection, dataFile: collection.files[0] }] : [];

const places = [
  { id: 'text', label: t.library.footerSections.text, names: ['text'] },
  { id: 'contact', label: t.library.footerSections.contact, names: ['contactHeading'] },
  { id: 'links', label: t.library.footerSections.links, names: ['linksHeading', 'links'] },
];
const placeOf = (path: string) => places.find((p) => p.names.includes(path.split('.')[0])) ?? places[0];

const THEME = { linkClass: 'mo-footer__item' };

const back = backFrom('footer');

export default function FooterSettings({ env }: { env: Env }) {
  const layout = useSettingsSections(places);
  const form = useDataFiles(env, parts, (_file, path) => {
    const { id } = placeOf(path);
    layout.unfold(id);
    layout.steer(id);
  });
  const context: FieldContext = { relations: env.relations, lists: env.lists, testimonials: env.testimonials, site: env.site };

  const swap = useMemo(() => {
    const draft = footerDraft(form.initial[0] ?? {}, form.values[0] ?? {});
    return (doc: Document) => swapFooter(doc, draft, THEME);
  }, [form.initial, form.values]);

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
        <SettingsSections
          title={t.common.parts.footer}
          top={<PartPreview part="footer" swap={swap} />}
          sections={sections}
          state={layout}
        />
      </FormFrame>
    </Fields.Provider>
  );
}
