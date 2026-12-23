import type { ReactNode } from 'react';
import { ListItem } from '@theme/ui/List';
import { Icon as MaterialIcon } from '../../icon';

export function Option({
  selected = false,
  disabled,
  onClick,
  children,
  role,
  supporting,
  lang,
}: {
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: string;
  supporting?: ReactNode;
  lang?: string;
}) {
  return (
    <ListItem
      role={role}
      lang={lang}
      aria-pressed={role ? undefined : selected}
      aria-selected={role === 'option' ? selected : undefined}
      headline={children}
      supporting={supporting}
      selected={selected}
      disabled={disabled}
      trailing={selected ? <MaterialIcon name="check" size={20} aria-hidden /> : undefined}
      onClick={onClick}
    />
  );
}
