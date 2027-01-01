import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link, type ButtonKind } from '@morphemecms/cms/src/standard/view';
import Button, { type ButtonSize } from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import Divider from '@theme/ui/Divider';
import { anchoredMenu } from '@theme/ui/anchoredMenuControl';
import { left } from '@theme/ui/sideSheetControl';

export type MenuColor = 'standard' | 'vibrant';
export type MenuGroups = 'gap' | 'divider';

export const menuClass = 'mo-menu';
export const menuItemClass = 'mo-menu__item';

export const menuClasses = (color: MenuColor = 'standard', groups: MenuGroups = 'gap') =>
  [menuClass, color === 'vibrant' && 'mo-is-vibrant', groups === 'divider' && 'mo-menu__groups-divider'].filter(Boolean).join(' ');

const InMenu = createContext(false);

export const anchorOf = (id: string) => `--menu-${id.replace(/[^\w-]/g, '')}`;

export function Menu({
  id,
  color,
  groups,
  className,
  anchor,
  label,
  keepFocus,
  onClose,
  children,
  ...rest
}: {
  id?: string;
  color?: MenuColor;
  groups?: MenuGroups;
  className?: string;
  anchor?: HTMLElement | null;
  label?: string;
  keepFocus?: boolean;
  onClose?: () => void;
  children: ReactNode;
} & Record<string, unknown>) {
  if (anchor !== undefined)
    return <AnchoredMenu {...{ id, color, groups, className, anchor, label: label!, keepFocus, onClose: onClose!, children }} />;
  return <MenuList {...{ id, color, groups, className, ...rest }}>{children}</MenuList>;
}

function MenuList({
  color,
  groups,
  className,
  children,
  ...rest
}: { color?: MenuColor; groups?: MenuGroups; className?: string; children: ReactNode } & Record<string, unknown>) {
  const inMenu = useContext(InMenu) || rest.role === 'menu';
  return (
    <InMenu.Provider value={inMenu}>
      <ul className={[menuClasses(color, groups), className].filter(Boolean).join(' ')} {...rest}>
        {children}
      </ul>
    </InMenu.Provider>
  );
}

