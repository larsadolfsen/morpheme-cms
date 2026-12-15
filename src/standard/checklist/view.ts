import type { ViewOf } from '../view';

export type ChecklistView = { items: string[] };

export const checklistOf = (props: Record<string, any>): ChecklistView => ({
  items: ((props.items ?? []) as string[]).filter(Boolean),
});

export const viewOf: ViewOf<ChecklistView> = checklistOf;
