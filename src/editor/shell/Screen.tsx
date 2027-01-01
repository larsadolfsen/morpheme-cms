import { useContext, useEffect, useId, useLayoutEffect, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../../i18n';
import { MenuButton } from '../components/MenuButton';
import { useAtLeast } from '../hooks/useAtLeast';
import { useMenuLayout } from '../hooks/useMenuLayout';
import type { TabChoice } from '../components/TabChoice';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import { ScreenAppBar } from './ScreenAppBar';
import type { AppBarProgress, AppBarScrollBehavior } from '@theme/ui/AppBar';
import { SearchBarButton } from '@theme/ui/Search';
import { Tab, TabPanel, Tabs } from '@theme/ui/Tabs';
import { up } from './nav';
import { moveTab, tabArrived, tabKeys } from './transitions';
import EditorFooter from './EditorFooter';
import { useMenuOpen } from './menuOpen';
import { useFocus } from '../hooks/focus';
import { unseen, useNotifications } from '../data/notifications/notificationData';
import { openNotifications, useNotificationsOpen } from './notificationsOpen';
import { openPalette, usePaletteOpen } from './paletteOpen';
import { ariaShortcut, shortcutText } from './shortcuts';
import { SiteLogoLink } from './SiteLogoLink';
import { ScreenHidden } from './screenHidden';
import { announce } from '../../../lib/announce';
import { useTopBarSlot } from './topBarSlot';
import { safeHref } from '../../../lib/safe-url.mjs';
import { pageTitle } from '../../../lib/pageTitle.mjs';
import { siteName } from '@site/editor';
import { Icon } from '../../icon';
import { useBuildState } from '../data/save/buildState';

export type Back = { href: string; label: string; guard?: (go: () => void) => void };

type Props<T extends string> = {
  title: string;
  back?: Back;
  status?: ReactNode;
  actions?: ReactNode;
  selection?: ReactNode;
  pageActions?: ReactNode;
  drawer?: ReactNode;
  tabs?: TabChoice<T>;
  home?: boolean;
  wide?: boolean;
  panel?: boolean;
  full?: boolean;
  progress?: AppBarProgress;
  appBar?: AppBarScrollBehavior;
  children: ReactNode;
};

export function WebsiteLink() {
  const openWindow = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const site = window.open(e.currentTarget.href, '_blank', `popup,width=${screen.availWidth},height=${screen.availHeight}`);
    if (!site) return;
    site.opener = null;
    e.preventDefault();
  };
  return (
    <Tooltip text={t.library.openWebsite}>
      <IconButton href="/" target="_blank" rel="noopener" onClick={openWindow} icon="open_in_new" label={t.library.openWebsite} />
    </Tooltip>
  );
}

export function NotificationsButton({ className = '' }: { className?: string }) {
  const count = unseen(useNotifications());
  const open = useNotificationsOpen();
  const phone = !useAtLeast('medium');
  return (
    <Tooltip text={count ? t.library.notificationsNew(count) : t.library.notifications}>
      <IconButton
        icon="notifications"
        label={count ? t.library.notificationsNew(count) : t.library.notifications}
        aria-haspopup={phone ? undefined : 'dialog'}
        aria-expanded={phone ? undefined : open}
        badge={count > 0}
        className={className}
        onClick={() => (phone ? (location.hash = 'notifications') : openNotifications())}
      />
    </Tooltip>
  );
}

export function SearchButton({ className = '' }: { className?: string }) {
  const open = usePaletteOpen();
  return (
    <Tooltip text={`${t.palette.open}  ${shortcutText('Mod+K')}`}>
      <IconButton
        icon="search"
        label={t.palette.open}
        aria-keyshortcuts={ariaShortcut('Mod+K')}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={className}
        data-keeps-block=""
        onMouseDown={(e: MouseEvent) => e.preventDefault()}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          e.currentTarget.focus({ preventScroll: true });
          openPalette();
        }}
      />
    </Tooltip>
  );
}

