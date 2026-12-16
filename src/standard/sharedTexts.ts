import type { SharedTexts } from '../shared';

export const standardShared = import.meta.glob<SharedTexts>('./*/shared.ts', { eager: true, import: 'default' });
