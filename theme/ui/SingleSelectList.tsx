import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import List, { ListItem, type ListItemLines } from '@theme/ui/List';

export type SingleSelectItem = {
  value: string;
  headline: ReactNode;
  supporting?: ReactNode;
  trailing?: ReactNode;
  lines?: ListItemLines;
  disabled?: boolean;
};

export default function SingleSelectList({
  label,
  items,
  value,
  onChange,
  className,
}: {
  label: string;
  items: SingleSelectItem[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}) {
  const group = useId();
  const root = useRef<HTMLUListElement>(null);

  const sync = () => {
    for (const input of root.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])
      input.checked = input.value === value;
  };
  useLayoutEffect(sync);

  return (
    <List
      ref={root}
      kind="segmented"
      role="radiogroup"
      aria-label={label}
      className={className}
      onChange={(e) => {
        const input = e.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'radio' || !input.checked) return;
        if (input.value !== value) onChange?.(input.value);
        sync();
      }}
    >
      {items.map((row) => (
        <ListItem
          key={row.value}
          headline={row.headline}
          supporting={row.supporting}
          trailing={row.trailing}
          lines={row.lines}
          disabled={row.disabled}
          presentation
          selected={row.value === value}
          control={{ type: 'radio-button', at: 'leading', name: group, value: row.value, checked: row.value === value }}
        />
      ))}
    </List>
  );
}
