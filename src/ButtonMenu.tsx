import { useMemo } from 'react';
import { materialIcon } from './icon';
import { t } from './i18n';
import AnchoredMenu from '@theme/ui/AnchoredMenu';
import { MenuDivider, MenuItem } from './ui';
import { buttonList, type Button } from './standard/buttons/fields';
import type { Field } from './schema';

const field = (name: string) => buttonList.fields!.find((f) => f.name === name)!;

export type ButtonPatch = Partial<Pick<Button, 'to' | 'href' | 'open' | 'kind' | 'icon'>>;

export default function ButtonMenu({
  anchor,
  button,
  onChange,
  onRemove,
  onPick,
  onIcon,
  onClose,
}: {
  anchor: HTMLElement | null;
  button: Button;
  onChange: (patch: ButtonPatch) => void;
  onRemove: () => void;
  onPick: (field: Field, value: string, title: string) => Promise<string | null>;
  onIcon: () => void;
  onClose: () => void;
}) {
  const to = button.to ?? (field('to').default as string) ?? 'page';
  const targets = useMemo(() => (field('to').options ?? []).filter((o) => o.value !== 'page'), []);
  const kinds = field('kind').options ?? [];
  const kind = kinds.some((k) => k.value === button.kind) ? button.kind : button.kind ? 'tonal' : 'filled';
  const page = async () => {
    onClose();
    const picked = await onPick(field('href'), button.href ?? '', t.blocks.buttons.href);
    if (picked !== null) onChange({ to: 'page', href: picked });
  };
  const target = async (value: string) => {
    onClose();
    const pick = buttonList.fields!.find((f) => f.name === 'open' && f.only?.is?.includes(value));
    if (!pick) return onChange({ to: value });
    const picked = await onPick(pick, button.open ?? '', pick.label);
    if (picked !== null) onChange({ to: value, open: picked });
  };
  return (
    <AnchoredMenu keepFocus anchor={anchor} label={t.blocks.buttons.button} onClose={onClose}>
      <MenuItem icon={materialIcon('add_link')} selected={to === 'page'} onClick={() => void page()}>
        {t.blocks.buttons.menuPage}
      </MenuItem>
      {targets.map((o) => (
        <MenuItem key={o.value} icon={materialIcon('link')} selected={to === o.value} onClick={() => void target(o.value)}>
          {o.label}
        </MenuItem>
      ))}
      <MenuDivider />
      {kinds.map((k) => (
        <MenuItem
          key={k.value}
          icon={materialIcon('palette')}
          selected={kind === k.value}
          onClick={() => {
            onClose();
            onChange({ kind: k.value });
          }}
        >
          {`${t.blocks.buttons.menuStyle}: ${k.label}`}
        </MenuItem>
      ))}
      <MenuDivider />
      <MenuItem
        icon={materialIcon('shapes')}
        onClick={() => {
          onClose();
          onIcon();
        }}
      >
        {t.blocks.buttons.menuIcon}
      </MenuItem>
      <MenuItem
        icon={materialIcon('delete')}
        onClick={() => {
          onClose();
          onRemove();
        }}
      >
        {t.blocks.buttons.menuRemove}
      </MenuItem>
    </AnchoredMenu>
  );
}
