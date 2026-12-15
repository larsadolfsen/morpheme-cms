import data from '@data/apps.json';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { appIdOf } from '../lib/appId.mjs';

const state = readAppsFile(JSON.stringify(data));

export const installed: string[] = state.installed;

export const active: string[] = activeOf(state);

const saved = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, unknown>>('@data/apps/*.json', { eager: true, import: 'default' })).map(
    ([file, values]) => [file.replace(/^.*\/|\.json$/g, ''), values],
  ),
);

const started = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ settings?: { values?: Record<string, unknown> } }>('/src/apps/*/app.json', { eager: true, import: 'default' }),
  ).map(([file, manifest]) => [appIdOf(file), manifest.settings?.values]),
);

export const settingsOf = (id: string, values?: Record<string, unknown>): Record<string, any> => ({
  ...(values ?? started[id]),
  ...saved[id],
});
