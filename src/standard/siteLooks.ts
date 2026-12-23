import type { Contract, View } from './view';

type Views = Record<string, { default: View<any> }>;

export const appLooks = {
  views: import.meta.glob<{ default: View<any> }>('/src/apps/*/blocks/*/View.tsx', { eager: true }) as Views,
  loads: import.meta.glob<Contract<any>>('/src/apps/*/blocks/*/load.ts', { eager: true }),
};
