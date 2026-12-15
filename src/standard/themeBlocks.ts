import type { View } from './view';

const byType = <T>(found: Record<string, T>) => Object.fromEntries(Object.entries(found).map(([file, d]) => [file.split('/').at(-2)!, d]));

export const blockViews: Record<string, View<any>> = {
  ...byType(import.meta.glob<View<any>>('@saturn/blocks/*/View.tsx', { eager: true, import: 'default' })),
  ...byType(import.meta.glob<View<any>>('@theme/blocks/*/View.tsx', { eager: true, import: 'default' })),
};
