import { useId } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import NavigationRail, { NavigationRailHeadline, NavigationRailItem } from '@theme/ui/NavigationRail';

export default function NavigationSidebar({ view: { menu, side, entries } }: { view: NavigationSidebarView }) {
  const id = useId();
  const name = menu === 'mobile-menu' ? siteT.theme.mobileMenu : siteT.theme.mainMenu;
  const className = useInText();
  return (
    <>
      <div className={className}>
        <IconButton icon="menu" label={siteT.theme.openMenu} aria-expanded="false" aria-controls={id} data-navigation-rail-menu="" />
      </div>
      <NavigationRail
        id={id}
        label={name}
        menuLabel={siteT.theme.closeMenu}
        modality="modal"
        expandedBehavior="hide"
        side={side}
        header={<NavigationRailHeadline>{name}</NavigationRailHeadline>}
        className={className}
      >
        {entries.map((entry) => (
          <NavigationRailItem key={entry.url} href={entry.url} icon={entry.icon} label={entry.name} selected={entry.selected} />
        ))}
      </NavigationRail>
    </>
  );
}
