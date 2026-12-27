import type { apps } from '../../../i18n/en-US/apps';

type Words = typeof apps.permissions;
type Entry = { contract: string; type: string; operations: string[]; events: string[] };

const FIELDS = ['contract', 'type', 'operations', 'events'];
const READS = ['get', 'list', 'history'];
const ICONS: Record<string, string> = { media: 'upload', email: 'mail', rules: 'block' };

const isWords = (value: unknown, words: Record<string, string>) =>
  Array.isArray(value) && value.every((name) => typeof name === 'string' && Object.hasOwn(words, name));
const valuesOf = (value: unknown): string[] =>
  value && typeof value === 'object' ? Object.values(value).flatMap(valuesOf) : [String(value)];

function knownEntry(value: unknown, say: Words): Entry | null {
  if (!value || typeof value !== 'object' || !Object.keys(value).every((field) => FIELDS.includes(field))) return null;
  const { contract, type = '', operations = [], events = [] } = value as Partial<Record<keyof Entry, unknown>>;
  if (contract === 'storage')
    return type && typeof type === 'string' && isWords(operations, say.does) && isWords(events, say.told) && (operations as []).length
      ? ({ contract, type, operations, events } as Entry)
      : null;
  const whole =
    typeof contract === 'string' &&
    Object.hasOwn(ICONS, contract) &&
    Array.isArray(operations) &&
    Object.hasOwn(say.whole, [contract, ...operations].join(' '));
  return whole && !('type' in value) && !('events' in value) ? ({ contract, type, operations, events } as Entry) : null;
}

export function permissionRows(
  permissions: unknown,
  say: Words,
  locale: string,
  all = permissions,
): { icon: string; text: string; more: string }[] {
  const list = (names: string[], words: Record<string, string>, type: 'conjunction' | 'disjunction') =>
    new Intl.ListFormat(locale, { type }).format(new Set(names.map((name) => words[name])));
  const values = [permissions].flat();
  const entries = values.map((value) => knownEntry(value, say));
  const every = [all].flat().map((value) => knownEntry(value, say));

  return values.flatMap((value, i) => {
    const entry = entries[i];
    if (!entry) return { icon: 'help', text: say.unknown, more: valuesOf(value).join(' · ') };
    const { contract, type } = entry;
    const group = entries.filter((other) => other?.contract === contract && other.type === type);
    if (group[0] !== entry) return [];
    if (contract !== 'storage') return { icon: ICONS[contract], text: say.whole[[contract, ...entry.operations].join(' ')], more: '' };
    const operations = group.flatMap((one) => one?.operations ?? []);
    const events = group.flatMap((one) => one?.events ?? []);
    const publishes = every.some((one) => !one || (one.type === type && one.operations.includes('publish')));
    const drafts = operations.includes('save') && !publishes ? say.drafts : '';
    const told = events.length ? say.toldWhen(list(events, say.told, 'disjunction')) : '';
    return {
      icon: operations.every((operation) => READS.includes(operation)) ? 'visibility' : 'edit',
      text: say.storage(list(operations, say.does, 'conjunction'), Object.hasOwn(say.types, type) ? say.types[type] : say.other(type)),
      more: drafts && told ? `${drafts} ${told}.` : drafts || told,
    };
  });
}
