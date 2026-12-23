import { vagueLinks } from '../../../i18n/en-US/vagueLinks.ts';

export const isVague = (text: string, list: readonly string[]): boolean =>
  list.includes(
    text
      .replace(/^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, '')
      .replace(/\s+/g, ' ')
      .toLocaleLowerCase(),
  );

export { vagueLinks };
