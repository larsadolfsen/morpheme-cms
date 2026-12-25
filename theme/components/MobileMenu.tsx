import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { Svg } from '@morphemecms/cms/src/icon';
import { swipeCloses } from '@morphemecms/cms/lib/drawer-swipe.mjs';
import { lightDismiss } from '@theme/ui/lightDismiss';
import type { NavItem } from '@morphemecms/cms/site/content';
import { left } from '@theme/ui/sideSheetControl';
import IconButton from '@theme/ui/IconButton';
import Divider from '@theme/ui/Divider';
import {
  NavigationDrawer,
  NavigationDrawerItem,
  NavigationDrawerRow,
  NavigationDrawerSection,
  NavigationDrawerSubitem,
  focusNavigationDrawerItem,
  navigationDrawerBleedClass,
  navigationDrawerDialogClass,
  navigationDrawerEndClass,
} from '@theme/ui/NavigationDrawer';

export default function MobileMenu({
  items,
  current,
  side = 'start',
  idPrefix = '',
  children,
  name,
  role,
  texts,
}: {
  items: NavItem[];
  current: string;
  side?: 'start' | 'end';
  idPrefix?: string;
  children?: ReactNode;
  name: string;
  role: string;
  texts: { open: string; close: string; menu: string; drawer: string; subpages: string[] };
}) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);
  const [spring] = useState(() => ({ enter: motionSpring('spatial'), leave: motionSpring('spatial', 'fast') }));

  const menuButton = <IconButton icon="menu_open" label={texts.close} onClick={close} />;

  const show = () => {
    setShown(true);
    setOpen(true);
  };

  function close() {
    dialog.current?.close();
  }

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!open || !el || el.open) return;
    el.showModal();
    focusNavigationDrawerItem(el);
  }, [open]);
  useLayoutEffect(() => {
    if (shown && dialog.current) lightDismiss(dialog.current, close);
  }, [shown]);

  const keyOf = (item: NavItem) => item.url ?? item.name;
  const isCurrent = (url: string) => current === url || current.startsWith(url);
  const holdsCurrent = (item: NavItem) => (!!item.url && isCurrent(item.url)) || !!item.hasPart?.some((c) => c.url === current);
  const [expanded, setExpanded] = useState<string | null>(() => {
    const open = items.find((i) => i.hasPart && holdsCurrent(i));
    return open ? keyOf(open) : null;
  });
  const linkProps = ({ url, opensInNewTab }: NavItem) => ({
    href: url,
    onClick: close,
    'aria-current': current === url ? ('page' as const) : undefined,
    ...(opensInNewTab ? { target: '_blank', rel: 'noopener' } : {}),
  });

  return (
    <>
      <IconButton
        icon="menu"
        label={texts.open}
        onClick={show}
        aria-expanded={open}
        aria-controls={shown ? `${idPrefix}navigation-drawer` : undefined}
      />

      {shown && (
        <dialog
          ref={dialog}
          id={`${idPrefix}navigation-drawer`}
          aria-label={texts.drawer}
          className={[navigationDrawerDialogClass, navigationDrawerBleedClass, 'mo-drawer', side === 'end' && navigationDrawerEndClass]
            .filter(Boolean)
            .join(' ')}
          onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const from = down.current;
            down.current = null;
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            if (from && swipeCloses(e.clientX - from.x, e.clientY - from.y, rtl !== (side === 'end'))) close();
          }}
          onPointerCancel={() => (down.current = null)}
          onClose={(e) => {
            const el = e.currentTarget;
            setOpen(false);
            void left(el).then(() => {
              if (!el.open) setShown(false);
            });
          }}
        >
          <NavigationDrawer variant="modal" className={side === 'end' ? navigationDrawerEndClass : undefined}>
            <div className="mo-navigation-drawer__head">
              <span aria-hidden="true" className="mo-logo-mark mo-drawer__mark" />
              <div className="mo-drawer__title">
                <p className="mo-navigation-drawer__name">{name}</p>
                <p className="mo-navigation-drawer__role">{role}</p>
              </div>
              {menuButton}
            </div>
            <Divider className="mo-navigation-drawer__head-divider" />

            <NavigationDrawerSection>
              <nav aria-label={texts.menu}>
                <ul>
                  {items.map((item) => {
                    const key = keyOf(item);
                    const subpages = item.hasPart?.flatMap((child) => [child, ...(child.hasPart ?? [])]).filter((child) => child.url);
                    return (
                      <li key={key}>
                        <NavigationDrawerRow data-active={holdsCurrent(item) || undefined}>
                          {subpages?.length ? (
                            <NavigationDrawerItem
                              trailing="keyboard_arrow_down"
                              aria-expanded={expanded === key}
                              aria-controls={`${idPrefix}sub-${key}`}
                              onClick={() => setExpanded(expanded === key ? null : key)}
                            >
                              {item.name}
                            </NavigationDrawerItem>
                          ) : (
                            <NavigationDrawerItem {...linkProps(item)} trailing={item.opensInNewTab ? 'open_in_new' : undefined}>
                              {item.name}
                            </NavigationDrawerItem>
                          )}
                        </NavigationDrawerRow>
                        <AnimatePresence initial={false}>
                          {subpages?.length && expanded === key && (
                            <motion.ul
                              id={`${idPrefix}sub-${key}`}
                              className="mo-drawer__subitems"
                              initial={reduce ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1, transition: spring.enter }}
                              exit={reduce ? undefined : { height: 0, opacity: 0, transition: spring.leave }}
                            >
                              {(!item.url || subpages.some((c) => c.url === item.url) ? subpages : [item, ...subpages]).map((child) => (
                                <li key={child.url}>
                                  <NavigationDrawerSubitem {...linkProps(child)} href={child.url!} active={current === child.url}>
                                    {child.name}
                                    {child.opensInNewTab && <Svg name="open_in_new" size={20} />}
                                  </NavigationDrawerSubitem>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </NavigationDrawerSection>

            {children && (
              <div className="mo-navigation-drawer__actions" onClick={close}>
                {children}
              </div>
            )}
          </NavigationDrawer>
        </dialog>
      )}
    </>
  );
}
