import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import List, { ListItem, type ListItemLines, type ListKind } from '@theme/ui/List';

export type ChoiceRow = {
  value: string;
  headline: ReactNode;
  supporting?: ReactNode;
  trailing?: ReactNode;
  lines?: ListItemLines;
  disabled?: boolean;
};

export default function ChoiceRows({
  label,
  rows,
  value,
  onChange,
  kind = 'segmented',
  name,
  className,
  ...rest
}: {
  label: string;
  rows: ChoiceRow[];
  value?: string;
  onChange?: (value: string) => void;
  kind?: ListKind;
  name?: string;
  className?: string;
} & Record<string, unknown>) {
  const own = useId();
  const group = name ?? own;
  const root = useRef<HTMLUListElement>(null);

  const sync = () => {
    for (const input of root.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])
      input.checked = input.value === value;
  };
  useLayoutEffect(sync);

  return (
    <List
      ref={root}
      kind={kind}
      role="radiogroup"
      aria-label={label}
      className={className}
      onChange={(e) => {
        const input = e.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'radio' || !input.checked) return;
        if (input.value !== value) onChange?.(input.value);
        sync();
      }}
      {...rest}
    >
      {rows.map((row) => (
        <ListItem
          key={row.value}
          headline={row.headline}
          supporting={row.supporting}
          trailing={row.trailing}
          lines={row.lines}
          disabled={row.disabled}
          selected={row.value === value}
          control={{ type: 'radio-button', at: 'leading', name: group, value: row.value, checked: row.value === value }}
        />
      ))}
    </List>
  );
}
