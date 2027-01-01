import { FieldList } from './editor/blocks/fields/FieldList';
import type { Field } from './schema';
import { SECTION_COLORS } from '../lib/section-marker.mjs';
import { t } from './i18n';
import { materialIcon } from './icon';

export type SectionValues = { color: string; image: string; alt: string; width: string };

const IMAGE: Field = { name: 'image', label: t.text.sectionImage, type: 'image' };
const ALT: Field = {
  name: 'alt',
  label: t.text.sectionImageAlt,
  type: 'string',
  hint: t.text.sectionImageAltHint,
  libraryText: 'image',
  only: { field: 'image', is: [''], not: true },
};
const COLOR: Field = {
  name: 'color',
  label: t.text.sectionColor,
  type: 'select',
  defaultColor: { container: '--mo-sys-color-surface', content: '--mo-sys-color-on-surface' },
  options: [
    { label: t.text.sectionColors.none, value: '' },
    ...SECTION_COLORS.map((value: string) => ({ value, label: t.text.sectionColors[value as keyof typeof t.text.sectionColors] })),
  ],
};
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
  return (
    <FieldList
      fields={[COLOR, ...(image ? [IMAGE, ALT] : []), ...(width ? [WIDTH] : [])]}
      value={values}
      onChange={(next) => {
        const v = next as SectionValues;
        onChange(v.image ? v : { ...v, alt: '' });
      }}
    />
  );
}
