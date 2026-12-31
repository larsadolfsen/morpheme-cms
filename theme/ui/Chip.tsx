import type { ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import Image from '@theme/ui/Image';

export type ChipKind = 'assist' | 'filter' | 'input' | 'suggestion';

export const chipKinds: ChipKind[] = ['assist', 'filter', 'input', 'suggestion'];

export const chipClass = (kind: ChipKind = 'assist', { elevated = false, dragged = false, removable = false } = {}) =>
  ['mo-chip', `mo-is-${kind}`, elevated && kind !== 'input' && 'mo-is-elevated', dragged && 'mo-is-dragged', removable && 'mo-is-removable']
    .filter(Boolean)
    .join(' ');

export default function Chip({
  label,
  kind = 'assist',
  selected,
  elevated,
  disabled,
  dragged,
  icon,
  avatar,
  trailingIcon,
  removeLabel,
  onRemove,
  href,
  plain,
  className,
  ...rest
}: {
  label: ReactNode;
  kind?: ChipKind;
  selected?: boolean;
  elevated?: boolean;
  disabled?: boolean;
  dragged?: boolean;
  icon?: IconRef;
  avatar?: string;
  trailingIcon?: IconRef;
  removeLabel?: string;
  onRemove?: () => void;
  href?: string;
  plain?: boolean;
  className?: string;
} & Record<string, unknown>) {
  const removable = kind === 'input' && Boolean(removeLabel);
  const classes = [chipClass(kind, { elevated, dragged, removable }), className].filter(Boolean).join(' ');
  const pressed = kind === 'assist' ? undefined : kind === 'filter' ? Boolean(selected) : selected;
  const content = (
    <>
      {kind === 'filter' && <Svg name="check" size={18} className="mo-chip__check" />}
      {avatar ? <Image image={{ src: avatar }} className="mo-chip__avatar" /> : icon && <Glyph icon={icon} size={18} />}
      {label}
      {trailingIcon && !removable && <Glyph icon={trailingIcon} size={18} className="mo-chip__trailing-icon" />}
    </>
  );
  if (removable)
    return (
      <span className={classes} data-selected={selected ? '' : undefined} aria-disabled={disabled || undefined}>
        <button type="button" className="mo-is-action" aria-pressed={pressed} disabled={disabled} {...rest}>
          {content}
        </button>
        <button type="button" className="mo-chip__remove" aria-label={removeLabel} disabled={disabled} onClick={onRemove}>
          <Glyph icon={trailingIcon ?? 'close'} size={18} />
        </button>
      </span>
    );
  if (href !== undefined && !disabled)
    return (
      <Link href={href} className={classes} aria-current={selected ? 'page' : undefined} {...rest}>
        {content}
      </Link>
    );
  if (plain || href !== undefined)
    return (
      <span className={classes} aria-disabled={disabled || undefined} {...rest}>
        {content}
      </span>
    );
  return (
    <button type="button" className={classes} aria-pressed={pressed} disabled={disabled} {...rest}>
      {content}
    </button>
  );
}
