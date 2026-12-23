import { type ReactNode, useState, type MouseEvent, type KeyboardEvent } from 'react';
import { SiteSettingRow, SiteTextFieldButton } from '../../themeUi';
import { Menu, MenuItem } from '@theme/ui/Menu';

export function MenuRow<T extends string>({
  label,
  hint,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  disabled?: boolean;
  onChange: (value: T) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const toggle = (button: HTMLElement) => setAnchor(anchor ? null : button.parentElement);
  return (
    <SiteSettingRow label={label} supporting={hint}>
      <SiteTextFieldButton
        size="small"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        disabled={disabled}
        onClick={(e: MouseEvent<HTMLElement>) => toggle(e.currentTarget)}
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          if (e.key !== 'ArrowDown' || anchor) return;
          e.preventDefault();
          toggle(e.currentTarget);
        }}
      >
        <span className="mo-fill mo-truncate">{options.find((o) => o.value === value)?.label}</span>
      </SiteTextFieldButton>
      <Menu anchor={anchor} label={label} onClose={() => setAnchor(null)}>
        {options.map((o) => (
          <MenuItem key={o.value} selected={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </MenuItem>
        ))}
      </Menu>
    </SiteSettingRow>
  );
}
