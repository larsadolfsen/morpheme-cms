import { t } from './i18n';
import type { Field } from './schema';
import { CONTAINER_COLORS } from '../lib/color-pairs.mjs';

export const containerColorOf = (value: unknown): string | undefined => CONTAINER_COLORS.find((c: string) => c === value);

export const containerColorField: Field = {
  name: 'containerColor',
  label: t.blocks.cards.color,
  type: 'select',
  options: [
    { label: t.blocks.cards.colorDefault, value: '' },
    ...CONTAINER_COLORS.map((c: string) => ({ label: t.text.sectionColors[c as keyof typeof t.text.sectionColors], value: c })),
  ],
};

export const cardColorField: Field = { ...containerColorField, name: 'color', only: { field: 'design', is: ['filled'] } };