function AnchoredMenu({
  id,
  color,
  groups,
  className,
  anchor,
  label,
  keepFocus,
  onClose,
  children,
}: {
  id?: string;
  color?: MenuColor;
  groups?: MenuGroups;
  className?: string;
  anchor: HTMLElement | null;
  label: string;
  keepFocus?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const menu = useRef<HTMLUListElement>(null);
  const name = anchorOf(useId());
  const close = useRef(onClose);
  close.current = onClose;
  const last = useRef({ label, children });
  if (anchor) last.current = { label, children };
  const shown = anchor ? { label, children } : last.current;
  const [drawn, setDrawn] = useState(false);
  if (anchor && !drawn) setDrawn(true);
  useLayoutEffect(() => {
    if (anchor && menu.current) return anchoredMenu(menu.current, { anchor, name, keepFocus, onClose: () => close.current() });
  }, [anchor, name, keepFocus]);
  useEffect(() => {
    if (anchor || !drawn) return;
    let waiting = true;
    void (menu.current ? left(menu.current) : Promise.resolve()).then(() => {
      if (!waiting) return;
      last.current = { label: '', children: null };
      setDrawn(false);
    });
    return () => {
      waiting = false;
    };
  }, [anchor, drawn]);
  if (!drawn) return null;
  return (
    <Menu
      id={id}
      ref={menu}
      role="menu"
      aria-label={shown.label}
      inert={!anchor}
      color={color}
      groups={groups}
      className={['mo-dropdown-menu__menu', className].filter(Boolean).join(' ')}
      popover="manual"
      tabIndex={-1}
      style={{ positionAnchor: name } as CSSProperties}
    >
      {shown.children}
    </Menu>
  );
}

export function MenuGroup({ label, children }: { label?: string; children: ReactNode }) {
  const inMenu = useContext(InMenu);
  const id = useId();
  return (
    <li className="mo-menu__group" role={inMenu ? 'none' : undefined}>
      {label && (
        <span id={id} className="mo-menu__group-label" aria-hidden={inMenu || undefined}>
          {label}
        </span>
      )}
      <ul className="mo-menu__group-items" role={inMenu ? 'group' : undefined} aria-labelledby={label ? id : undefined}>
        {children}
      </ul>
    </li>
  );
}

export function MenuDivider() {
  const inMenu = useContext(InMenu);
  return (
    <li className="mo-menu__divider" role={inMenu ? 'none' : undefined}>
      <Divider />
    </li>
  );
}

export function MenuItem({
  href,
  selected,
  checked,
  disabled,
  icon,
  trailingIcon,
  supporting,
  trailingSupporting,
  submenu,
  submenuLabel,
  open,
  children,
  ...rest
}: {
  href?: string;
  selected?: boolean;
  checked?: boolean;
  disabled?: boolean;
  icon?: IconRef;
  trailingIcon?: IconRef;
  supporting?: ReactNode;
  trailingSupporting?: ReactNode;
  submenu?: ReactNode;
  submenuLabel?: string;
  open?: boolean;
  children: ReactNode;
} & Record<string, unknown>) {
  const inMenu = useContext(InMenu);
  const id = useId();
  const action = href === undefined;
  const role = !inMenu
    ? undefined
    : submenu === undefined && checked !== undefined
      ? 'menuitemcheckbox'
      : submenu === undefined && action && selected !== undefined
        ? 'menuitemradio'
        : 'menuitem';
  const state =
    role === 'menuitemcheckbox'
      ? { 'aria-checked': checked }
      : role === 'menuitemradio'
        ? { 'aria-checked': Boolean(selected) }
        : !inMenu && action && checked !== undefined
          ? { 'aria-pressed': checked }
          : selected
            ? { 'aria-current': action ? ('true' as const) : ('page' as const) }
            : {};
  const content = (
    <>
      {(icon || checked !== undefined) && (
        <span className="mo-menu__item-leading">
          {icon && <Glyph icon={icon} size={20} className="mo-menu__item-icon" />}
          {checked !== undefined && <Svg name="check" size={20} className="mo-menu__item-check" />}
        </span>
      )}
      <span className="mo-menu__item-text">
        <span className="mo-menu__item-label">{children}</span>
        {supporting != null && supporting !== '' && <span className="mo-menu__item-supporting">{supporting}</span>}
      </span>
      {trailingSupporting != null && trailingSupporting !== '' && (
        <span className="mo-menu__item-trailing-supporting">{trailingSupporting}</span>
      )}
      {trailingIcon && <Glyph icon={trailingIcon} size={20} className="mo-menu__item-trailing-icon" />}
      {submenu !== undefined && action && (
        <Svg name="keyboard_arrow_right" size={20} className="mo-menu__item-trailing-icon mo-menu__item-submenu-icon" />
      )}
    </>
  );

  if (submenu !== undefined) {
    const menu = `${id}-menu`;
    const anchor = anchorOf(id);
    const opener = {
      id,
      'aria-haspopup': inMenu ? ('menu' as const) : undefined,
      'aria-expanded': open ? true : false,
      'aria-controls': menu,
      popoverTarget: open ? undefined : menu,
      disabled,
    };
    return (
      <li
        className={['mo-menu__item-submenu', !action && 'mo-row'].filter(Boolean).join(' ')}
        role={inMenu ? 'none' : undefined}
        style={{ anchorName: anchor } as CSSProperties}
      >
        {action ? (
          <button type="button" className={menuItemClass} role={role} {...opener} {...rest}>
            {content}
          </button>
        ) : (
          <>
            <Link href={href} className={menuItemClass} role={role} {...state} {...rest}>
              {content}
            </Link>
            <IconButton icon="keyboard_arrow_right" label={submenuLabel!} {...opener} />
          </>
        )}
        <ul
          id={menu}
          className={`${menuClass} mo-menu__submenu`}
          role={inMenu ? 'menu' : undefined}
          aria-labelledby={id}
          popover={open ? undefined : 'auto'}
          style={{ positionAnchor: anchor } as CSSProperties}
        >
          {submenu}
        </ul>
      </li>
    );
  }
  return (
    <li role={inMenu ? 'none' : undefined}>
      {!action && !disabled ? (
        <Link href={href!} className={menuItemClass} role={role} {...state} {...rest}>
          {content}
        </Link>
      ) : !action ? (
        <a className={menuItemClass} role={role} aria-disabled="true" {...state}>
          {content}
        </a>
      ) : (
        <button type="button" className={menuItemClass} role={role} disabled={disabled} {...state} {...rest}>
          {content}
        </button>
      )}
    </li>
  );
}

export function DropdownMenu({
  label,
  icon,
  iconButton,
  kind = 'outlined',
  size,
  color,
  groups,
  open,
  className,
  children,
  ...rest
}: {
  label: string;
  icon?: string;
  iconButton?: boolean;
  kind?: ButtonKind;
  size?: ButtonSize;
  color?: MenuColor;
  groups?: MenuGroups;
  open?: boolean;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const id = useId();
  const menu = `${id}-menu`;
  const anchor = anchorOf(id);
  const button = {
    id,
    'aria-haspopup': 'menu',
    'aria-expanded': open ? true : false,
    'aria-controls': menu,
    popoverTarget: open ? undefined : menu,
    style: { anchorName: anchor } as CSSProperties,
    'data-dropdown-menu-button': '',
    ...rest,
  };
  return (
    <div className={['mo-dropdown-menu', className].filter(Boolean).join(' ')} data-dropdown-menu="">
      {iconButton ? (
        <IconButton icon={icon ?? 'menu'} label={label} {...button} />
      ) : (
        <Button kind={kind} size={size} icon={icon} trailingIcon="keyboard_arrow_down" {...button}>
          {label}
        </Button>
      )}
      <Menu
        id={menu}
        role="menu"
        aria-labelledby={id}
        color={color}
        groups={groups}
        className="mo-dropdown-menu__menu"
        popover={open ? undefined : 'auto'}
        style={{ positionAnchor: anchor } as CSSProperties}
        data-dropdown-menu-menu=""
      >
        {children}
      </Menu>
    </div>
  );
}
