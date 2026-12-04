// The menu in Material: the theme's modal navigation drawer (ui/NavigationDrawer.tsx, m3.material.io/components/navigation-drawer), opened by the
// navigation icon in the top app bar (Header.astro). It comes in over a scrim from the edge its button is on (
// the start, left, or the end, right; mirrored in right-to-left languages), with the site's name and, at the end of the head, the close button (as the editor's drawer), the menu's items with
// the open page in an active indicator, and at its bottom the header's call to action (header.json), each part when it
// is on: the phone number (a tel: link on a phone, the contact page from the medium window size up) and the button after
// it in one row, sharing the drawer's width (the button on top of the number when they do not fit side by side). Items with sub-pages unfold
// with the caret at the end of their row (inside the active indicator); the one with the open page starts open.
// It is a native <dialog> opened with showModal() (the theme's navigationDrawerDialogClass, as the editor's drawer): the
// browser makes the page inert, keeps the focus in it, gives it its role and returns the focus to the menu button, and
// a tap on the scrim (light dismiss, ui/lightDismiss.ts), a swipe toward its edge (lib/drawer-swipe.mjs) and Escape close it. Its enter and exit are
// CSS (navigation-drawer.css: it slides along x on the site's motion scheme, Material 3's springs, the expressive ones unless the owner chose another
// under "Motion"; reduced motion fades it only), so close() takes effect at once: the focus goes back to the menu button, and the dialog
// leaves the page when its exit has ended (left(), ui/sideSheetControl.ts). Only the sub-pages of an item that unfold (below) move with the scheme in script
// (motionSpring, @morphemecms/cms/lib/motion.ts). A spring that overshoots carries the drawer a little past its
// place, so the dialog is wider than the drawer by a strip off the screen at its edge (navigationDrawerBleedClass): no
// gap opens at the edge while it settles.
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
  /** The side of the screen it opens from: its button's (header.json's menuSide). */
  side?: 'start' | 'end';
  /** The header's call to action (header.json), at the bottom: its button, and the phone number; each when it is on. */
  button?: ButtonView;
  phone?: HeaderPhone;
  name: string;
  role: string;
  /** Its texts in the site's language (Header.astro has them, so the editor's dictionaries stay out of the browser). */
  texts: { open: string; close: string; menu: string; drawer: string; subpages: string[] };
}) {
  // `open` is what the button says (aria-expanded); `shown` is whether the dialog is in the page, which it is until its
  // exit has ended.
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);
  // The scheme's springs for the sub-pages that unfold (only used in the browser, where the menu opens): in at the default spatial
  // spring, out at the fast one.
  const [spring] = useState(() => ({ enter: motionSpring('spatial'), leave: motionSpring('spatial', 'fast') }));

  // The expanded rail's menu button (M3 Navigation rail, Guidelines: "When the navigation rail is expanded, the menu icon should change to
  // represent that it can be collapsed"): at the top, on the end edge as in the editor's drawer (owner, 22 Nov 2026), it closes the drawer.
  const menuButton = <IconButton icon="menu_open" label={texts.close} onClick={close} />;

  const show = () => {
    setShown(true);
    setOpen(true);
  };

  // At once (its exit is CSS); the dialog's close event below takes it out of the page when the exit has ended.
  function close() {
    dialog.current?.close();
  }

  // Once the dialog is in the page (and again when it opens while its exit still plays): modal, with the focus on the first item;
  // the arrow keys, Home and End are the drawer's.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!open || !el || el.open) return;
    el.showModal();
    focusNavigationDrawerItem(el);
  }, [open]);
  // Each dialog in the page: a tap on its scrim closes it.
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
          // A swipe toward the drawer's anchoring edge closes it, as M3 prints (Navigation drawer, Guidelines: "Modal drawers can be
          // dismissed by tapping the scrim or swiping the drawer toward its anchoring screen edge"); it slides out where it is.
          onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const from = down.current;
            down.current = null;
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            if (from && swipeCloses(e.clientX - from.x, e.clientY - from.y, rtl !== (side === 'end'))) close();
          }}
          onPointerCancel={() => (down.current = null)}
          // However it closed (the button, a link, a swipe, the scrim, Escape): the dialog leaves the page when its exit has ended, unless it
          // was opened again meanwhile.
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
                          // A group header is a button (a disclosure: Enter and Space both toggle it, the focus stays on it); its own page
                          // is the first of its sub-pages below.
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
                  // On a phone it calls; from the medium window size up it leads to the contact page, when there is one.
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
