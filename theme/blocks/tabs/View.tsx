import { useId, type CSSProperties } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { Svg } from '@morphemecms/cms/src/icon';
import type { TabsView, TabView } from '@morphemecms/cms/src/standard/tabs/view';
import { useInText, useOnSite } from '@morphemecms/cms/src/standard/view';
import IconButton from '@theme/ui/IconButton';
import { anchorOf, Menu, MenuItem } from '@theme/ui/Menu';
import { Tab, Tabs } from '@theme/ui/Tabs';

const newTabProps = (newTab: boolean) => (newTab ? { target: '_blank', rel: 'noopener' } : {});

const items = (pages: TabView[]) =>
  pages.map(({ href, text, icon, selected, newTab, pages: below }, i) => (
    <MenuItem
      key={i}
      href={href}
      selected={selected}
      icon={icon}
      trailingIcon={newTab ? 'open_in_new' : undefined}
      submenu={below.length ? items(below) : undefined}
      submenuLabel={siteT.theme.subpagesOf(text)}
      {...newTabProps(newTab)}
    >
      {text}
    </MenuItem>
  ));

export default function TabsBlock({ view: { kind, menu, tabs }, headingId }: { view: TabsView; headingId?: string }) {
  const id = useId();
  const onSite = useOnSite();
  return (
    <nav
      className={useInText('mo-block-tabs')}
      aria-label={menu && (menu.name ?? siteT.theme.mainMenu)}
      aria-labelledby={menu ? undefined : headingId}
      data-submenus-off={(onSite && tabs.some(({ pages }) => pages.length) && menu?.submenusOff.join(' ')) || undefined}
    >
      <Tabs kind={kind}>
        {tabs.map(({ href, text, icon, selected, newTab, pages }, i) => {
          const list = `${id}-${i}`;
          const opener = { popoverTarget: list, style: { anchorName: anchorOf(list) } as CSSProperties };
          return (
            <Tab
              key={i}
              href={href}
              selected={selected}
              icon={icon}
              {...(href === undefined ? opener : newTabProps(newTab))}
              after={
                pages.length > 0 && (
                  <>
                    {href !== undefined && <IconButton icon="keyboard_arrow_down" label={siteT.theme.subpagesOf(text)} {...opener} />}
                    <Menu
                      id={list}
                      popover="auto"
                      className="mo-dropdown-menu__menu"
                      style={{ positionAnchor: anchorOf(list) } as CSSProperties}
                    >
                      {items(pages)}
                    </Menu>
                  </>
                )
              }
            >
              {text}
              {href === undefined && <Svg name="keyboard_arrow_down" size={20} />}
              {href !== undefined && newTab && <Svg name="open_in_new" size={20} />}
            </Tab>
          );
        })}
      </Tabs>
    </nav>
  );
}
