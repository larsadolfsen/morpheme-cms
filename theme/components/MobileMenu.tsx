import { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { swipeCloses } from '@morphemecms/cms/lib/drawer-swipe.mjs';
import { lightDismiss } from '@theme/ui/lightDismiss';
import { left } from '@theme/ui/sideSheetControl';
import IconButton from '@theme/ui/IconButton';
import Divider from '@theme/ui/Divider';
import Buttons from '@theme/blocks/buttons/Buttons';
import HeaderPhoneButton, { type HeaderPhone } from '@theme/components/HeaderPhoneButton';
import type { ButtonView } from '@morphemecms/cms/src/standard/buttons/view';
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

type Link = { label: string; href: string };
type Item = Link & { children?: Link[] };

export default function MobileMenu({
  items,
  current,
  side = 'start',
  button,
  phone,
  name,
  role,
  texts,
}: {
  items: Item[];
  current: string;
  side?: 'start' | 'end';
  button?: ButtonView;
  phone?: HeaderPhone;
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

  const isCurrent = (href: string) => current === href || current.startsWith(href);
  const holdsCurrent = (item: Item) => isCurrent(item.href) || !!item.children?.some((c) => c.href === current);
  const [expanded, setExpanded] = useState<string | null>(() => items.find((i) => i.children && holdsCurrent(i))?.href ?? null);

  return (
    <>
      <IconButton
        icon="menu"
        label={texts.open}
        onClick={show}
        aria-expanded={open}
        aria-controls={shown ? 'navigation-drawer' : undefined}
      />

      {shown && (
        <dialog
          ref={dialog}
          id="navigation-drawer"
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
                  {items.map((item, i) => (
                    <li key={item.href}>
                      <NavigationDrawerRow data-active={holdsCurrent(item) || undefined}>
                        {item.children ? (
                          <NavigationDrawerItem
                            trailing="keyboard_arrow_down"
                            aria-expanded={expanded === item.href}
                            aria-controls={`sub-${item.href}`}
                            onClick={() => setExpanded(expanded === item.href ? null : item.href)}
                          >
                            {item.label}
                          </NavigationDrawerItem>
                        ) : (
                          <NavigationDrawerItem href={item.href} onClick={close} aria-current={current === item.href ? 'page' : undefined}>
                            {item.label}
                          </NavigationDrawerItem>
                        )}
                      </NavigationDrawerRow>
                      <AnimatePresence initial={false}>
                        {item.children && expanded === item.href && (
                          <motion.ul
                            id={`sub-${item.href}`}
                            className="mo-drawer__subitems"
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1, transition: spring.enter }}
                            exit={reduce ? undefined : { height: 0, opacity: 0, transition: spring.leave }}
                          >
                            {(item.children.some((c) => c.href === item.href)
                              ? item.children
                              : [{ label: item.label, href: item.href }, ...item.children]
                            ).map((child) => (
                              <li key={child.href}>
                                <NavigationDrawerSubitem
                                  href={child.href}
                                  active={current === child.href}
                                  onClick={close}
                                  aria-current={current === child.href ? 'page' : undefined}
                                >
                                  {child.label}
                                </NavigationDrawerSubitem>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </li>
                  ))}
                </ul>
              </nav>
            </NavigationDrawerSection>

            {(button || phone) && (
              <div className="mo-navigation-drawer__actions">
                {phone && (
                  <>
                    <span className={phone.page ? 'mo-drawer__call' : 'mo-contents'}>
                      <HeaderPhoneButton phone={phone} kind="outlined" />
                    </span>
                    {phone.page && (
                      <span className="mo-drawer__page">
                        <HeaderPhoneButton phone={phone} kind="outlined" page onClick={close} />
                      </span>
                    )}
                  </>
                )}
                {button && <Buttons buttons={[button]} onClick={close} />}
              </div>
            )}
          </NavigationDrawer>
        </dialog>
      )}
    </>
  );
}
