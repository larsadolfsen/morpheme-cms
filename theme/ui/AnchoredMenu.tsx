import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Menu, anchorOf, type MenuColor, type MenuGroups } from '@theme/ui/Menu';
import { anchoredMenu } from '@theme/ui/anchoredMenuControl';
import { left } from '@theme/ui/sideSheetControl';

export default function AnchoredMenu({
  color,
  groups,
  className,
  anchor,
  label,
  keepFocus,
  onClose,
  children,
}: {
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
