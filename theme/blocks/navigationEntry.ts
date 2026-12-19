import type { IconRef } from '@morphemecms/cms/src/icon';

export type NavigationEntry = {
  id: string;
  name: string;
  icon?: IconRef;
  url?: string;
  selected?: boolean;
  within?: boolean;
  count?: number | null;
  section?: boolean;
  hasPart?: NavigationEntry[];
};

export type NavigationNesting = 'DrillDown' | 'FoldOut';

export type NavigationLabels = {
  back: (name: string) => string;
  fold: (name: string, open: boolean) => string;
};
