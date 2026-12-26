import { useId, type CSSProperties } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { Svg } from '@morphemecms/cms/src/icon';
import type { MenuTabsView } from '@morphemecms/cms/src/standard/menutabs/view';
import { useInText, useOnSite } from '@morphemecms/cms/src/standard/view';
import IconButton from '@theme/ui/IconButton';
import { anchorOf, Menu, MenuItem } from '@theme/ui/Menu';
import { Tab, Tabs } from '@theme/ui/Tabs';

type Page = MenuTabsView['tabs'][number];

const newTabProps = (newTab: boolean) => (newTab ? { target: '_blank', rel: 'noopener' } : {});

const items = (pages: Page[]) =>
  pages.map(({ href, text, selected, newTab, pages: below }, i) => (
    <MenuItem
      key={i}
      href={href}
      selected={selected}
      trailingIcon={newTab ? 'open_in_new' : undefined}
      submenu={below.length ? items(below) : undefined}
      submenuLabel={siteT.theme.subpagesOf(text)}
      {...newTabProps(newTab)}
    >
      {text}
    </MenuItem>
  ));

export default function MenuTabs({ view: { name, dropDownsFrom, tabs } }: { view: MenuTabsView }) {
  const id = useId();
  const onSite = useOnSite();
  return (
    <nav
      className={useInText('mo-block-menutabs')}
      aria-label={name ?? siteT.theme.mainMenu}
      data-drop-downs-from={onSite ? dropDownsFrom : undefined}
    >
      <Tabs kind="primary">
        {tabs.map(({ href, text, selected, newTab, pages }, i) => {
          const list = `${id}-${i}`;
          const opener = { popoverTarget: list, style: { anchorName: anchorOf(list) } as CSSProperties };
          return (
            <Tab
              key={i}
              href={href}
              selected={selected}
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
