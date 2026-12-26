import type { AppDefinition } from '../src/apps';
import { appIdOf } from '../lib/appId.mjs';
import { CONSENT_CATEGORIES, type ConsentCategory } from '../lib/cookieCategories.mjs';
import type { AppManifest } from '../lib/appManifest.mjs';
import { consentCategoriesOf } from '../lib/appDefinition.mjs';
import cookies from '@data/cookies.json';
import { installed } from './apps';

const appFiles = import.meta.glob<{ default: AppDefinition }>('/src/apps/*/index.ts', { eager: true });

const manifests = import.meta.glob<AppManifest>('/src/apps/*/app.json', { eager: true, import: 'default' });

const asked = new Set([
  ...Object.entries(appFiles).flatMap(([path, { default: app }]) =>
    installed.includes(appIdOf(path)) ? consentCategoriesOf(app.cookieList) : [],
  ),
  ...Object.entries(manifests).flatMap(([path, { cookies: listed }]) =>
    installed.includes(appIdOf(path)) ? consentCategoriesOf(listed) : [],
  ),
]);

export const consentCategories: ConsentCategory[] = CONSENT_CATEGORIES.filter((c) => asked.has(c));

export const cookieBanner = cookies.enabled && consentCategories.length > 0;
