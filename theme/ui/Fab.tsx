import type { ReactNode } from 'react';
import { Glyph, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';

export const fabKinds = ['primary', 'secondary', 'tertiary', 'primary-container', 'secondary-container', 'tertiary-container'] as const;
export type FabKind = (typeof fabKinds)[number];
export const fabSizes = ['fab', 'medium', 'large'] as const;
export type FabSize = (typeof fabSizes)[number];
export const extendedFabSizes = ['small', 'medium', 'large'] as const;
export type ExtendedFabSize = (typeof extendedFabSizes)[number];

export const fabClass = (kind: FabKind = 'primary', size: FabSize = 'fab') =>
  `mo-fab mo-is-${kind}${size === 'fab' ? '' : ` mo-is-${size}`}`;
export const extendedFabClass = (kind: FabKind = 'primary', size: ExtendedFabSize = 'small') =>
  `mo-extended-fab mo-is-${kind}${size === 'small' ? '' : ` mo-is-${size}`}`;

function Action({
  href,
  className,
  children,
  ...rest
}: { href?: string; className: string; children: ReactNode } & Record<string, unknown>) {
  return href === undefined ? (
    <button type="button" className={className} {...rest}>
      {children}
    </button>
  ) : (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function Fab({
  icon,
  label,
  kind,
  size,
  className,
  ...rest
}: { icon: IconRef; label: string; kind?: FabKind; size?: FabSize; href?: string; className?: string } & Record<string, unknown>) {
  return (
    <Action className={[fabClass(kind, size), className].filter(Boolean).join(' ')} aria-label={label} {...rest}>
      <Glyph icon={icon} size={24} />
    </Action>
  );
}

export function ExtendedFab({
  icon,
  label,
  kind,
  size,
  collapsed,
  className,
  ...rest
}: {
  icon?: IconRef;
  label: string;
  kind?: FabKind;
  size?: ExtendedFabSize;
  collapsed?: boolean;
  href?: string;
  className?: string;
} & Record<string, unknown>) {
  return (
    <Action
      className={[extendedFabClass(kind, size), className].filter(Boolean).join(' ')}
      data-collapsed={collapsed || undefined}
      {...rest}
    >
      {icon && <Glyph icon={icon} size={24} />}
      <span className="mo-extended-fab__label">{label}</span>
    </Action>
  );
}
