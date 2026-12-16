import { Glyph, type IconRef } from '@morphemecms/cms/src/icon';
import Badge from '@theme/ui/Badge';
import BusyContent from '@theme/ui/BusyContent';
import { Link, type IconButtonKind } from '@morphemecms/cms/src/standard/view';
import { ToggleIcon, type ButtonShape } from '@theme/ui/Button';

export const iconButtonSizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
export type IconButtonSize = (typeof iconButtonSizes)[number];

export const iconButtonWidths = ['narrow', 'default', 'wide'] as const;
export type IconButtonWidth = (typeof iconButtonWidths)[number];

export const iconButtonClass = (
  kind: IconButtonKind = 'standard',
  size: IconButtonSize = 'small',
  width: IconButtonWidth = 'default',
  shape: ButtonShape = 'round',
) =>
  [
    'mo-icon-button',
    kind === 'standard' ? 'mo-is-standard' : `mo-is-${kind}`,
    size !== 'small' && `mo-is-${size}`,
    width !== 'default' && `mo-is-${width}`,
    shape !== 'round' && `mo-is-${shape}`,
  ]
    .filter(Boolean)
    .join(' ');

export default function IconButton({
  icon,
  label,
  kind,
  size,
  width,
  shape,
  selected,
  badge,
  busy,
  href,
  className,
  ...rest
}: {
  icon: IconRef;
  label: string;
  kind?: IconButtonKind;
  size?: IconButtonSize;
  width?: IconButtonWidth;
  shape?: ButtonShape;
  selected?: boolean;
  badge?: number | boolean;
  busy?: boolean;
  href?: string;
  className?: string;
} & Record<string, unknown>) {
  const isBusy = busy === true && href === undefined;
  const classes = [iconButtonClass(kind, size, width, shape), isBusy && 'mo-icon-button__busy', className].filter(Boolean).join(' ');
  const toggle = selected !== undefined && href === undefined;
  const glyph =
    toggle && typeof icon === 'string' ? <ToggleIcon part="icon-button" name={icon} size={22} /> : <Glyph icon={icon} size={22} />;
  const button =
    href === undefined ? (
      <button
        type="button"
        aria-label={label}
        className={classes}
        aria-pressed={toggle ? selected : undefined}
        {...rest}
        {...(isBusy ? { disabled: true, 'aria-busy': true } : {})}
      >
        {isBusy ? <BusyContent>{glyph}</BusyContent> : glyph}
      </button>
    ) : (
      <Link href={href} aria-label={label} className={classes} {...rest}>
        {glyph}
      </Link>
    );
  if (!badge) return button;
  return <Badge count={badge === true ? undefined : badge}>{button}</Badge>;
}
