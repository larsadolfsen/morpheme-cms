import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Choice, EmptyNote, Filters, SearchRow, SupportingText, useKept } from '../../ui';
import Chip from '@theme/ui/Chip';
import { byText } from '../../schema';
import { CoverageBadge } from '../../CoverageBadge';
import { themeCoverage } from '../data/lists/coverage';
import { headed, letterOf } from '../../Sheet';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

const PartName = createContext<'h2' | 'h3'>('h3');

export type PartGroupInfo = { id: string; title: string };

type Sort = 'group' | 'az' | 'za';
const SORTS: Sort[] = ['group', 'az', 'za'];
const STATUSES = ['own', 'partly', 'material'] as const;

const Shown = createContext<{
  group: string;
  style: string;
  query: string;
  sort: Sort;
  groups: PartGroupInfo[];
  order: Map<string, number>;
}>({
  group: '',
  style: '',
  query: '',
  sort: 'group',
  groups: [],
  order: new Map(),
});

export const useSearched = () => useContext(Shown).query.trim();
export const useGrouped = () => useContext(Shown).sort === 'group';

export function PartsShown({
  groups,
  keep,
  search: searchLabel = t.parts.filter.search,
  none = t.parts.filter.none,
  styleFilter = false,
  children,
}: {
  groups: PartGroupInfo[];
  keep: string;
  search?: string;
  none?: string;
  styleFilter?: boolean;
  children: ReactNode;
}) {
  const [shownGroup, setGroup] = useKept(`${keep}-group`, '');
  const group = groups.some((g) => g.id === shownGroup) ? shownGroup : '';
  const withStyle = styleFilter && !!themeCoverage;
  const [shownStyle, setStyle] = useKept(`${keep}-style`, '');
  const style = withStyle ? shownStyle : '';
  const [search, setSearch] = useKept(`${keep}-search`, '');
  const sortKey = `editor-sort-${keep}`;
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(sortKey);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'group';
  });
  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(sortKey, next);
    } catch {}
  }
  const list = useRef<HTMLDivElement>(null);
  const [names, setNames] = useState<string[]>([]);
  useLayoutEffect(() => {
    const now = [...(list.current?.querySelectorAll<HTMLElement>('[data-part]') ?? [])].map((el) => el.dataset.part!);
    if (now.join('\n') !== names.join('\n')) setNames(now);
  });
  const sorted = [...names].sort((a, b) => (sort === 'za' ? -1 : 1) * byText(a, b));
  const lettered = sort === 'group' ? [] : headed(sorted, letterOf);
  const order = new Map<string, number>();
  const headings: { key: string; order: number }[] = [];
  let at = 0;
  for (const g of lettered) {
    if (g.key) headings.push({ key: g.key, order: at++ });
    for (const name of g.items) order.set(name, at++);
  }
  const groupTitle = groups.find((g) => g.id === group)?.title;

  return (
    <>
      <div className="mo-editor-rhythm-150">
        <SearchRow
          value={search}
          onChange={setSearch}
          label={searchLabel}
          sort={
            <Choice
              title={t.library.sort}
              icon={materialIcon('swap_vert')}
              value={sort}
              options={SORTS.map((s) => ({ value: s, label: t.library.sorts[s] }))}
              onChange={pickSort}
            />
          }
          filter={
            <Filters
              title={t.library.filter}
              selected={!!group || !!style}
              groups={[
                {
                  title: t.library.groupFilter,
                  value: group,
                  options: [{ value: '', label: t.library.allGroups }, ...groups.map((g) => ({ value: g.id, label: g.title }))],
                  onChange: setGroup,
                },
                ...(withStyle
                  ? [
                      {
                        title: t.parts.screens.coverage.filter,
                        value: style,
                        options: [
                          { value: '', label: t.parts.screens.coverage.all },
                          ...STATUSES.map((s) => ({ value: s, label: t.parts.screens.coverage.status[s] })),
                        ],
                        onChange: setStyle,
                      },
                    ]
                  : []),
              ]}
            />
          }
        />
        {groupTitle && (
          <div className="mo-editor-settings-chips">
            <Chip kind="input" removeLabel={t.library.removeFilter(groupTitle)} onRemove={() => setGroup('')} label={groupTitle} />
          </div>
        )}
      </div>
      <Shown.Provider value={{ group, style, query: search, sort, groups, order }}>
        <div ref={list} className="mo-editor-settings-parts-list">
          {headings.map((h) => (
            <div key={h.key} style={{ order: h.order }}>
              <h2 className="mo-typescale-title-large">{h.key}</h2>
            </div>
          ))}
          {children}
        </div>
      </Shown.Provider>
      {!names.length && <EmptyNote>{none}</EmptyNote>}
    </>
  );
}

