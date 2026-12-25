import { useId } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationEntry, NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import NavigationRail, { NavigationRailHeadline, NavigationRailItem } from '@theme/ui/NavigationRail';

const item = (entry: NavigationEntry) =>
  entry.hasPart.length ? (
    <NavigationRailItem
      key={entry.id}
      icon={entry.icon}
      label={entry.name}
      selected={entry.within}
      opens={entry.id}
      aria-label={siteT.theme.withSubpages(entry.name)}
    />
  ) : (
    <NavigationRailItem
      key={entry.id}
      href={entry.url}
      icon={entry.icon}
      label={entry.name}
      selected={entry.selected}
      newTab={entry.newTab}
    />
  );

type Level = { entry: NavigationEntry; parent?: NavigationEntry };

const levelsOf = (entries: NavigationEntry[], parent?: NavigationEntry): Level[] =>
  entries.filter((entry) => entry.hasPart.length).flatMap((entry) => [{ entry, parent }, ...levelsOf(entry.hasPart, entry)]);

export default function NavigationSidebar({ view: { menu, side, entries } }: { view: NavigationSidebarView }) {
  const id = useId();
  const name = menu === 'mobile-menu' ? siteT.theme.mobileMenu : siteT.theme.mainMenu;
  const className = useInText();
  const buttonClassName = useInText(side === 'trailing' && 'mo-row mo-row-end');
  const levels = levelsOf(entries);
  return (
    <>
      <div className={buttonClassName}>
        <IconButton icon="menu" label={siteT.theme.openMenu} aria-expanded="false" aria-controls={id} data-navigation-rail-menu="" />
      </div>
      <NavigationRail
        id={id}
        label={name}
        menuLabel={siteT.theme.closeMenu}
        modality="adaptive"
        expandedBehavior="hide"
        side={side}
        header={<NavigationRailHeadline>{name}</NavigationRailHeadline>}
        levels={levels.map(({ entry, parent }) => ({
          id: entry.id,
          headline: entry.name,
          href: entry.url,
          backLabel: siteT.common.backTo(parent?.name ?? name),
          items: entry.hasPart.map(item),
        }))}
        level={levels.findLast(({ entry }) => entry.within)?.entry.id}
        className={className}
      >
        {entries.map(item)}
      </NavigationRail>
    </>
  );
}
