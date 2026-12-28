import { useId } from 'react';
import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { siteT } from '@morphemecms/cms/src/i18n';
import { Link, useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationEntry, NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import NavigationRail, { NavigationRailHeadline, NavigationRailItem } from '@theme/ui/NavigationRail';

const pageItem = (entry: NavigationEntry) => (
  <NavigationRailItem
    key={entry.id}
    href={entry.url}
    icon={entry.icon}
    label={entry.name}
    selected={entry.selected}
    newTab={entry.newTab}
  />
);

const levelItem = (entry: NavigationEntry) =>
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
    pageItem(entry)
  );

const linkProps = ({ url, selected, newTab }: NavigationEntry) => ({
  href: url,
  'aria-current': selected ? ('page' as const) : undefined,
  ...(newTab ? { target: '_blank', rel: 'noopener' } : {}),
});

const subPage = (entry: NavigationEntry) =>
  entry.hasPart.length ? (
    fold(entry)
  ) : (
    <ListItem
      key={entry.id}
      leadingIcon={entry.icon}
      headline={entry.name}
      selected={entry.selected}
      trailingIcon={entry.newTab ? 'open_in_new' : undefined}
      {...linkProps(entry)}
    />
  );

const fold = (entry: NavigationEntry) => (
  <ListItem
    key={entry.id}
    expand
    expandOpen={entry.hasPart.some((part) => part.within)}
    expandToggle={{ label: siteT.theme.subpagesOf(entry.name), row: true }}
    expandProps={{ 'data-navigation-rail-fold': entry.id }}
    leadingIcon={entry.icon}
    headline={
      entry.url ? (
        <Link {...linkProps(entry)} href={entry.url}>
          {entry.name}
        </Link>
      ) : (
        entry.name
      )
    }
    selected={entry.selected}
    trailingIcon={entry.newTab ? 'open_in_new' : undefined}
  >
    <List>{entry.hasPart.map(subPage)}</List>
  </ListItem>
);

const foldItem = (entry: NavigationEntry) =>
  entry.hasPart.length ? (
    <List key={entry.id} expand>
      {fold(entry)}
    </List>
  ) : (
    pageItem(entry)
  );

type Level = { entry: NavigationEntry; parent?: NavigationEntry };

const levelsOf = (entries: NavigationEntry[], parent?: NavigationEntry): Level[] =>
  entries.filter((entry) => entry.hasPart.length).flatMap((entry) => [{ entry, parent }, ...levelsOf(entry.hasPart, entry)]);

export default function NavigationSidebar({
  view: { name = siteT.theme.mainMenu, side, foldOut, entries },
}: {
  view: NavigationSidebarView;
}) {
  const id = useId();
  const className = useInText();
  const buttonClassName = useInText(side === 'trailing' && 'mo-row mo-row-end');
  const levels = levelsOf(entries);
  const folds = levels.length > 0 && foldOut.length > 0;
  const foldsOnly = folds && foldOut.length === Object.keys(BREAKPOINTS).length;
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
        levels={(foldsOnly ? [] : levels).map(({ entry, parent }) => ({
          id: entry.id,
          headline: entry.name,
          href: entry.url,
          backLabel: siteT.common.backTo(parent?.name ?? name),
          items: entry.hasPart.map(levelItem),
        }))}
        level={foldsOnly ? undefined : levels.findLast(({ entry }) => entry.within)?.entry.id}
        foldOut={folds && !foldsOnly ? { sizes: foldOut, items: entries.map(foldItem) } : undefined}
        className={className}
      >
        {entries.map(foldsOnly ? foldItem : levelItem)}
      </NavigationRail>
    </>
  );
}
