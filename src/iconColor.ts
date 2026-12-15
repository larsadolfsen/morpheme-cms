import { t } from './i18n';
import type { Field } from './schema';
import { lowOnPage, type Dynamic } from '../lib/dynamic-colors';

export const iconColors = ['primary', 'secondary', 'tertiary'] as const;

export const iconColorOf = (value: unknown): string | undefined => iconColors.find((c) => c === value);

export const iconColorChoices = [
  { label: t.blocks.iconColor.text, value: '', swatch: 'var(--mo-sys-color-on-surface)' },
  { label: t.blocks.iconColor.primary, value: 'primary', swatch: 'var(--mo-sys-color-primary)' },
  { label: t.blocks.iconColor.secondary, value: 'secondary', swatch: 'var(--mo-sys-color-secondary)' },
  { label: t.blocks.iconColor.tertiary, value: 'tertiary', swatch: 'var(--mo-sys-color-tertiary)' },
];

export const iconColorField: Field = {
  name: 'iconColor',
  label: t.blocks.iconColor.label,
  type: 'select',
  segments: true,
  dots: true,
  options: iconColorChoices,
  iconColor: true,
};

const iconColorsOnPage = ['secondary', 'tertiary'] as const;

export const lowIconColors = (dynamic: Dynamic | undefined): (typeof iconColorsOnPage)[number][] =>
  dynamic?.harmony === 'custom' ? iconColorsOnPage.filter((c) => lowOnPage(dynamic, c)) : [];

export function iconColorOptions(field: Field, low: readonly string[] | undefined, saved: string) {
  const options = (field.options ?? []).map((o) => (low?.includes(o.value) ? { ...o, stored: true } : o));
  const flagged = options.find((o) => o.value === saved && o.stored && low?.includes(saved));
  return { options, low: flagged?.label };
}
