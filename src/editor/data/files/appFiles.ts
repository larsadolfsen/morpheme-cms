import type { AppDefinition, AppDefinitionCode } from '../../../apps';
import type { AppManifest } from '../../../../lib/appManifest.mjs';
import type { BlockDefinition } from '../../../blocks';
import type { SharedTexts } from '../../../shared';
import type { ComponentType } from 'react';
import type { InlineViewProps } from '../../../inlineViews';
import type { View, ViewOf } from '../../../standard/view';
import type { StoreRecord } from '../../../store';

export const appFiles = import.meta.glob<{ default: AppDefinition }>('/src/apps/*/index.ts', { eager: true });
export const appManifests = import.meta.glob<AppManifest>('/src/apps/*/app.json', { eager: true, import: 'default' });
export const appEditors = import.meta.glob<{ default: Partial<AppDefinitionCode> }>('/src/apps/*/editor.ts', { eager: true });
export const appTextFiles = import.meta.glob<Record<string, unknown>>('/src/apps/*/texts.json', { eager: true, import: 'default' });
export const appStores = import.meta.glob<{ default: StoreRecord }>('/src/apps/*/store.json', { eager: true });
export { default as appFolders } from 'virtual:app-folders';
export const appImages = import.meta.glob<string>('/src/apps/*/screenshots/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
export const appBlocks = import.meta.glob<{ default: BlockDefinition }>('/src/apps/*/blocks/*/index.tsx', { eager: true });
export const appShared = import.meta.glob<{ default: SharedTexts }>('/src/apps/*/blocks/*/shared.ts', { eager: true });
export const appViews = import.meta.glob<{ default: View<any> }>('/src/apps/*/blocks/*/View.tsx', { eager: true });
export const appViewOfs = import.meta.glob<{ viewOf: ViewOf<any> }>('/src/apps/*/blocks/*/viewOf.ts', { eager: true });
export const appInlines = import.meta.glob<{ default: ComponentType<InlineViewProps> }>('/src/apps/*/blocks/*/Inline.tsx', { eager: true });
