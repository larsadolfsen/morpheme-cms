import type { apps } from '../../../i18n/en-US/apps';

const FIELDS = ['contract', 'type', 'operations', 'events'];
const READS = ['get', 'list', 'history'];
const ICONS: Record<string, string> = { media: 'upload', email: 'mail', rules: 'block' };

export function permissionRow(entry: object, say: typeof apps.permissions, locale: string): { icon: string; text: string; more: string } {
  const { contract, type, ...lists } = entry as { contract: string; type?: string; operations?: string[]; events?: string[] };
  const operations = [lists.operations ?? []].flat();
  const events = [lists.events ?? []].flat();
  const known = Object.keys(entry).every((field) => FIELDS.includes(field));
  const every = (names: string[], words: Record<string, string>) => names.every((name) => Object.hasOwn(words, name));
  const list = (names: string[], words: Record<string, string>, kind: 'conjunction' | 'disjunction') =>
    new Intl.ListFormat(locale, { type: kind }).format(new Set(names.map((name) => words[name])));

  if (known && contract === 'storage' && type && operations.length && every(operations, say.does) && every(events, say.told)) {
    const drafts = operations.includes('save') && !operations.includes('publish');
    return {
      icon: operations.every((operation) => READS.includes(operation)) ? 'visibility' : 'edit',
      text: say.storage(list(operations, say.does, 'conjunction'), Object.hasOwn(say.types, type) ? say.types[type] : say.other(type)),
      more: [drafts && say.drafts, events.length && say.toldWhen(list(events, say.told, 'disjunction'))].filter(Boolean).join(' '),
    };
  }
  const whole = [contract, ...operations].join(' ');
  if (known && !type && !events.length && Object.hasOwn(say.whole, whole))
    return { icon: ICONS[contract], text: say.whole[whole], more: '' };
  return {
    icon: 'help',
    text: say.unknown,
    more: Object.values(entry)
      .map((value) => [value].flat().join(', '))
      .join(' · '),
  };
}
