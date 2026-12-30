import type { Field } from '../../../schema';
import { t } from '../../../i18n';
import { examples, sample } from './texts';
import { materialIcon, iconOptions } from '../../../icon';
import { siteBlocks } from '../../data/blocks/registry';
import type { Env } from '../../shell/App';
import { useMemo, useState } from 'react';
import { exampleData, exampleImage } from './examples';
import { useGrouped, useSearched, PartGroup, Part } from '../../components/PartsShown';
import { SheetBody } from '../../components/SheetBody';
import { exampleOf } from '../../../blocks';
import { newValue, problemAt } from '../../data/save/check';
import { useWrongField, WrongField } from '../../blocks/fields/wrongField';
import { type FieldContext, Fields } from '../../blocks/fields/context';
import { FieldList } from '../../blocks/fields/FieldList';
import { SupportingText } from '../../../ui';
import Button from '@theme/ui/Button';

type FieldType = { name: string; use: string; fields: Field[] };

function fieldTypes(): FieldType[] {
  const { fields: f } = t.parts;
  const types: FieldType[] = [
    {
      name: 'string · required, max, placeholder, pattern, address, digitsInPairs, phone, chips, edit',
      use: f.use.string,
      fields: [
        { name: 'heading', label: f.heading, type: 'string', required: true, max: 60, hint: f.headingHint },
        { name: 'tagline', label: f.underName, type: 'string', placeholder: () => examples.contact.name, hint: f.underNameHint },
        { name: 'email', label: f.email, type: 'string', pattern: ['^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', f.emailForm] },
        { name: 'path', label: sample.address, type: 'string', address: 'page' },
        { name: 'cvr', label: f.cvr, type: 'string', digitsInPairs: 8 },
        { name: 'phone', label: sample.phone, type: 'string', phone: '+45', digitsInPairs: 8 },
        { name: 'keyword', label: f.keyword, type: 'string', chips: 'one' },
        { name: 'keywords', label: f.keywords, type: 'string', chips: 'many' },
        { name: 'linkText', label: f.linkText, type: 'string', edit: { to: 'style/color', text: f.editColors } },
      ],
    },
    {
      name: 'text · max',
      use: f.use.text,
      fields: [{ name: 'description', label: sample.description, type: 'text', required: true, max: 160, hint: f.descriptionHint }],
    },
    { name: 'markdown', use: f.use.markdown, fields: [{ name: 'body', label: f.text, type: 'markdown' }] },
    { name: 'number', use: f.use.number, fields: [{ name: 'price', label: f.price, type: 'number', required: true }] },
    {
      name: 'date, datetime',
      use: f.use.date,
      fields: [
        { name: 'date', label: f.date, type: 'date' },
        { name: 'publish', label: f.publish, type: 'datetime' },
      ],
    },
    {
      name: 'boolean · toggle',
      use: f.use.boolean,
      fields: [
        { name: 'frontPage', label: f.frontPage, type: 'boolean' },
        { name: 'popup', label: f.popup, type: 'boolean', toggle: [f.shown, f.hidden] },
      ],
    },
    {
      name: 'select · options, only, narrow, segments, cards, icons, locked',
      use: f.use.select,
      fields: [
        {
          name: 'placement',
          label: sample.placement,
          type: 'select',
          required: true,
          options: [
            { value: 'top', label: sample.top },
            { value: 'list', label: sample.inList },
          ],
        },
        { name: 'listText', label: f.listText, type: 'string', hint: f.listTextHint, only: { field: 'placement', is: ['list'] } },
        {
          name: 'status',
          label: sample.status,
          type: 'select',
          required: true,
          narrow: true,
          options: [
            { value: 'published', label: t.library.statusShown.published, hint: f.publishedHint },
            { value: 'draft', label: t.library.statusShown.draft, hint: f.draftHint },
          ],
        },
        {
          name: 'look',
          label: f.look,
          type: 'select',
          segments: true,
          options: [
            { value: 'light', label: t.library.themes.light, icon: materialIcon('light_mode') },
            { value: 'auto', label: t.library.themes.auto, icon: materialIcon('contrast') },
            { value: 'dark', label: t.library.themes.dark, icon: materialIcon('dark_mode') },
          ],
        },
        {
          name: 'layout',
          label: f.layout,
          type: 'select',
          cards: true,
          default: 'single',
          options: [
            { value: 'single', label: f.layouts.single, icon: materialIcon('draft') },
            { value: 'full', label: f.layouts.wide, icon: materialIcon('swap_horiz') },
            { value: 'sidebar-left', label: f.layouts.left, icon: materialIcon('add_column_left') },
            { value: 'sidebar-right', label: f.layouts.right, icon: materialIcon('add_column_right') },
          ],
        },
        { name: 'icon', label: sample.icon, type: 'select', icons: true, options: iconOptions(t.blocks.icons) },
        {
          name: 'kind',
          label: f.kind,
          type: 'select',
          locked: true,
          options: [
            { value: 'standard', label: sample.standardKind, hint: sample.standardKindHint, icon: materialIcon('web_asset') },
            { value: 'app', label: sample.appKind, hint: sample.appKindHint, icon: materialIcon('mail') },
          ],
        },
      ],
    },
    {
      name: 'relation · to, fixed, multiple, add, maxItems',
      use: f.use.relation,
      fields: [
        { name: 'page', label: f.page, type: 'relation', to: 'pages', fixed: true, required: true },
        { name: 'post', label: f.post, type: 'relation', to: 'blog' },
        {
          name: 'tags',
          label: f.tags,
          type: 'relation',
          to: 'categories',
          multiple: true,
          add: sample.addTag,
          maxItems: 3,
          hint: f.tagsHint,
        },
      ],
    },
    { name: 'image', use: f.use.image, fields: [{ name: 'image', label: f.image, type: 'image' }] },
    { name: 'readonly', use: f.use.readonly, fields: [{ name: 'address', label: sample.address, type: 'readonly' }] },
    {
      name: 'object · fields',
      use: f.use.object,
      fields: [
        {
          name: 'contact',
          label: f.contact,
          type: 'object',
          fields: [
            { name: 'name', label: f.name, type: 'string', required: true },
            { name: 'phone', label: sample.phone, type: 'string', phone: '+45', digitsInPairs: 8 },
          ],
        },
      ],
    },
    {
      name: 'list · fields, summary, singular, field, maxItems',
      use: f.use.list,
      fields: [
        {
          name: 'questions',
          label: f.questions,
          type: 'list',
          singular: f.aQuestion,
          summary: 'question',
          fields: [
            { name: 'question', label: f.question, type: 'string', required: true },
            { name: 'answer', label: f.answer, type: 'text', required: true },
          ],
        },
        {
          name: 'pages',
          label: f.pages,
          type: 'list',
          singular: f.aPage,
          maxItems: 3,
          field: { name: 'page', label: f.page, type: 'relation', to: 'pages', required: true },
        },
      ],
    },
  ];
  types.push({
    name: 'blocks · blocks',
    use: f.use.blocks,
    fields: [{ name: 'sections', label: f.text, singular: f.aSection, type: 'blocks', blocks: siteBlocks.filter((b) => b.standard) }],
  });
  return types;
}

