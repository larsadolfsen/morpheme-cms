import { useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { Svg } from '@morphemecms/cms/src/icon';
import type { NavigationEntry, NavigationLabels, NavigationNesting } from './navigationEntry';
import List, { ListItem } from '@theme/ui/List';
import { focusFirstRailItem } from '@theme/ui/navigationRailControl';
import { iconButtonClass } from '@theme/ui/IconButton';
import NavigationRail, {
  NavigationRailBack,
  NavigationRailHeadline,
  NavigationRailItem,
  NavigationRailSection,
  type NavigationRailSide,
} from '@theme/ui/NavigationRail';

const wideQuery = atLeast('expanded');
const subscribeWide = (notify: () => void) => {
  const list = matchMedia(wideQuery);
  list.addEventListener('change', notify);
  return () => list.removeEventListener('change', notify);
};
const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => matchMedia(wideQuery).matches,
    () => false,
  );

const drills = (entry: NavigationEntry, depth: number, nesting: NavigationNesting) =>
  !entry.section && !!entry.hasPart && depth === 0 && nesting === 'DrillDown';

export default function NavigationSidebar({
  label,
  labels,
  entries,
  nesting = 'DrillDown',
  menuLabel,
  side = 'leading',
  header,
  footer,
}: {
  label: string;
  labels: NavigationLabels;
  entries: NavigationEntry[];
  nesting?: NavigationNesting;
  menuLabel: string;
  side?: NavigationRailSide;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const nav = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const id = useId();
  const wide = useWide();
  const [menuOpen, setMenuOpen] = useState(false);
  const placeLevel = entries.find((entry) => drills(entry, 0, nesting) && (entry.selected || entry.within))?.id ?? null;
  const [level, setLevel] = useState<string | null>(placeLevel);
  const pendingFocus = useRef<string | null | undefined>(undefined);
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  useEffect(() => setLevel(placeLevel), [placeLevel]);
  useEffect(() => setMenuOpen(false), [wide]);
  const wasOpen = useRef(menuOpen);
  useEffect(() => {
    if (wasOpen.current && !menuOpen) opener.current?.focus();
    wasOpen.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === undefined || !nav.current) return;
    pendingFocus.current = undefined;
    if (pending === null) focusFirstRailItem(nav.current);
    else nav.current.querySelector<HTMLElement>(`[data-entry="${CSS.escape(pending)}"]`)?.focus();
  }, [level]);

  const drilled = entries.find((entry) => entry.id === level);
  const open = (entry: NavigationEntry) => {
    pendingFocus.current = null;
    setLevel(entry.id);
  };
  const back = () => {
    pendingFocus.current = level;
    setLevel(null);
  };
  const unfold = (entry: NavigationEntry) => folded[entry.id] ?? !!(entry.selected || entry.within);

  const destination = (entry: NavigationEntry) => (
    <NavigationRailItem
      key={entry.id}
      href={entry.url}
      icon={entry.icon ?? ''}
      label={entry.name}
      selected={entry.selected}
      trailingSupporting={entry.count ?? undefined}
      data-entry={entry.id}
    />
  );

  const leaf = (entry: NavigationEntry) => <ListItem key={entry.id} href={entry.url} headline={entry.name} selected={entry.selected} />;

  const fold = (entry: NavigationEntry) => {
    const shown = unfold(entry);
    return (
      <List key={entry.id} expand>
        <ListItem
          expand
          expandOpen={shown}
          expandToggle={{
            label: labels.fold(entry.name, shown),
            onToggle: () => setFolded((all) => ({ ...all, [entry.id]: !shown })),
            row: true,
          }}
          leadingIcon={entry.icon}
          headline={entry.name}
          data-entry={entry.id}
        >
          <List>
            {entry.url !== undefined && leaf(entry)}
            {entry.hasPart?.map((child) => (child.hasPart ? fold(child) : leaf(child)))}
          </List>
        </ListItem>
      </List>
    );
  };

  const listed = (list: NavigationEntry[], depth: number): ReactNode[] =>
    list.map((entry) =>
      entry.section ? (
        <NavigationRailSection key={entry.id} label={entry.name}>
          {listed(entry.hasPart ?? [], depth)}
        </NavigationRailSection>
      ) : drills(entry, depth, nesting) ? (
        <NavigationRailItem
          key={entry.id}
          icon={entry.icon ?? ''}
          label={entry.name}
          selected={entry.selected || entry.within}
          trailing="keyboard_arrow_right"
          onClick={() => open(entry)}
          data-entry={entry.id}
        />
      ) : entry.hasPart ? (
        fold(entry)
      ) : (
        destination(entry)
      ),
    );

  const inLevel = !!drilled;
  const menuButton = (
    <button
      ref={opener}
      type="button"
      className={iconButtonClass('standard')}
      aria-label={menuLabel}
      aria-expanded={menuOpen}
      aria-controls={id}
      hidden={menuOpen}
      onClick={() => setMenuOpen(true)}
    >
      <Svg name="menu" size={24} />
    </button>
  );
  return (
    <>
      {side === 'leading' && menuButton}
      <NavigationRail
        id={id}
        ref={nav}
        label={label}
        menuLabel={menuLabel}
        expanded={menuOpen}
        expandedBehavior="hide"
        side={side}
        modality={wide ? 'standard' : 'modal'}
        onExpandedChange={setMenuOpen}
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (!wide && (event.target as Element).closest('a[href]')) setMenuOpen(false);
        }}
        header={
          inLevel ? (
            <>
              <NavigationRailBack label={labels.back(drilled.name)} onClick={back} />
              <NavigationRailHeadline href={drilled.url}>{drilled.name}</NavigationRailHeadline>
            </>
          ) : (
            header
          )
        }
        onKeyDown={(event) => {
          if (event.key === 'Escape' && inLevel) {
            event.preventDefault();
            back();
          }
        }}
      >
        {inLevel ? listed(drilled.hasPart ?? [], 1) : listed(entries, 0)}
        {!inLevel && footer}
      </NavigationRail>
      {side === 'trailing' && menuButton}
    </>
  );
}