export function PartGroup({ group, title, children }: { group: string; title?: string; children: ReactNode }) {
  const shown = useContext(Shown);
  if (shown.group && shown.group !== group) return null;
  if (shown.sort !== 'group') return <div className="mo-contents">{children}</div>;
  return (
    <div className="mo-editor-parts-group">
      {!shown.group && <h2 className="mo-typescale-title-large">{shown.groups.find((g) => g.id === group)?.title ?? title}</h2>}
      {children}
    </div>
  );
}

export const named = (label: string) => ({ role: 'group' as const, 'aria-label': label });

export function Example({
  label,
  className,
  flat,
  shown,
  room,
  children,
}: {
  label: string;
  className?: string;
  flat?: boolean;
  shown?: boolean;
  room?: 'above' | 'below';
  children: ReactNode;
}) {
  if (shown)
    return (
      <div {...named(label)}>
        <div>{children}</div>
        <SupportingText medium>{label}</SupportingText>
      </div>
    );
  return (
    <div className={className} data-room={room} style={flat ? { display: 'contents' } : undefined} {...named(label)}>
      {children}
    </div>
  );
}

export function M3({ set, children }: { set: string; children: ReactNode }) {
  return (
    <div data-m3={set} style={{ display: 'contents' }}>
      {children}
    </div>
  );
}

export function Part({
  name,
  use,
  coverage,
  m3,
  children,
}: {
  name: string;
  use?: string;
  coverage?: string;
  m3?: string;
  children?: ReactNode;
}) {
  const shown = useContext(Shown);
  const heading = useId();
  const covered = themeCoverage?.parts[coverage ?? name.split(',')[0].trim()];
  if (shown.style && covered?.status !== shown.style) return null;
  const query = shown.query.trim().toLocaleLowerCase();
  if (query && !`${name} ${use ?? ''}`.toLocaleLowerCase().includes(query)) return null;
  const Name = shown.sort === 'group' && !shown.group ? 'h3' : 'h2';
  return (
    <section
      data-part={name}
      data-m3={m3}
      role="group"
      aria-labelledby={heading}
      className="mo-editor-rhythm-150"
      style={{ order: shown.order.get(name) }}
    >
      <div>
        <Name id={heading} className="mo-typescale-title-small mo-editor-part-name">
          {name}
        </Name>
        {use && <SupportingText>{use}</SupportingText>}
        {covered && <CoverageBadge coverage={covered} />}
      </div>
      <PartName.Provider value={Name}>{children}</PartName.Provider>
    </section>
  );
}

export function PartSub({ name, row, children }: { name: string; row?: boolean; children: ReactNode }) {
  const Tag = useContext(PartName) === 'h3' ? 'h4' : 'h3';
  const heading = useId();
  return (
    <div role="group" aria-labelledby={heading} className="mo-editor-part-sub">
      <Tag id={heading} className="mo-typescale-label-medium mo-editor-part-sub-name">
        {name}
      </Tag>
      {row ? <div className="mo-editor-parts-row">{children}</div> : children}
    </div>
  );
}