export function PaletteBar({ className = '' }: { className?: string }) {
  const open = usePaletteOpen();
  return (
    <SearchBarButton
      label={t.palette.label}
      className={`mo-editor-palette-bar ${className}`}
      aria-expanded={open}
      aria-keyshortcuts={ariaShortcut('Mod+K')}
      data-search-bar-button=""
      data-keeps-block=""
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.focus({ preventScroll: true });
        openPalette();
      }}
    />
  );
}

let arrived = false;

export default function Screen<T extends string>({
  title,
  back,
  status,
  actions,
  selection,
  pageActions,
  drawer,
  tabs,
  home = false,
  panel = false,
  full = false,
  progress,
  appBar,
  children,
}: Props<T>) {
  const id = useId();
  useLayoutEffect(tabArrived, [tabs?.value]);
  const kind = tabs?.kind ?? 'primary';
  const values = tabs?.options.map((o) => o.value) ?? [];
  const changeTab = (to: T) => tabs && moveTab(values, tabs.value, to, tabs.onChange);
  const menu = useMenuOpen();
  const focus = useFocus();
  const { menuButtonInTopBar } = useMenuLayout();
  const width = panel ? 'mo-editor-column mo-editor-screen-panel' : 'mo-editor-column';
  const leave = (go?: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!go && !back?.guard) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href')!;
    const way = go ?? (() => (location.hash = href));
    if (back?.guard) back.guard(way);
    else way();
  };
  const slot = useTopBarSlot();
  useEffect(() => {
    if (home) return;
    const at = document.activeElement;
    if (!at || at === document.body || at.matches('a[href]')) {
      const titles = [...document.querySelectorAll<HTMLElement>('[data-screen-title]')];
      titles.find((el) => el.getClientRects().length > 0 && !el.closest('[inert]'))?.focus({ preventScroll: true });
    }
  }, [home, slot]);
  const hidden = useContext(ScreenHidden);
  useEffect(() => {
    if (hidden) return;
    if (!arrived) {
      arrived = true;
      return;
    }
    const timer = setTimeout(() => {
      if (!document.activeElement?.matches('[data-screen-title]')) announce(title);
    }, 200);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!hidden) document.title = pageTitle(title, siteName);
  }, [title, hidden]);
  const publishing = useBuildState() === 'updating';
  const crumbs = back && back.href !== '#' && !focus ? [back] : [];
  const searchBar = home && !selection;
  const bar = (
    <ScreenAppBar scrollBehavior={appBar} progress={progress ?? (publishing ? { label: t.app.buildProgress.label } : undefined)}>
      <div className={`mo-editor-screen-bar ${home ? 'mo-editor-screen-bar-home' : 'mo-editor-screen-bar-sub'}`}>
        {menuButtonInTopBar && !back && !focus && (
          <MenuButton
            label={menu.open ? t.library.closeMenu : t.library.openMenu}
            open={menu.open}
            onClick={menu.toggle}
            className="mo-keep"
          />
        )}
        {!full && !searchBar && (
          <SiteLogoLink onClick={leave()} className={home ? 'mo-editor-screen-show-medium' : 'mo-editor-screen-show-expanded'} />
        )}
        {back && (
          <Tooltip text={t.common.backTo(back.label)} className={full || focus ? '' : 'mo-editor-screen-narrow-only'}>
            <IconButton
              icon="arrow_back"
              label={t.common.backTo(back.label)}
              href={safeHref(back.href)}
              onClick={leave(() => up(back.href))}
            />
          </Tooltip>
        )}
        <div
          className={`mo-editor-screen-title ${searchBar ? 'mo-editor-screen-title-search' : `${home ? 'mo-editor-screen-title-home' : 'mo-editor-screen-title-sub'} ${full ? '' : 'mo-editor-screen-narrow-only'}`}`}
        >
          <h1 tabIndex={-1} data-screen-title="" className="mo-truncate mo-typescale-title-large">
            {title}
          </h1>
          {status && (
            <p data-subtitle className="mo-truncate mo-typescale-label-medium mo-editor-screen-status">
              {status}
            </p>
          )}
        </div>
        {searchBar ? (
          <PaletteBar className="mo-editor-palette-bar-wide" />
        ) : (
          <>
            {!full && <div className="mo-editor-screen-bar-gap" />}
            {!selection && !full && <SearchButton />}
          </>
        )}
        <div className="mo-row mo-row-end mo-keep mo-editor-screen-bar-actions">
          {selection ?? (
            <>
              {pageActions && <div className="mo-row mo-editor-screen-bar-page-actions">{pageActions}</div>}
              {actions}
            </>
          )}
        </div>
        {!selection && !full && <NotificationsButton />}
        {!selection && home && <WebsiteLink />}
        {!selection && drawer}
      </div>
      {tabs && (
        <div className="mo-editor-bar-tabs">
          <div className={`mo-editor-screen-tabs ${width}`}>
            <Tabs kind={kind} scrollable={false} label={tabs.label} onKeyDown={tabKeys(values, tabs.value, changeTab)}>
              {tabs.options.map(({ value, label, icon: Glyph }) => (
                <Tab
                  key={value}
                  id={`${id}-tab-${value}`}
                  data-tab={value}
                  selected={value === tabs.value}
                  icon={Glyph && kind === 'primary' ? <Glyph /> : undefined}
                  onClick={() => changeTab(value)}
                >
                  <span className="mo-truncate">{label}</span>
                </Tab>
              ))}
            </Tabs>
          </div>
        </div>
      )}
    </ScreenAppBar>
  );
  if (hidden) return <div hidden>{children}</div>;
  if (full)
    return (
      <div data-full-page className="mo-editor-screen-full-page">
        {slot ? createPortal(bar, slot) : bar}
        <main id="main-content" className="mo-editor-screen-full mo-editor-screen-full-main">
          <div
            {...(tabs && { role: 'tabpanel', id: `${id}-panel`, 'aria-labelledby': `${id}-tab-${tabs.value}` })}
            className="mo-editor-screen-full-main"
          >
            {children}
          </div>
        </main>
      </div>
    );
  return (
    <div className={`mo-editor-screen-frame ${slot ? 'mo-editor-screen-frame-slot' : 'mo-editor-screen-frame-page'}`}>
      {slot ? createPortal(bar, slot) : bar}
      <div className="mo-editor-screen-row">
        <main id="main-content" className={`mo-editor-screen mo-editor-screen-main ${width}`}>
          <div className={`mo-editor-screen-heading ${searchBar ? 'mo-editor-screen-heading-shown' : 'mo-editor-screen-show-expanded'}`}>
            {crumbs.length > 0 && (
              <nav aria-label={t.library.breadcrumbs} className="mo-row mo-keep mo-editor-screen-breadcrumbs">
                {crumbs.map((c) => (
                  <span key={c.href} className="mo-row">
                    <a
                      href={safeHref(c.href)}
                      onClick={leave()}
                      aria-label={t.common.backTo(c.label)}
                      className="mo-truncate mo-editor-screen-crumb"
                    >
                      {c.label}
                    </a>
                    <Icon name="keyboard_arrow_right" size={18} className="mo-keep" />
                  </span>
                ))}
              </nav>
            )}
            <h1
              tabIndex={-1}
              data-screen-title=""
              className={searchBar ? 'mo-truncate mo-typescale-title-large' : 'mo-truncate mo-editor-screen-title-plain'}
            >
              {title}
            </h1>
            {status && (
              <p data-subtitle={searchBar ? '' : undefined} className="mo-keep mo-editor-screen-status-line">
                {status}
              </p>
            )}
            {pageActions && <div className="mo-row mo-keep mo-editor-screen-title-actions">{pageActions}</div>}
          </div>
          <div className="mo-editor-screen-content">
            {tabs ? (
              <TabPanel id={id} value={tabs.value}>
                {children}
              </TabPanel>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
      <EditorFooter />
    </div>
  );
}
