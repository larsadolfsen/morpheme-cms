import type { KeyboardEvent, ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { ToggleIcon } from '@theme/ui/Button';
import { Link } from '@morphemecms/cms/src/standard/view';
import Divider from '@theme/ui/Divider';
import { handleDrawerKey } from './navigationDrawerControl';
export { focusNavigationDrawerItem, navigationDrawerKeys } from './navigationDrawerControl';

export type NavigationDrawerVariant = 'modal' | 'standard';

export const navigationDrawerClass = 'mo-navigation-drawer';
export const navigationDrawerScrimClass = 'mo-navigation-drawer__scrim';
export const navigationDrawerEndClass = 'mo-navigation-drawer__end';
export const navigationDrawerBleedClass = 'mo-navigation-drawer__bleed';
export const navigationDrawerDialogClass = 'mo-navigation-drawer__dialog';

export const navigationDrawerClasses = (variant: NavigationDrawerVariant = 'modal') =>
  [navigationDrawerClass, variant === 'standard' && 'mo-navigation-drawer__standard'].filter(Boolean).join(' ');

export function NavigationDrawer({
  variant = 'modal',
  className,
  children,
  onKeyDown,
  ...rest
}: {
  variant?: NavigationDrawerVariant;
  className?: string;
  children: ReactNode;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
} & Record<string, unknown>) {
  return (
    <div
      className={[navigationDrawerClasses(variant), className].filter(Boolean).join(' ')}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handleDrawerKey(event.nativeEvent, event.currentTarget);
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function NavigationDrawerSection({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="mo-navigation-drawer__section" role={label ? 'group' : undefined} aria-label={label}>
      <Divider className="mo-navigation-drawer__section-divider" />
      {label && (
        <span className="mo-navigation-drawer__section-label" aria-hidden="true">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

function ItemIcon({ icon }: { icon: IconRef }) {
  return (
    <span className="mo-navigation-drawer__icon">
      {typeof icon === 'string' ? <ToggleIcon part="navigation-drawer" name={icon} size={24} /> : <Glyph icon={icon} size={24} />}
    </span>
  );
}

export function NavigationDrawerItem({
  href,
  active,
  icon,
  badge,
  trailing,
  children,
  ...rest
}: {
  href?: string;
  active?: boolean;
  icon?: IconRef;
  badge?: ReactNode;
  trailing?: IconRef;
  children: ReactNode;
} & Record<string, unknown>) {
  const content = (
    <>
      {icon !== undefined && <ItemIcon icon={icon} />}
      <span className="mo-navigation-drawer__label">{children}</span>
      {badge != null && badge !== '' && <span className="mo-navigation-drawer__badge">{badge}</span>}
      {trailing !== undefined && (
        <span className="mo-navigation-drawer__trailing">
          {typeof trailing === 'string' ? <Svg name={trailing} size={24} /> : <Glyph icon={trailing} size={24} />}
        </span>
      )}
    </>
  );
  return href === undefined ? (
    <button type="button" className="mo-navigation-drawer__item" data-active={active || undefined} {...rest}>
      {content}
    </button>
  ) : (
    <Link href={href} className="mo-navigation-drawer__item" data-active={active || undefined} {...rest}>
      {content}
    </Link>
  );
}

export function NavigationDrawerBack({ label, ...rest }: { label: string } & Record<string, unknown>) {
  return (
    <button type="button" className="mo-navigation-drawer__item mo-navigation-drawer__back" {...rest}>
      <span className="mo-navigation-drawer__icon">
        <Svg name="arrow_back" size={24} />
      </span>
      <span className="mo-navigation-drawer__label">{label}</span>
    </button>
  );
}

export function NavigationDrawerRow({
  className,
  children,
  ...rest
}: { className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <div className={['mo-navigation-drawer__row', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  );
}

export function NavigationDrawerToggle({ label, expanded, ...rest }: { label: string; expanded: boolean } & Record<string, unknown>) {
  return (
    <button type="button" className="mo-navigation-drawer__toggle" aria-expanded={expanded} aria-label={label} {...rest}>
      <Svg name="keyboard_arrow_down" size={20} />
    </button>
  );
}

export function NavigationDrawerSubitem({
  href,
  active,
  children,
  ...rest
}: { href: string; active?: boolean; children: ReactNode } & Record<string, unknown>) {
  return (
    <Link href={href} className="mo-navigation-drawer__subitem" data-active={active || undefined} {...rest}>
      {children}
    </Link>
  );
}
