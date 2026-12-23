import { FieldList } from './editor/blocks/fields/FieldList';
import type { Field } from './schema';
import { Option } from './editor/components/Option';
import { SiteList } from './themeUi';
import { SECTION_COLORS } from '../lib/section-marker.mjs';
import { t } from './i18n';
import { materialIcon } from './icon';

export type SectionValues = { color: string; image: string; alt: string; width: string };

const IMAGE: Field = { name: 'image', label: t.text.sectionImage, type: 'image' };
const ALT: Field = { name: 'alt', label: t.text.sectionImageAlt, type: 'string', hint: t.text.sectionImageAltHint, libraryText: 'image' };
const WIDTH: Field = {
  name: 'width',
  label: t.text.sectionWidth,
  type: 'select',
  segments: true,
  options: [
    { label: t.text.sectionWidthText, value: '', icon: materialIcon('compress') },
    { label: t.text.sectionWidthFull, value: 'full', icon: materialIcon('expand') },
  ],
};

export default function SectionSettings({
  values,
  image,
  width,
  onChange,
}: {
  values: SectionValues;
  image: boolean;
  width: boolean;
  onChange: (values: SectionValues) => void;
}) {
  const fields = [...(image ? (values.image ? [IMAGE, ALT] : [IMAGE]) : []), ...(width ? [WIDTH] : [])];
  const { color } = values;
  return (
    <div className="mo-editor-stack-250">
      <SiteList kind="standard" role="group" aria-label={t.text.sectionColor}>
        <Option selected={!color} onClick={() => onChange({ ...values, color: '' })}>
          {t.text.sectionColors.none}
        </Option>
        {SECTION_COLORS.map((name) => (
          <Option key={name} selected={color === name} onClick={() => onChange({ ...values, color: name })}>
            {t.text.sectionColors[name as keyof typeof t.text.sectionColors]}
          </Option>
        ))}
      </SiteList>
      {fields.length > 0 && (
        <FieldList
          fields={fields}
          value={values}
          onChange={(next) => {
            const v = next as SectionValues;
            onChange(v.image ? v : { ...v, alt: '' });
          }}
        />
      )}
    </div>
  );
}
