import data from '@data/apps.json';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { appIdOf, identifierOf } from '../lib/appId.mjs';

const state = readAppsFile(JSON.stringify(data));

export const installed: string[] = state.installed;

export const active: string[] = activeOf(state);

const manifests = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ identifier?: string; settings?: { values?: Record<string, unknown> } }>('/src/apps/*/app.json', {
      eager: true,
      import: 'default',
    }),
  ).map(([file, manifest]) => [appIdOf(file), manifest]),
);

const saved = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, unknown>>('@data/apps/*.json', { eager: true, import: 'default' })).map(
    ([file, values]) => [file.replace(/^.*\/|\.json$/g, ''), values],
  ),
);

export const settingsOf = (id: string, values?: Record<string, unknown>): Record<string, any> => ({
  ...(values ?? manifests[id]?.settings?.values),
  ...saved[identifierOf(id, manifests[id]) ?? ''],
});
