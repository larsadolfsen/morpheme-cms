import type { ReactNode, Ref } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import { ExtendedFab } from '@theme/ui/Fab';
import { iconButtonClass } from '@theme/ui/IconButton';
import Badge from '@theme/ui/Badge';

export type NavigationRailModality = 'standard' | 'modal';
export type NavigationRailExpandedBehavior = 'collapse' | 'hide';

export const navigationRailClass = 'mo-nav-rail';
export const navigationRailItemClass = 'mo-nav-rail__item';

export const navigationRailClasses = (
  modality: NavigationRailModality = 'standard',
  expandedBehavior: NavigationRailExpandedBehavior = 'collapse',
) =>
  [navigationRailClass, modality === 'modal' && 'mo-nav-rail__modal', expandedBehavior === 'hide' && 'mo-nav-rail__hide']
    .filter(Boolean)
    .join(' ');

export const navigationRailScrimClass = 'mo-nav-rail__scrim';

export default function NavigationRail({
  label,
  menuLabel,
  menuIcon = 'menu',
  expanded,
  modality = 'standard',
  expandedBehavior = 'collapse',
  fab,
  fabSlot,
  header,
  scrim = true,
  onExpandedChange,
  className,
  children,
  ...rest
}: {
  label: string;
  menuLabel: string;
  menuIcon?: string;
  expanded?: boolean;
  modality?: NavigationRailModality;
  expandedBehavior?: NavigationRailExpandedBehavior;
  fab?: { icon: string; label: string; href?: string } & Record<string, unknown>;
  fabSlot?: Ref<HTMLDivElement>;
  header?: ReactNode;
  scrim?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const rail = (
    <nav
      aria-label={label}
      className={[navigationRailClasses(modality, expandedBehavior), className].filter(Boolean).join(' ')}
      data-navigation-rail=""
      data-expanded={expanded || undefined}
      {...rest}
    >
      <div className="mo-nav-rail__header">
        <button
          type="button"
          className={`${iconButtonClass('standard')} mo-nav-rail__menu`}
          aria-label={menuLabel}
          aria-expanded={!!expanded}
          data-navigation-rail-menu={onExpandedChange ? undefined : ''}
          onClick={onExpandedChange && (() => onExpandedChange(!expanded))}
        >
          <Svg name={menuIcon} size={24} />
          <Svg name="keyboard_arrow_left" size={24} />
        </button>
        {fab && <ExtendedFab {...fab} collapsed={!expanded} />}
        {fabSlot && <div data-fab-slot="" ref={fabSlot} />}
        {header != null && <div className="mo-nav-rail__header-content">{header}</div>}
      </div>
      <div className="mo-nav-rail__items">{children}</div>
    </nav>
  );
  return modality === 'modal' && scrim ? (
    <>
      <div className={navigationRailScrimClass} data-navigation-rail-scrim="" hidden={!expanded} />
      {rail}
    </>
  ) : (
    rail
  );
}

export function NavigationRailSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mo-nav-rail__section" role="group" aria-label={label}>
      <span className="mo-nav-rail__section-label" aria-hidden="true">
        {label}
      </span>
      {children}
    </div>
  );
}

export function NavigationRailItem({
  href,
  icon,
  label,
  selected,
  badge,
  trailingSupporting,
  ...rest
}: {
  href?: string;
  icon: IconRef;
  label: ReactNode;
  selected?: boolean;
  badge?: true | number;
  trailingSupporting?: ReactNode;
} & Record<string, unknown>) {
  const content = (
    <span className="mo-nav-rail__indicator">
      <span className="mo-nav-rail__icon">
        <Glyph icon={icon} size={24} />
        {badge !== undefined && <Badge count={badge === true ? undefined : badge} className="mo-nav-rail__badge" />}
      </span>
      <span className="mo-nav-rail__label">{label}</span>
      {trailingSupporting != null && trailingSupporting !== '' && (
        <span className="mo-nav-rail__trailing-supporting">{trailingSupporting}</span>
      )}
    </span>
  );
  return href === undefined ? (
    <button type="button" className={navigationRailItemClass} aria-current={selected ? 'true' : undefined} {...rest}>
      {content}
    </button>
  ) : (
    <Link href={href} className={navigationRailItemClass} aria-current={selected ? 'page' : undefined} {...rest}>
      {content}
    </Link>
  );
}
