import { Fragment, useId } from 'react';
import { siteT } from '@morphemecms/cms/src/i18n';
import { Svg } from '@morphemecms/cms/src/icon';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NavigationEntry, NavigationSidebarView } from '@morphemecms/cms/src/standard/navigationsidebar/view';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import NavigationRail, {
  NavigationRailBack,
  NavigationRailHeadline,
  NavigationRailItem,
  type NavigationRailSide,
} from '@theme/ui/NavigationRail';

const headerId = (side: NavigationRailSide) => `navigation-sidebar-${side}`;

export function NavigationSidebarButton({ side, controls = headerId(side) }: { side: NavigationRailSide; controls?: string }) {
  return <IconButton icon="menu" label={siteT.theme.openMenu} aria-expanded="false" aria-controls={controls} data-sidebar-button="" />;
}

export function NavigationSidebarButtons({ side, parts }: { side: NavigationRailSide; parts: { from?: string; until?: string }[] }) {
  return parts.map(({ from, until }) => (
    <div key={from ?? 'compact'} data-part data-from={from} data-until={until}>
      <NavigationSidebarButton side={side} />
    </div>
  ));
}

const newTab = (entry: NavigationEntry) => (entry.opensInNewTab ? { target: '_blank', rel: 'noopener' } : {});

const newTabIcon = (entry: NavigationEntry) => (entry.opensInNewTab ? 'open_in_new' : undefined);

type Level = { entry: NavigationEntry; parent?: NavigationEntry };

const levelsOf = (entries: NavigationEntry[], parent?: NavigationEntry): Level[] =>
  entries.filter((entry) => entry.hasPart.length).flatMap((entry) => [{ entry, parent }, ...levelsOf(entry.hasPart, entry)]);

export default function NavigationSidebar({ view: { name, side, nesting, opener, kept, entries } }: { view: NavigationSidebarView }) {
  const own = useId();
  const id = kept ? headerId(side) : own;
  const menu = name === 'mobile-menu' ? siteT.theme.mobileMenu : siteT.theme.mainMenu;
  const levels = nesting === 'DrillDown' ? levelsOf(entries) : [];
  const current = levels.findLast(({ entry }) => entry.within)?.entry.id ?? '';
  const className = useInText('mo-block-navigationsidebar', side === 'trailing' && 'mo-block-navigationsidebar--trailing');
  const at = (id: string) => ({ 'data-level': id, hidden: id !== current });

  const destination = (entry: NavigationEntry, level: string) =>
    nesting === 'DrillDown' && entry.hasPart.length ? (
      <NavigationRailItem
        key={entry.id}
        icon={entry.icon || 'help'}
        label={entry.name}
        selected={entry.within}
        trailing="keyboard_arrow_right"
        aria-label={siteT.theme.withSubpages(entry.name)}
        data-opens={entry.id}
        {...at(level)}
      />
    ) : (
      <NavigationRailItem
        key={entry.id}
        href={entry.url}
        icon={entry.icon || 'help'}
        label={entry.name}
        selected={entry.selected}
        trailing={newTabIcon(entry)}
        {...newTab(entry)}
        {...at(level)}
      />
    );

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

  const fold = (entry: NavigationEntry) =>
    entry.hasPart.length ? (
      <List key={entry.id} expand>
        <ListItem expand expandOpen={entry.within} headline={entry.name} leadingIcon={entry.icon}>
          <List>
            {entry.url && leaf(entry)}
            {entry.hasPart.map((part) => (part.hasPart.length ? fold(part) : leaf(part)))}
          </List>
        </ListItem>
      </List>
    ) : (
      destination(entry, '')
    );

  return (
    <>
      {opener && (
        <div>
          <NavigationSidebarButton side={side} controls={id} />
        </div>
      )}
      <div id={id} className={className} data-kept={kept ? '' : undefined} popover="manual" role="dialog" aria-label={menu}>
        <div className="mo-block-navigationsidebar__scroller">
          <div className="mo-block-navigationsidebar__sheet">
            <NavigationRail
              label={menu}
              menuLabel={siteT.theme.closeMenu}
              side={side}
              expanded
              onExpandedChange={() => {}}
              header={
                <>
                  <span className="mo-nav-rail__headline" {...at('')}>
                    {menu}
                  </span>
                  {levels.map(({ entry, parent }) => (
                    <Fragment key={entry.id}>
                      <NavigationRailBack label={siteT.theme.backTo(parent?.name ?? menu)} data-back={parent?.id ?? ''} {...at(entry.id)} />
                      <NavigationRailHeadline href={entry.url} {...at(entry.id)}>
                        {entry.name}
                      </NavigationRailHeadline>
                    </Fragment>
                  ))}
                </>
              }
            >
              {nesting === 'FoldOut' ? entries.map(fold) : entries.map((entry) => destination(entry, ''))}
              {levels.flatMap((level) => level.entry.hasPart.map((part) => destination(part, level.entry.id)))}
            </NavigationRail>
          </div>
        </div>
      </div>
    </>
  );
}
