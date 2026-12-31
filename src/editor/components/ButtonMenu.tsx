import { useMemo } from 'react';
import { t } from '../../i18n';
import { Menu, MenuDivider, MenuItem } from '@theme/ui/Menu';
import { buttonList, type Button } from '../../buttons';
import type { Field } from '../../schema';
import type { InlineViewProps } from '../../inlineViews';

const field = (name: string) => buttonList.fields!.find((f) => f.name === name)!;

export type ButtonPatch = Partial<Pick<Button, 'to' | 'href' | 'open' | 'copyText' | 'kind' | 'icon'>>;

export default function ButtonMenu({
  anchor,
  button,
  onChange,
  onRemove,
  onPick,
  onIcon,
  onRow,
  onClose,
}: {
  anchor: HTMLElement | null;
  button: Button;
  onChange: (patch: ButtonPatch) => void;
  onRemove: () => void;
  onPick: (field: Field, value: string, title: string) => Promise<string | null>;
  onIcon: () => void;
  onRow: InlineViewProps['onRow'];
  onClose: () => void;
}) {
  const to = button.to ?? (field('to').default as string) ?? 'page';
  const targets = useMemo(() => (field('to').options ?? []).filter((o) => o.value !== 'page' && o.value !== 'copy'), []);
  const kinds = field('kind').options ?? [];
  const kind = kinds.some((k) => k.value === button.kind) ? button.kind : button.kind ? 'tonal' : 'filled';
  const page = async () => {
    onClose();
    const picked = await onPick(field('href'), button.href ?? '', t.blocks.buttons.href);
    if (picked !== null) onChange({ to: 'page', href: picked });
  };
  const copy = () => {
    onClose();
    const before = { to: button.to, copyText: button.copyText };
    onRow?.({
      headline: t.blocks.buttons.copy,
      fields: [field('copyText')],
      value: { to: 'copy', copyText: button.copyText ?? '' },
      onChange: (v) => onChange(v.copyText ? { to: 'copy', copyText: String(v.copyText) } : before),
    });
  };
  const target = async (value: string) => {
    onClose();
    const pick = buttonList.fields!.find((f) => f.name === 'open' && f.only?.is?.includes(value));
    if (!pick) return onChange({ to: value });
    const picked = await onPick(pick, button.open ?? '', pick.label);
    if (picked !== null) onChange({ to: value, open: picked });
  };
  return (
    <Menu keepFocus anchor={anchor} label={t.blocks.buttons.button} onClose={() => setTimeout(onClose)}>
      <MenuItem icon="add_link" selected={to === 'page'} onClick={() => void page()}>
        {t.blocks.buttons.menuPage}
      </MenuItem>
      {targets.map((o) => (
        <MenuItem key={o.value} icon="link" selected={to === o.value} onClick={() => void target(o.value)}>
          {o.label}
        </MenuItem>
      ))}
      <MenuItem icon="content_copy" selected={to === 'copy'} onClick={copy}>
        {t.blocks.buttons.copy}
      </MenuItem>
      <MenuDivider />
      {kinds.map((k) => (
        <MenuItem
          key={k.value}
          icon="palette"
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
        icon="shapes"
        onClick={() => {
          onClose();
          onIcon();
        }}
      >
        {t.blocks.buttons.menuIcon}
      </MenuItem>
      <MenuItem
        icon="delete"
        onClick={() => {
          onClose();
          onRemove();
        }}
      >
        {t.blocks.buttons.menuRemove}
      </MenuItem>
    </Menu>
  );
}
