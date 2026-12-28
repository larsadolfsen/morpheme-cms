import { BREAKPOINTS, type Breakpoint } from '../../lib/breakpoints.mjs';
import { t } from '../i18n';

const text = t.blocks.fromSize;

export const fromSizeOptions = [
  { label: text.off, value: '' },
  ...(Object.keys(BREAKPOINTS) as Breakpoint[]).map((size) => ({ label: text[size], value: size })),
];
