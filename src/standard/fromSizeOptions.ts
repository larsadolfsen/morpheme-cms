import { SIZES } from '../../lib/breakpoints.mjs';
import { t } from '../i18n';

const text = t.blocks.fromSize;

export const fromSizeOptions = [{ label: text.off, value: '' }, ...SIZES.map((size) => ({ label: text[size], value: size }))];
