import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import type { IconRef } from '@morphemecms/cms/src/icon';
import List, { ListItem } from '@theme/ui/List';
import NavigationRail, {
  NavigationRailBack,
  NavigationRailHeadline,
  NavigationRailItem,
  NavigationRailSection,
  type NavigationRailExpandedBehavior,
  type NavigationRailModality,
} from '@theme/ui/NavigationRail';

export type NavigationRailEntry = {
  id: string;
  name: string;
  icon?: IconRef;
  url?: string;
  selected?: boolean;
  within?: boolean;
  count?: number | null;
  section?: boolean;
  hasPart?: NavigationRailEntry[];
};

export type NavigationRailNesting = 'DrillDown' | 'FoldOut';

export type NavigationRailLabels = {
  back: (name: string) => string;
  fold: (name: string, open: boolean) => string;
};

type Focus = { on: 'list' } | { on: 'entry'; id: string };

const forEntry = (id: string) => ({ 'data-entry': id });

const drills = (entry: NavigationRailEntry, depth: number, nesting: NavigationRailNesting) =>
  !entry.section && !!entry.hasPart && depth === 0 && nesting === 'DrillDown';

export default function NavigationRailBlock({
  label,
  labels,
  entries,
  nesting = 'DrillDown',
  expanded = true,
  modality = 'standard',
  expandedBehavior = 'collapse',
  menuLabel,
  menuIcon,
  onExpandedChange,
  header,
  footer,
  fabSlot,
  className,
}: {
  label: string;
  labels: NavigationRailLabels;
  entries: NavigationRailEntry[];
  nesting?: NavigationRailNesting;
  expanded?: boolean;
  modality?: NavigationRailModality;
  expandedBehavior?: NavigationRailExpandedBehavior;
  menuLabel?: string;
  menuIcon?: string;
  onExpandedChange?: (expanded: boolean) => void;
  header?: ReactNode;
  footer?: ReactNode;
  fabSlot?: Ref<HTMLDivElement>;
  className?: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const placeLevel = entries.find((entry) => drills(entry, 0, nesting) && (entry.selected || entry.within))?.id ?? null;
  const [level, setLevel] = useState<string | null>(placeLevel);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const asked = useRef<string | null>(null);

  useEffect(() => {
    setLevel(asked.current ?? placeLevel);
    asked.current = null;
  }, [placeLevel, expanded]);

  useEffect(() => {
    if (!focus || !nav.current) return;
    const root = nav.current;
    const target =
      focus.on === 'entry'
        ? root.querySelector<HTMLElement>(`[data-entry="${CSS.escape(focus.id)}"]`)
        : root.querySelector<HTMLElement>('.mo-nav-rail__items a, .mo-nav-rail__items button');
    target?.focus();
    setFocus(null);
  }, [focus, level]);

  const drilled = entries.find((entry) => entry.id === level);
  const open = (entry: NavigationRailEntry) => {
    setLevel(entry.id);
    setFocus({ on: 'list' });
  };
  const back = () => {
    if (level) setFocus({ on: 'entry', id: level });
    setLevel(null);
  };
  const unfold = (entry: NavigationRailEntry) => folded[entry.id] ?? !!(entry.selected || entry.within);

  const destination = (entry: NavigationRailEntry) => (
    <NavigationRailItem
      key={entry.id}
      href={entry.url}
      icon={entry.icon ?? ''}
      label={entry.name}
      selected={entry.selected}
      trailingSupporting={entry.count ?? undefined}
      {...forEntry(entry.id)}
    />
  );

  const collapsedItems = (list: NavigationRailEntry[]): ReactNode[] =>
    list.flatMap((entry) =>
      entry.section && entry.hasPart ? (
        collapsedItems(entry.hasPart)
      ) : entry.hasPart && !(nesting === 'FoldOut' && entry.url !== undefined) ? (
        <NavigationRailItem
          key={entry.id}
          icon={entry.icon ?? ''}
          label={entry.name}
          selected={entry.selected || entry.within}
          onClick={() => {
            asked.current = drills(entry, 0, nesting) ? entry.id : null;
            onExpandedChange?.(true);
          }}
          {...forEntry(entry.id)}
        />
      ) : (
        destination(entry)
      ),
    );

  const fold = (entry: NavigationRailEntry) => {
    const shown = unfold(entry);
    return (
      <List key={entry.id} expand>
        <ListItem
          expand
          expandOpen={shown}
          expandToggle={{ label: labels.fold(entry.name, shown), onToggle: () => setFolded({ ...folded, [entry.id]: !shown }), row: true }}
          leadingIcon={entry.icon}
          headline={entry.name}
          {...forEntry(entry.id)}
        >
          <List>
            {entry.url !== undefined && <ListItem href={entry.url} headline={entry.name} selected={entry.selected} />}
            {entry.hasPart?.map((child) =>
              child.hasPart ? fold(child) : <ListItem key={child.id} href={child.url} headline={child.name} selected={child.selected} />,
            )}
          </List>
        </ListItem>
      </List>
    );
  };

  const listed = (list: NavigationRailEntry[], depth: number): ReactNode[] =>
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
          {...forEntry(entry.id)}
        />
      ) : entry.hasPart ? (
        fold(entry)
      ) : (
        destination(entry)
      ),
    );

  const inLevel = expanded && drilled;
  return (
    <NavigationRail
      ref={nav}
      label={label}
      menuLabel={menuLabel}
      menuIcon={menuIcon}
      expanded={expanded}
      modality={modality}
      expandedBehavior={expandedBehavior}
      onExpandedChange={onExpandedChange}
      fabSlot={fabSlot}
      className={className}
      header={
        inLevel ? (
          <>
            <NavigationRailBack label={labels.back(drilled.name)} onClick={back} />
            <NavigationRailHeadline href={drilled.url}>{drilled.name}</NavigationRailHeadline>
          </>
        ) : expanded ? (
          header
        ) : undefined
      }
      onKeyDown={(event) => {
        if (event.key === 'Escape' && inLevel) {
          event.preventDefault();
          back();
        }
      }}
    >
      {!expanded ? collapsedItems(entries) : inLevel ? listed(drilled.hasPart ?? [], 1) : listed(entries, 0)}
      {(!expanded || !inLevel) && footer}
    </NavigationRail>
  );
}