export function FieldTypes({ env }: { env: Env }) {
  const f = t.parts.fields;
  const types = useMemo(fieldTypes, []);
  const data = useMemo(exampleData, []);
  const grouped = useGrouped();
  const intro = !useSearched() && grouped;
  const all = types.flatMap((type) => type.fields);
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const page = data.relations.pages[0].value;
    const sections = siteBlocks
      .filter((b) => b.standard)
      .slice(0, 2)
      .map((b) => ({ type: b.type, ...exampleOf(b, data) }));
    return {
      ...newValue(all),
      heading: f.values.heading,
      email: f.values.email,
      path: page,
      cvr: '12 34 56 78',
      phone: examples.contact.phone,
      description: sample.descriptionText,
      body: f.values.text,
      price: 950,
      date: '2026-11-02',
      publish: '2026-11-02T09:00',
      frontPage: true,
      popup: true,
      placement: 'top',
      status: 'published',
      look: 'auto',
      icon: 'favorite',
      kind: 'standard',
      page,
      tags: data.relations.categories.slice(0, 2).map((o) => o.value),
      address: page,
      contact: { name: examples.contact.name, phone: examples.contact.phone },
      questions: [{ question: f.values.question, answer: f.values.answer }],
      pages: [page],
      sections,
    };
  });
  const wrongField = useWrongField((text) => env.notify({ text, error: true }));
  const context: FieldContext = {
    relations: data.relations,
    lists: data.lists,
    testimonials: data.testimonials,
    site: data.site,
    pickImage: async () => exampleImage,
  };
  return (
    <Fields.Provider value={context}>
      <WrongField.Provider value={wrongField.field}>
        <PartGroup group="fieldTypes">
          {intro && <SupportingText medium>{f.intro('packages/editor/src/fields.tsx')}</SupportingText>}
          {types.map((type) => (
            <Part key={type.name} name={type.name} use={type.use}>
              <SheetBody inPane>
                <FieldList fields={type.fields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
              </SheetBody>
            </Part>
          ))}
          <Part name="useWrongField, WrongField, problemAt" use={f.use.check}>
            <div>
              <Button
                onClick={() => {
                  if (!wrongField.stop(problemAt(all, values))) env.notify({ text: f.allRight });
                }}
              >
                {f.tryToSave}
              </Button>
            </div>
          </Part>
        </PartGroup>
      </WrongField.Provider>
    </Fields.Provider>
  );
}
