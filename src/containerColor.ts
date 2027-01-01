import { t } from './i18n';
import type { Field } from './schema';
import { CONTAINER_COLORS } from '../lib/color-pairs.mjs';

export const containerColorOf = (value: unknown): string | undefined => CONTAINER_COLORS.find((c: string) => c === value);

export const containerColorField: Field = {
  name: 'containerColor',
  label: t.blocks.cards.color,
  type: 'select',
  defaultColor: { container: '--mo-sys-color-secondary-container', content: '--mo-sys-color-on-secondary-container' },
  options: [
    { label: t.blocks.cards.colorDefault, value: '' },
    ...CONTAINER_COLORS.map((c: string) => ({ label: t.text.sectionColors[c as keyof typeof t.text.sectionColors], value: c })),
  ],
};

export const cardColorField: Field = {
  ...containerColorField,
  name: 'color',
  defaultColor: { container: '--mo-comp-filled-card-container-color', content: '--mo-sys-color-on-surface' },
  only: { field: 'design', is: ['filled'] },
};
