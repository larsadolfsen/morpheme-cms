import type { BlockDefinition } from './blocks';
import type { BarAction } from './contextualMenu';

export type SubRow = { icon: BlockDefinition['icon']; label: string; action: () => void };

export type CardRow = {
  icon: string;
  label: string;
  action: (keyboard: boolean) => void;
  danger?: boolean;
  disabled?: { reason: string };
  submenu?: SubRow[];
};

export type RowItem = CardRow & { kind: 'up' | 'down' | 'visibility' | 'settings' };

export type BlockRow = { host: HTMLElement; items: RowItem[] };

export type BlockBarState = {
  name: string;
  actions: BarAction[];
  edit?: { label: string; action: () => void };
  dynamic?: { label: string; on: boolean; action: () => void };
  count?: { n: number; label: string; action: () => void };
  row?: BlockRow;
  menu: CardRow[];
  level?: 'item' | 'block';
  item?: () => HTMLElement | null;
  selectBlock?: { label: string; action: () => void };
};

let current: { owner: object; state: BlockBarState } | null = null;
let pointed: { owner: object; row: BlockRow } | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export const blockBar = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: (): BlockBarState | null => current?.state ?? null,
  show(owner: object, state: BlockBarState) {
    current = { owner, state };
    emit();
  },
  pointed: (): BlockRow | null => pointed?.row ?? null,
  point(owner: object, row: BlockRow) {
    pointed = { owner, row };
    emit();
  },
  unpoint(owner: object) {
    if (pointed?.owner !== owner) return;
    pointed = null;
    emit();
  },
  hide(owner: object) {
    if (current?.owner !== owner) return;
    current = null;
    emit();
  },
};

export const BLOCK_TOOL_ORDER = [
  'change-link',
  'change-image',
  'crop',
  'alt-text',
  'remove',
  'below',
  'above',
  'column-after',
  'column-before',
  'gear',
  'link',
  'type',
  'dynamic',
  'up',
  'down',
  'delete-row',
  'delete-column',
  'align-left',
  'align-center',
  'align-right',
  'align-auto',
];

export function blockToolIds(state: BlockBarState): string[] {
  const have = new Set<string>([
    ...state.actions.map((a) => a.kind),
    ...(state.edit ? ['gear'] : []),
    ...(state.dynamic ? ['dynamic'] : []),
  ]);
  return BLOCK_TOOL_ORDER.filter((id) => have.has(id));
}

export function splitRow<T extends CardRow & { row?: RowItem['kind'] }>(items: T[]) {
  const order: RowItem['kind'][] = ['up', 'down', 'visibility', 'settings'];
  const inRow = (it: T) => !!it.row && order.includes(it.row);
  const row = items
    .filter(inRow)
    .sort((a, b) => order.indexOf(a.row!) - order.indexOf(b.row!))
    .map((it) => ({ ...it, kind: it.row! }) as RowItem);
  return { row, menu: items.filter((it) => !inRow(it)) };
}
