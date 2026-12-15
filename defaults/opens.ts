import type { AppDefinition } from '../src/apps';
import type { FolderCollection, Opens } from '../src/schema';
import { appOpens } from '../lib/appOpens.mjs';
import { collections } from '@site/collections';

const appFiles = import.meta.glob<{ default: AppDefinition }>('/src/apps/*/index.ts', { eager: true });
const appManifests = import.meta.glob<{ kinds?: Record<string, unknown> }>('/src/apps/*/app.json', { eager: true, import: 'default' });

const ownOpens = (collections.find((c) => c.id === 'popups') as FolderCollection).opens ?? {};

export const opensOf = (kind: string | undefined): Opens | undefined => appOpens(ownOpens, appFiles, appManifests, kind);
