import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Glyph, Icon } from './icon';
import { t } from './i18n';
import { SlotButton } from './editor/components/SlotButton';
import { SiteButton } from './themeUi';
import { addAt, getField, isEmptyRow, itemsFromPaste, removeAt, setField } from './inlineRows.mjs';

export type Item = Record<string, any>;
export type Focus = { row: number; field: string };
export type Change = {
  items?: Item[];
  active?: number | null;
  focus?: Focus | null;
  col?: number | null;
  props?: Record<string, unknown>;
  step?: boolean;
};

export const editButton = (row: number, onChange: (change: Change) => void) => (e: MouseEvent) => {
  const button = (e.target as Element).closest('button.mo-button, a.mo-button');
  if (!button) return;
  e.preventDefault();
  onChange({ active: row, focus: { row, field: `button-${[...button.parentElement!.children].indexOf(button)}` } });
};

const fits = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content');

export function InlineField({
  name,
  value,
  label,
  placeholder,
  onType,
  onFocus,
  onKeys,
  onPaste,
}: {
  name: string;
  value: string;
  label: string;
  placeholder: string;
  onType: (value: string) => void;
  onFocus: () => void;
  onKeys: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste?: (e: ClipboardEvent<HTMLTextAreaElement>) => void;
}) {
  return (
    <textarea
      rows={1}
      data-field={name}
      className="mo-editor-inline-list-field"
      value={value}
      aria-label={label}
      placeholder={placeholder}
      onChange={(e) => onType(e.target.value)}
      onFocus={onFocus}
      onKeyDown={onKeys}
      onPaste={onPaste}
    />
  );
}

export function InlineSlot({
  label,
  onClick,
  pressed,
  iconColor,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  iconColor?: string;
  children: ReactNode;
}) {
  return (
    <SlotButton
      label={label}
      pressed={pressed}
      iconColor={iconColor}
      onClick={(e) => {
        e.currentTarget.focus();
        onClick();
      }}
    >
      {children}
    </SlotButton>
  );
}

export function InlineIcon({
  label,
  icon,
  here,
  iconColor,
  size = 24,
  onClick,
}: {
  label: string;
  icon?: string;
  here: boolean;
  iconColor?: string;
  size?: number;
  onClick: () => void;
}) {
  if (!here && !icon) return null;
  return (
    <InlineSlot label={label} iconColor={here ? undefined : iconColor} onClick={onClick}>
      {icon ? <Glyph icon={icon} size={size} /> : <Icon name="add" size={size} />}
    </InlineSlot>
  );
}

export function foldOf(i: number, here: boolean, folds?: Record<number, boolean>, onFold?: (row: number, open: boolean | null) => void) {
  const open = folds?.[i] ?? here;
  return {
    open,
    toggle: { label: t.blocks.list.foldRow, onToggle: () => onFold?.(i, !open) },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if ((e.target as HTMLElement).tagName === 'TEXTAREA' && folds?.[i] === false) onFold?.(i, null);
    },
  };
}

export function InlineAdd({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <SiteButton kind="text" data-add-row="" className="mo-editor-inline-list-add" onClick={onClick}>
      {label}
    </SiteButton>
  );
}

export type ItemContext = {
  item: Item;
  index: number;
  here: boolean;
  next: boolean;
  editing: boolean;
  field: (name: string, label: string, placeholder: string) => ReactNode;
};

export default function InlineItems({
  items,
  active,
  focus,
  fields,
  add,
  onChange,
  renderItem,
  wrap,
  max,
  start = 1,
  paste,
}: {
  items: Item[];
  active: number | null;
  focus: Focus | null;
  fields: string[];
  add: string;
  onChange: (change: Change) => void;
  renderItem: (c: ItemContext) => ReactNode;
  wrap?: (items: ReactNode) => ReactNode;
  max?: number;
  start?: number;
  paste?: boolean | string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [first, last] = [fields[0], fields[fields.length - 1]];
  useEffect(() => {
    if (!focus) return;
    const field = root.current?.querySelector<HTMLTextAreaElement>(`[data-row="${focus.row}"] [data-field="${focus.field}"]`);
    field?.focus({ preventScroll: false });
    field?.setSelectionRange(field.value.length, field.value.length);
  }, [focus]);
  useLayoutEffect(() => {
    if (fits) return;
    for (const f of root.current?.querySelectorAll<HTMLTextAreaElement>('textarea') ?? []) {
      f.style.height = '0';
      f.style.height = `${f.scrollHeight}px`;
    }
  });

  const editing = active !== null;
  const shown: Item[] = items.length ? items : Array.from({ length: start }, () => ({}));
  const room = max === undefined || items.length < max;
  const slot = (i: number) => Math.min(i, items.length);
  const addAfter = (i: number) =>
    room && onChange({ items: addAt(items, i + 1, first), active: i + 1, focus: { row: i + 1, field: first } });

  const keys = (i: number, name: string, e: KeyboardEvent<HTMLTextAreaElement>) => {
    const item = items[i];
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (name !== last) return onChange({ active: slot(i), focus: { row: i, field: fields[fields.indexOf(name) + 1] } });
      if (item && !isEmptyRow(item)) addAfter(i);
    }
    if (e.key === 'Backspace' && name === first && item && isEmptyRow(item)) {
      e.preventDefault();
      const before = items.length > 1 ? Math.max(0, i - 1) : 0;
      onChange({ items: removeAt(items, i), active: before, focus: { row: before, field: i > 0 ? last : first } });
    }
  };

  const pasted = (i: number, name: string, e: ClipboardEvent<HTMLTextAreaElement>) => {
    const at = slot(i);
    if (!paste || name !== first || !isEmptyRow(items[at])) return;
    const second = typeof paste === 'string' ? paste : fields[1];
    const made = itemsFromPaste(e.clipboardData.getData('text/plain'), e.clipboardData.getData('text/html'), [first, second]);
    if (!made) return;
    e.preventDefault();
    const rest = at < items.length ? at + 1 : at;
    const room = max === undefined ? made.length : Math.max(1, max - at - (items.length - rest));
    const kept = made.slice(0, room);
    const end = at + kept.length - 1;
    onChange({ items: [...items.slice(0, at), ...kept, ...items.slice(rest)], active: end, focus: { row: end, field: last }, step: true });
  };

  const body = shown.map((item, i) => {
    const next = i >= items.length;
    return renderItem({
      item,
      index: i,
      here: next ? i === 0 && active === 0 : i === active,
      next,
      editing,
      field: (name, label, placeholder) => (
        <InlineField
          name={name}
          value={String(getField(item, name) ?? '')}
          label={label}
          placeholder={placeholder}
          onType={(v) =>
            onChange({
              items: setField(items, i, name, v, first),
              active: slot(i),
              ...(slot(i) !== i ? { focus: { row: slot(i), field: name } } : {}),
            })
          }
          onFocus={() => active !== slot(i) && onChange({ active: slot(i) })}
          onKeys={(e) => keys(i, name, e)}
          onPaste={paste ? (e) => pasted(i, name, e) : undefined}
        />
      ),
    });
  });

  return (
    <div ref={root} className="mo-editor-inline-list-host">
      {wrap ? wrap(body) : body}
      {editing && items.length > 0 && room && <InlineAdd label={add} onClick={() => addAfter(items.length - 1)} />}
    </div>
  );
}
