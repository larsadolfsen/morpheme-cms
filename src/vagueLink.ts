// Whether a link's text is only a vague phrase, and the list of vague phrases for a site's language.
// Exposes: isVague, vagueLinks. Depends on: the vagueLinks list in i18n/en-US (not on ./i18n, so node --test imports it; the .ts endings are what node needs).
import { vagueLinks } from './i18n/en-US/vagueLinks.ts';

/** Whether `text` is only a phrase in `list` ("click here", "Read more →"), whatever the case and punctuation. */
export const isVague = (text: string, list: readonly string[]): boolean =>
  list.includes(
    text
      .replace(/^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, '')
      .replace(/\s+/g, ' ')
      .toLocaleLowerCase(),
  );

export { vagueLinks };
