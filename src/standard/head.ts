import { t } from '../i18n';
import type { Field } from '../schema';

export const headFields: Field[] = [
  { name: 'heading', label: t.blocks.heading, type: 'string', hint: t.blocks.headingHint },
  { name: 'intro', label: t.blocks.subheading, type: 'text', hint: t.blocks.subheadingHint },
];

export type HeadView = { heading?: string; subheading?: string };

export const headOf = (props: Record<string, any>): HeadView => ({
  heading: props.heading || undefined,
  subheading: props.intro?.trim() || undefined,
});
