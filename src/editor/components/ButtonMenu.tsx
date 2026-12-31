import { useMemo } from 'react';
import { t } from '../../i18n';
import { Menu, MenuDivider, MenuItem } from '@theme/ui/Menu';
import { buttonList, promotionOf, type Button } from '../../buttons';
import type { Field } from '../../schema';
import type { Option } from '../blocks/fields/context';
import type { InlineViewProps } from '../../inlineViews';

const field = (name: string) => buttonList.fields!.find((f) => f.name === name)!;

export type ButtonPatch = Partial<Pick<Button, 'to' | 'href' | 'promotion' | 'copyText' | 'kind' | 'icon'>>;

export default function ButtonMenu({
  anchor,
  button,
  promotions,
  onChange,
  onRemove,
  onPick,
  onIcon,
  onRow,
  onClose,
}: {
  anchor: HTMLElement | null;
  button: Button;
  promotions: Option[] | undefined;
  onChange: (patch: ButtonPatch) => void;
  onRemove: () => void;
  onPick: (field: Field, value: string, title: string) => Promise<string | null>;
  onIcon: () => void;
  onRow: InlineViewProps['onRow'];
  onClose: () => void;
}) {
  const promotion = promotionOf(button, promotions);
  const to = promotion ? 'promotion' : (button.to ?? (field('to').default as string) ?? 'page');
  const targets = useMemo(() => (field('to').options ?? []).filter((o) => !['page', 'promotion', 'copy'].includes(o.value)), []);
  const kinds = field('kind').options ?? [];
  const kind = kinds.some((k) => k.value === button.kind) ? button.kind : button.kind ? 'tonal' : 'filled';
  const page = async () => {
    onClose();
    const picked = await onPick(field('href'), button.href ?? '', t.blocks.buttons.href);
    if (picked !== null) onChange({ to: 'page', href: picked });
  };
  const fill = (value: 'copy' | 'promotion', name: 'copyText' | 'promotion', filled = '') => {
    onClose();
    const before = { to: button.to, [name]: button[name] };
    onRow?.({
      headline: t.blocks.buttons[value],
      fields: [field(name)],
      value: { to: value, [name]: filled },
      onChange: (v) => onChange(v[name] ? { to: value, [name]: String(v[name]) } : before),
    });
  };
  return (
    <Menu keepFocus anchor={anchor} label={t.blocks.buttons.button} onClose={() => setTimeout(onClose)}>
      <MenuItem icon="add_link" selected={to === 'page'} onClick={() => void page()}>
        {t.blocks.buttons.menuPage}
      </MenuItem>
      {targets.map((o) => (
        <MenuItem
          key={o.value}
          icon="link"
          selected={to === o.value}
          onClick={() => {
            onClose();
            onChange({ to: o.value });
          }}
        >
          {o.label}
        </MenuItem>
      ))}
      <MenuItem icon="web_asset" selected={to === 'promotion'} onClick={() => fill('promotion', 'promotion', promotion)}>
        {t.blocks.buttons.promotion}
      </MenuItem>
      <MenuItem icon="content_copy" selected={to === 'copy'} onClick={() => fill('copy', 'copyText', button.copyText)}>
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
