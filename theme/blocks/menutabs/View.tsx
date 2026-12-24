import { useId, type CSSProperties } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { MenuTabsView } from '@morphemecms/cms/src/standard/menutabs/view';
import { useInText, useOnSite } from '@morphemecms/cms/src/standard/view';
import IconButton from '@theme/ui/IconButton';
import { anchorOf, Menu, MenuItem } from '@theme/ui/Menu';
import { Tab, Tabs } from '@theme/ui/Tabs';

export default function MenuTabs({ view: { menu, dropDownsFrom, tabs } }: { view: MenuTabsView }) {
  const id = useId();
  const hiddenUntilWide = useOnSite() && dropDownsFrom !== 'compact';
  return (
    <nav
      className={useInText('mo-block-menutabs')}
      aria-label={menu === 'mobile-menu' ? siteT.theme.mobileMenu : siteT.theme.mainMenu}
      data-drop-downs-from={dropDownsFrom}
    >
      <Tabs kind="primary">
        {tabs.map(({ href, text, selected, pages }, i) => {
          const list = `${id}-${i}`;
          return (
            <Tab
              key={i}
              href={href}
              selected={selected}
              after={
                pages.length > 0 && (
                  <>
                    <IconButton
                      icon="keyboard_arrow_down"
                      label={siteT.theme.subpagesOf(text)}
                      popoverTarget={list}
                      hidden={hiddenUntilWide}
                      style={{ anchorName: anchorOf(list) } as CSSProperties}
                    />
                    <Menu
                      id={list}
                      popover="auto"
                      className="mo-dropdown-menu__menu"
                      style={{ positionAnchor: anchorOf(list) } as CSSProperties}
                    >
                      {pages.map((page, at) => (
                        <MenuItem key={at} href={page.href} selected={page.selected}>
                          {page.text}
                        </MenuItem>
                      ))}
                    </Menu>
                  </>
                )
              }
            >
              {text}
            </Tab>
          );
        })}
      </Tabs>
    </nav>
  );
}
