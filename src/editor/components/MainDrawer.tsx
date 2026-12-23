import { type ReactNode, type KeyboardEvent, useRef, useEffect } from 'react';
import { useMenuLayout } from '../hooks/useMenuLayout';
import { useFocus } from '../hooks/focus';
import {
  SiteNavigationRail,
  SiteDivider,
  SiteNavigationDrawer,
  siteFocusNavigationDrawerItem,
  siteNavigationDrawerDialogClass,
  siteNavigationDrawerBleedClass,
} from '../../themeUi';
import { t } from '../../i18n';
import { fabSlotRef } from '../shell/fabSlot';
import { MenuButton } from './MenuButton';
import { swipeCloses } from '../../../lib/drawer-swipe.mjs';

export type DrawerHeader = ReactNode | ((close: ReactNode) => ReactNode);

export function MainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  variant,
  rail,
  header,
  footer,
  railFooter,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  variant?: 'modal' | 'standard';
  rail?: ReactNode;
  header?: DrawerHeader;
  footer?: ReactNode;
  railFooter?: ReactNode;
  children: ReactNode;
}) {
  const layout = useMenuLayout();
  const focus = useFocus();
  const shown = variant ?? layout.expanded;
  const railShown = rail !== undefined && variant === undefined && layout.rail && !(shown === 'standard' && open);
  if (focus) return null;
  return (
    <>
      {railShown && (
        <MainRail label={label} onOpen={() => onOpenChange(true)} footer={railFooter}>
          {rail}
        </MainRail>
      )}
      {shown === 'standard' ? (
        <StandardMainDrawer label={label} open={open} onOpenChange={onOpenChange} onEscape={onEscape} header={header} footer={footer}>
          {children}
        </StandardMainDrawer>
      ) : (
        <ModalMainDrawer label={label} open={open} onOpenChange={onOpenChange} onEscape={onEscape} header={header} footer={footer}>
          {children}
        </ModalMainDrawer>
      )}
    </>
  );
}

function MainRail({ label, onOpen, footer, children }: { label: string; onOpen: () => void; footer?: ReactNode; children: ReactNode }) {
  return (
    <aside className="mo-editor-main-rail-frame mo-editor-main-rail-frame">
      <SiteNavigationRail
        label={label}
        menuLabel={t.library.openMenu}
        menuIcon="left_panel_open"
        expanded={false}
        onExpandedChange={onOpen}
        fabSlot={fabSlotRef}
        className="mo-editor-main-rail mo-editor-main-rail"
      >
        {children}
        {footer && <div className="mo-editor-main-footer">{footer}</div>}
      </SiteNavigationRail>
    </aside>
  );
}

function MainDrawerMenuButton({ onClick, header }: { onClick: () => void; header?: DrawerHeader }) {
  const close = <MenuButton label={t.library.closeMenu} open onClick={onClick} />;
  return (
    <>
      {typeof header === 'function' ? (
        header(close)
      ) : (
        <div className="mo-editor-main-drawer-back-row">
          {header}
          {close}
        </div>
      )}
      <SiteDivider kind="middle-inset" />
    </>
  );
}

function MainDrawerBody({ label, footer, children }: { label: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <nav aria-label={label} className="mo-editor-main-drawer-nav">
      <div>{children}</div>
      {footer && (
        <div className="mo-editor-main-footer">
          <SiteDivider kind="middle-inset" />
          {footer}
        </div>
      )}
    </nav>
  );
}

function StandardMainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  header,
  footer,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  header?: DrawerHeader;
  footer?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <aside className="mo-editor-main-drawer-frame">
      <SiteNavigationDrawer
        variant="standard"
        className="mo-editor-main-drawer-panel mo-editor-main-drawer-panel mo-editor-main-drawer-panel-full"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Escape' && onEscape?.()) e.preventDefault();
        }}
      >
        <MainDrawerMenuButton onClick={() => onOpenChange(false)} header={header} />
        <div data-fab-slot="" ref={fabSlotRef} />
        <MainDrawerBody label={label} footer={footer}>
          {children}
        </MainDrawerBody>
      </SiteNavigationDrawer>
    </aside>
  );
}

function ModalMainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  header,
  footer,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  header?: DrawerHeader;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const escaped = useRef(false);
  const down = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      siteFocusNavigationDrawerItem(el);
    } else if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={`${siteNavigationDrawerDialogClass} ${siteNavigationDrawerBleedClass} mo-editor-main-drawer`}
      onClose={() => onOpenChange(false)}
      onCancel={(e) => {
        if (escaped.current) e.preventDefault();
        escaped.current = false;
      }}
      onClick={(e) => {
        if (e.target === dialog.current || (e.target as Element).closest('a[href]')) onOpenChange(false);
      }}
      onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const from = down.current;
        down.current = null;
        if (from && swipeCloses(e.clientX - from.x, e.clientY - from.y, getComputedStyle(e.currentTarget).direction === 'rtl'))
          onOpenChange(false);
      }}
    >
      <SiteNavigationDrawer
        variant="modal"
        className="mo-editor-main-drawer-panel mo-editor-main-drawer-panel"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          escaped.current = false;
          if (e.key === 'Escape' && onEscape?.()) {
            escaped.current = true;
            e.preventDefault();
          }
        }}
      >
        <MainDrawerMenuButton onClick={() => onOpenChange(false)} header={header} />
        <MainDrawerBody label={label} footer={footer}>
          {children}
        </MainDrawerBody>
      </SiteNavigationDrawer>
    </dialog>
  );
}
