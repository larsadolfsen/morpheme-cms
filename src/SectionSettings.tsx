import { FieldList } from './editor/blocks/fields/FieldList';
import type { Field } from './schema';
import { ThemeColors } from './editor/components/color-picker/ThemeColors';
import { SECTION_COLORS } from '../lib/section-marker.mjs';
import { t } from './i18n';
import { materialIcon } from './icon';

export type SectionValues = { color: string; image: string; alt: string; width: string };

const IMAGE: Field = { name: 'image', label: t.text.sectionImage, type: 'image' };
const ALT: Field = { name: 'alt', label: t.text.sectionImageAlt, type: 'string', hint: t.text.sectionImageAltHint, libraryText: 'image' };
const COLORS = [
  { value: '', label: t.text.sectionColors.none },
  ...SECTION_COLORS.map((value: string) => ({ value, label: t.text.sectionColors[value as keyof typeof t.text.sectionColors] })),
];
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
  return (
    <>
      <ThemeColors
        label={t.text.sectionColor}
        value={values.color}
        options={COLORS}
        defaultColor="surface"
        onChange={(color) => onChange({ ...values, color })}
      />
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
    </>
  );
}
