import { translate } from '../lib/translate.mjs';

/**
 * The text in the locale: the English text. Then fills each {name} from `values`.
 * @param {string | undefined} locale The site's locale (`config.locale`).
 * @param {string} text The English text.
 * @param {Record<string, string | number>} [values]
 * @returns {string}
 */
export function say(locale, text, values) {
  return translate(undefined, text, values);
}

/** The language of a locale for a `lang` attribute: 'da' for 'da-DK'. @param {string | undefined} locale */
export const langOf = (locale) => String(locale ?? 'en-US').split('-')[0];
