import type { BlockData } from '../../blocks';
import { rowLists } from './lists';
import { PARTS, fieldOfPart, fieldsForPart, inlineRowsOf, itemOfEntry } from './rows.mjs';
import type { SourceItem } from '../site';

export type RowsFrom = { source: string; rows: { icon?: string; title: string; text?: string; href?: string }[]; page?: string };

export type RowSource = { value: string; label: string; tags: boolean };

const asRowsLists = rowLists;

export const rowSources = (labels: { posts: string; testimonials: string }): RowSource[] => [
  { value: 'posts', label: labels.posts, tags: true },
  { value: 'testimonials', label: labels.testimonials, tags: true },
  ...asRowsLists().map((l) => ({ value: l.id, label: l.label, tags: !!l.asRows?.tags })),
];

export const sourceItems = (id: string, data: BlockData): SourceItem[] => {
  if (id === 'posts')
    return data.site.posts.map((p) => ({ title: p.title, text: p.description, href: `/${p.slug}/`, tags: p.categories }) as SourceItem);
  if (id === 'testimonials')
    return data.testimonials.map((t) => ({
      title: t.name,
      text: t.quote.split(/\n\s*\n/)[0]?.trim(),
      tags: t.categories ?? [],
    })) as SourceItem[];
  const list = asRowsLists().find((l) => l.id === id);
  return list?.asRows ? (data.lists[id] ?? []).map((e) => itemOfEntry(e, list.asRows!) as SourceItem) : [];
};

export const editorRows = (props: Record<string, any>, data: BlockData): RowsFrom | undefined => {
  const source = typeof props.from === 'string' ? props.from.trim() : '';
  const found = source ? inlineRowsOf(props, sourceItems(source, data)) : undefined;
  return found ? { source: found.source, rows: found.rows } : undefined;
};

export const rowParts = (props: Record<string, any>) => {
  const list = asRowsLists().find((l) => l.id === (typeof props.from === 'string' ? props.from.trim() : ''));
  if (!list?.asRows) return undefined;
  const asRows = list.asRows;
  return PARTS.map((part) => {
    const choices = fieldsForPart(list.fields ?? [], part, list.fieldKinds);
    const now = fieldOfPart(asRows, props.map, part);
    const removed = !!now && !(list.fields ?? []).some((f) => f.name === now);
    return { part, now, removed, nowLabel: choices.find((c) => c.name === now)?.label ?? now ?? '', choices, asRows };
  }).filter((p) => p.choices.length > 0 || p.now);
};
