import { useId } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import Tooltip from '@theme/ui/Tooltip';
import { ExtendedFab, fabClass, type FabKind, type FabSize } from '@theme/ui/Fab';

export type FabMenuItem = { icon: IconRef; label: string; href?: string } & Record<string, unknown>;
export const fabMenuKinds = ['primary', 'secondary', 'tertiary'] as const;
export type FabMenuKind = (typeof fabMenuKinds)[number];

export const fabMenuClass = (kind: FabMenuKind = 'primary') => `mo-fab-menu mo-is-${kind}`;

export default function FabMenu({
  icon,
  label,
  closeLabel,
  items,
  kind = 'primary',
  fabKind,
  size,
  open,
  className,
  ...rest
}: {
  icon: IconRef;
  label: string;
  closeLabel: string;
  items: FabMenuItem[];
  kind?: FabMenuKind;
  fabKind?: FabKind;
  size?: FabSize;
  open?: boolean;
  className?: string;
} & Record<string, unknown>) {
  const list = useId();
  return (
    <div className={[fabMenuClass(kind), className].filter(Boolean).join(' ')} data-fab-menu="" {...rest}>
      <Tooltip text={open ? closeLabel : label}>
        <button
          type="button"
          className={`${fabClass(fabKind ?? kind, size)} mo-fab-menu__button`}
          aria-label={open ? closeLabel : label}
          aria-expanded={Boolean(open)}
          aria-controls={list}
          data-label={label}
          data-close-label={closeLabel}
        >
          <Glyph icon={icon} size={24} className="mo-fab-menu__icon" />
          <Svg name="close" size={24} className="mo-fab-menu__close-icon" />
        </button>
      </Tooltip>
      <ul id={list} className="mo-fab-menu__list" aria-label={label} hidden={!open}>
        {items.map(({ icon: glyph, label: name, ...item }) => (
          <li key={name}>
            <ExtendedFab icon={glyph} label={name} kind={`${kind}-container`} className="mo-fab-menu__item" {...item} />
          </li>
        ))}
      </ul>
    </div>
  );
}
