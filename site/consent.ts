import type { AppDefinition } from '../src/apps';
import { appIdOf } from '../lib/appId.mjs';
import { CONSENT_CATEGORIES, type ConsentCategory } from '../lib/cookieCategories.mjs';
import type { AppManifest } from '../lib/appManifest.mjs';
import { consentCategoriesOf } from '../lib/appDefinition.mjs';
import cookies from '@data/cookies.json';
import { active, settingsOf } from './apps';

const appFiles = import.meta.glob<{ default: AppDefinition }>('/src/apps/*/index.ts', { eager: true });

const manifests = import.meta.glob<AppManifest>('/src/apps/*/app.json', { eager: true, import: 'default' });

const asked = new Set([
  ...Object.entries(appFiles).flatMap(([path, { default: app }]) => {
    const id = appIdOf(path);
    return active.includes(id) ? (app.cookies?.(settingsOf(id, app.settings?.values)) ?? []) : [];
  }),
  ...Object.entries(manifests).flatMap(([path, manifest]) => {
    const id = appIdOf(path);
    return active.includes(id) ? consentCategoriesOf(manifest, settingsOf(id)) : [];
  }),
]);

export const consentCategories: ConsentCategory[] = CONSENT_CATEGORIES.filter((c) => asked.has(c));

export const cookieBanner = cookies.enabled && consentCategories.length > 0;
