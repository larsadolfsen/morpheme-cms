import { useId } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationEntry, NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import NavigationRail, { NavigationRailHeadline, NavigationRailItem } from '@theme/ui/NavigationRail';

const newTab = (entry: NavigationEntry) => (entry.opensInNewTab ? { target: '_blank', rel: 'noopener' } : {});

const newTabIcon = (entry: NavigationEntry) => (entry.opensInNewTab ? 'open_in_new' : undefined);

const leaf = (entry: NavigationEntry) => (
  <ListItem
    key={entry.id}
    href={entry.url}
    headline={entry.name}
    leadingIcon={entry.icon}
    trailingIcon={newTabIcon(entry)}
    selected={entry.selected}
    {...newTab(entry)}
  />
);

const fold = (entry: NavigationEntry) => (
  <List key={entry.id} expand>
    <ListItem expand expandOpen={entry.within} headline={entry.name} leadingIcon={entry.icon}>
      <List>
        {entry.url && leaf(entry)}
        {entry.hasPart.map((part) => (part.hasPart.length ? fold(part) : leaf(part)))}
      </List>
    </ListItem>
  </List>
);

const destination = (entry: NavigationEntry) => (
  <NavigationRailItem
    key={entry.id}
    href={entry.url}
    icon={entry.icon}
    label={entry.name}
    selected={entry.selected}
    trailing={newTabIcon(entry)}
    {...newTab(entry)}
  />
);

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
        {entries.map((entry) => (entry.hasPart.length ? fold(entry) : destination(entry)))}
      </NavigationRail>
    </>
  );
}
