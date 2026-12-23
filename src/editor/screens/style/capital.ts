import { locale } from '../../../i18n';

export const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
