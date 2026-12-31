import type { PageState } from '../components/PageState';
import type { Pickable } from '../components/Pickable';
import { keep } from '../components/keep';
import { useState } from 'react';
import { useKept, Choice, Filters } from '../../ui';
import { t } from '../../i18n';
import { byText } from '../../schema';
import { materialIcon } from '../../icon';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';

const PAGE_STATES: PageState[] = ['published', 'draft', 'scheduled'];

type PickSort = 'newest' | 'oldest' | 'az' | 'za';

type InMenu = '' | 'in' | 'out';

export function usePickTools(all: Pickable[], keep: string) {
  const dated = all.some((o) => o.date);
  const sorts: PickSort[] = dated ? ['newest', 'oldest', 'az', 'za'] : ['az', 'za'];
  const sortKey = `editor-sort-pick-${keep}`;
  const [savedSort, setSort] = useState<PickSort | null>(() => {
    try {
      return localStorage.getItem(sortKey) as PickSort | null;
    } catch {
      return null;
    }
  });
  const sort = savedSort && sorts.includes(savedSort) ? savedSort : sorts[0];
  const [picked, setState] = useKept<PageState | ''>(`pick-${keep}-status`, '');
  const [inMenu, setInMenu] = useKept<InMenu>(`pick-${keep}-menu`, '');
  const states = PAGE_STATES.filter((s) => all.some((o) => (o.state ?? 'published') === s));
  const state = states.length > 1 && states.includes(picked as PageState) ? picked : '';
  const menus = all.some((o) => o.inMenu) && all.some((o) => o.inMenu === false);
  const menu = menus ? inMenu : '';
  const filters = [
    states.length > 1 && {
      title: t.library.statusFilter,
      value: state,
      options: [{ value: '', label: t.library.statusShown.all }, ...states.map((s) => ({ value: s, label: t.library.statusShown[s] }))],
      onChange: (v: string) => setState(v as PageState | ''),
    },
    menus && {
      title: t.forms.menuFilter,
      value: menu,
      options: (['', 'in', 'out'] as const).map((m) => ({ value: m, label: t.forms.menuShown[m || 'all'] })),
      onChange: (v: string) => setInMenu(v as InMenu),
    },
  ].filter((f) => !!f);
  const chosen = [
    state && { key: 'state', label: t.library.statusShown[state], clear: () => setState('') },
    menu && { key: 'menu', label: t.forms.menuShown[menu], clear: () => setInMenu('') },
  ].filter((c) => !!c);

  function pickSort(next: PickSort) {
    setSort(next);
    try {
      localStorage.setItem(sortKey, next);
    } catch {}
  }

  const byDate = (a: Pickable, b: Pickable) => (b.date ?? '').localeCompare(a.date ?? '');
  const compare: Record<PickSort, (a: Pickable, b: Pickable) => number> = {
    newest: (a, b) => byDate(a, b) || byText(a.label, b.label),
    oldest: (a, b) => byDate(b, a) || byText(a.label, b.label),
    az: (a, b) => byText(a.label, b.label),
    za: (a, b) => byText(b.label, a.label),
  };

  return {
    filtered: chosen.length > 0,
    sort: (
      <Choice
        title={t.library.sort}
        icon={materialIcon('swap_vert')}
        value={sort}
        options={sorts.map((s) => ({ value: s, label: t.library.sorts[s] }))}
        onChange={pickSort}
      />
    ),
    filter: filters.length > 0 && <Filters title={t.library.filter} selected={chosen.length > 0} groups={filters} />,
    chips: chosen.length > 0 && (
      <ChipSet label={t.library.filter}>
        {chosen.map((c) => (
          <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
        ))}
      </ChipSet>
    ),
    arrange: <T extends Pickable>(options: T[]) =>
      options
        .filter((o) => (!state || (o.state ?? 'published') === state) && (!menu || !!o.inMenu === (menu === 'in')))
        .sort(compare[sort]),
  };
}
