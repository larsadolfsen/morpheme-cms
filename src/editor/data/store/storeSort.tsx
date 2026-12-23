import { useState } from 'react';
import { Choice } from '../../../ui';
import { t } from '../../../i18n';
import { materialIcon } from '../../../icon';

export type Sort = 'az' | 'za';
const SORTS: Sort[] = ['az', 'za'];
const SORT_KEY = 'editor-sort-apps';

export function useSort(): [Sort, (next: Sort) => void] {
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'az';
  });
  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }
  return [sort, pickSort];
}

export const sortChoice = (sort: Sort, pickSort: (next: Sort) => void) => (
  <Choice
    title={t.library.sort}
    icon={materialIcon('swap_vert')}
    value={sort}
    options={SORTS.map((value) => ({ value, label: t.library.sorts[value] }))}
    onChange={pickSort}
  />
);
