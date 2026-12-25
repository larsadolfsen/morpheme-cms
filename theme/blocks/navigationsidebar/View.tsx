import { useId } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import NavigationRail, { NavigationRailHeadline, NavigationRailItem } from '@theme/ui/NavigationRail';

export default function NavigationSidebar({ view: { name, side, entries } }: { view: NavigationSidebarView }) {
  const id = useId();
  const menu = name === 'mobile-menu' ? siteT.theme.mobileMenu : siteT.theme.mainMenu;
  const className = useInText();
  return (
    <>
      <div className={className}>
        <IconButton icon="menu" label={siteT.theme.openMenu} aria-expanded="false" aria-controls={id} data-navigation-rail-menu="" />
      </div>
      <NavigationRail
        id={id}
        label={menu}
        menuLabel={siteT.theme.closeMenu}
        modality="modal"
        expandedBehavior="hide"
        side={side}
        header={<NavigationRailHeadline>{menu}</NavigationRailHeadline>}
        className={className}
      >
        {entries.map(({ name, url, icon, selected }) => (
          <NavigationRailItem key={url} href={url} icon={icon} label={name} selected={selected} />
        ))}
      </NavigationRail>
    </>
  );
}
