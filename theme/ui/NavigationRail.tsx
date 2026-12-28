import { useEffect, useRef, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import type { Breakpoint } from '@morphemecms/cms/lib/breakpoints.mjs';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import { ExtendedFab } from '@theme/ui/Fab';
import IconButton, { iconButtonClass } from '@theme/ui/IconButton';
import Badge from '@theme/ui/Badge';
import Divider from '@theme/ui/Divider';
import { focusFirstRailItem, handleRailKey } from './navigationRailControl';

export type NavigationRailModality = 'standard' | 'modal' | 'adaptive';
export type NavigationRailExpandedBehavior = 'collapse' | 'hide';
export type NavigationRailSide = 'leading' | 'trailing';
export type NavigationRailLevel = {
  id: string;
  headline: ReactNode;
  href?: string;
  backLabel: string;
  items: ReactNode;
};
export type NavigationRailFoldOut = { sizes: Breakpoint[]; items: ReactNode };

export const navigationRailClass = 'mo-nav-rail';
export const navigationRailItemClass = 'mo-nav-rail__item';

export const navigationRailClasses = (
  modality: NavigationRailModality = 'standard',
  expandedBehavior: NavigationRailExpandedBehavior = 'collapse',
  side: NavigationRailSide = 'leading',
) =>
  [
    navigationRailClass,
    modality === 'modal' && 'mo-nav-rail--modal',
    expandedBehavior === 'hide' && 'mo-nav-rail__hide',
    side === 'trailing' && 'mo-nav-rail--trailing',
  ]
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
  side = 'leading',
  fab,
  fabSlot,
  header,
  scrim = true,
  levels,
  level,
  foldOut,
  ref,
  onExpandedChange,
  onKeyDown,
  className,
  children,
  ...rest
}: {
  label: string;
  menuLabel?: string;
  menuIcon?: string;
  expanded?: boolean;
  modality?: NavigationRailModality;
  expandedBehavior?: NavigationRailExpandedBehavior;
  side?: NavigationRailSide;
  fab?: { icon: string; label: string; href?: string } & Record<string, unknown>;
  fabSlot?: Ref<HTMLDivElement>;
  header?: ReactNode;
  scrim?: boolean;
  levels?: NavigationRailLevel[];
  level?: string;
  foldOut?: NavigationRailFoldOut;
  ref?: Ref<HTMLElement>;
  onExpandedChange?: (expanded: boolean) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const nav = useRef<HTMLElement>(null);
  const modalOpen = modality === 'modal' && !!expanded && !!onExpandedChange;
  const overlays = modality !== 'standard' && expandedBehavior === 'hide' && !expanded && !onExpandedChange;
  const popover = overlays ? 'manual' : undefined;
  useEffect(() => {
    if (!modalOpen || !nav.current) return;
    const opener = document.activeElement as HTMLElement | null;
    focusFirstRailItem(nav.current);
    return () => opener?.focus();
  }, [modalOpen]);
  const panels = [
    { id: '', head: header, items: children },
    ...(levels ?? []).map((each) => ({
      id: each.id,
      head: (
        <>
          <NavigationRailBack label={each.backLabel} data-navigation-rail-back={each.id} />
          <NavigationRailHeadline href={each.href}>{each.headline}</NavigationRailHeadline>
        </>
      ),
      items: each.items,
    })),
  ];
  const rail = (
    <nav
      ref={(el) => {
        nav.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      aria-label={label}
      className={[navigationRailClasses(modality, expandedBehavior, side), className].filter(Boolean).join(' ')}
      data-navigation-rail=""
      data-navigation-rail-adaptive={modality === 'adaptive' ? '' : undefined}
      data-navigation-rail-folds-at={foldOut?.sizes.join(' ')}
      data-expanded={expanded || undefined}
      popover={popover}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (modalOpen && event.key === 'Escape') {
          event.preventDefault();
          onExpandedChange?.(false);
        } else handleRailKey(event.nativeEvent, event.currentTarget, modalOpen);
      }}
      {...rest}
    >
      <div className="mo-nav-rail__header">
        {panels.map(
          (panel) =>
            panel.head != null && (
              <div
                key={panel.id}
                className="mo-nav-rail__header-content"
                data-navigation-rail-level={panel.id}
                hidden={panel.id !== (level ?? '')}
              >
                {panel.head}
              </div>
            ),
        )}
        {foldOut && header != null && (
          <div className="mo-nav-rail__header-content" data-navigation-rail-fold-out="">
            {header}
          </div>
        )}
        {menuLabel !== undefined && (
          <button
            type="button"
            className={`${iconButtonClass('standard')} mo-nav-rail__menu`}
            aria-label={menuLabel}
            aria-expanded={!!expanded}
            data-navigation-rail-menu={onExpandedChange ? undefined : ''}
            onClick={onExpandedChange && (() => onExpandedChange(!expanded))}
          >
            <Svg name={menuIcon} size={24} />
            <Svg name="menu_open" size={24} />
          </button>
        )}
        {fab && <ExtendedFab {...fab} collapsed={!expanded} />}
        {fabSlot && <div data-fab-slot="" ref={fabSlot} />}
      </div>
      {header != null && <Divider kind="middle-inset" />}
      {panels.map((panel) => (
        <div key={panel.id} className="mo-nav-rail__items" data-navigation-rail-level={panel.id} hidden={panel.id !== (level ?? '')}>
          {panel.items}
        </div>
      ))}
      {foldOut && (
        <div className="mo-nav-rail__items" data-navigation-rail-fold-out="">
          {foldOut.items}
        </div>
      )}
    </nav>
  );
  return modality !== 'standard' && scrim ? (
    <>
      <div
        className={navigationRailScrimClass}
        data-navigation-rail-scrim=""
        hidden={!expanded}
        popover={popover}
        onClick={onExpandedChange && (() => onExpandedChange(false))}
      />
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
  trailing,
  opens,
  newTab,
  ...rest
}: {
  href?: string;
  icon?: IconRef;
  label: ReactNode;
  selected?: boolean;
  badge?: true | number;
  trailingSupporting?: ReactNode;
  trailing?: string;
  opens?: string;
  newTab?: boolean;
} & Record<string, unknown>) {
  const end = opens === undefined ? trailing : 'keyboard_arrow_right';
  const content = (
    <span className="mo-nav-rail__indicator">
      {icon && (
        <span className="mo-nav-rail__icon">
          <Glyph icon={icon} size={24} />
          {badge !== undefined && <Badge count={badge === true ? undefined : badge} className="mo-nav-rail__badge" />}
        </span>
      )}
      <span className="mo-nav-rail__label">{label}</span>
      {newTab && <Svg name="open_in_new" size={24} />}
      {trailingSupporting != null && trailingSupporting !== '' && (
        <span className="mo-nav-rail__trailing-supporting">{trailingSupporting}</span>
      )}
      {end && <Svg name={end} size={24} />}
    </span>
  );
  return href === undefined || opens !== undefined ? (
    <button
      type="button"
      className={navigationRailItemClass}
      aria-current={selected ? 'true' : undefined}
      data-navigation-rail-opens={opens}
      {...rest}
    >
      {content}
    </button>
  ) : (
    <Link
      href={href}
      className={navigationRailItemClass}
      aria-current={selected ? 'page' : undefined}
      {...(newTab ? { target: '_blank', rel: 'noopener' } : {})}
      {...rest}
    >
      {content}
    </Link>
  );
}

export function NavigationRailBack({ label, ...rest }: { label: string } & Record<string, unknown>) {
  return <IconButton icon="arrow_back" label={label} className="mo-nav-rail__back" {...rest} />;
}

export function NavigationRailHeadline({ href, children }: { href?: string; children: ReactNode }) {
  return href === undefined ? (
    <span className="mo-nav-rail__headline">{children}</span>
  ) : (
    <Link href={href} className="mo-nav-rail__headline">
      {children}
    </Link>
  );
}
