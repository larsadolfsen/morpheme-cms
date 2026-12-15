import type { Contract, View } from './view';

type Views = Record<string, { default: View<any> }>;

export const themeViews = {
  standard: import.meta.glob<{ default: View<any> }>('@saturn/blocks/*/View.tsx', { eager: true }) as Views,
  own: import.meta.glob<{ default: View<any> }>('@theme/blocks/*/View.tsx', { eager: true }) as Views,
};

export const appLooks = {
  views: import.meta.glob<{ default: View<any> }>('/src/apps/*/blocks/*/View.tsx', { eager: true }) as Views,
  loads: import.meta.glob<Contract<any>>('/src/apps/*/blocks/*/load.ts', { eager: true }),
};
