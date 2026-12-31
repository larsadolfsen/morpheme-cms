import { createElement, type ComponentType } from 'react';
import type { Field } from './schema';
import type { LegacyCategory, Role } from '../lib/storeCategories.mjs';
import type { AppCategory, AppCookie, AppNeeds, AppShot, StoreRecord } from './store';
import type { ThirdParty } from './editor/data/store/licenseData';
import type { WidgetDefinition } from './editor/data/dashboard/widgets';
import type { VersionSwitchProps } from './VersionSwitch';
import { config } from '@site/config';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { definitionOf, type AppDefinitionData } from '../lib/appDefinition.mjs';
import type { AppManifest } from '../lib/appManifest.mjs';
import { AnyIcon, type IconComponent as Icon } from './icon';
import { materialNameOf } from '../lib/materialIconMap.mjs';

export type AppSettings = {
  fields: Field[];
  values: Record<string, unknown>;
  example?: Record<string, unknown>;
  changedTo?: (values: Record<string, unknown>, props: AppPageProps) => Promise<string | undefined>;
};
export const defineSettings = (settings: AppSettings) => settings;

export type AppPageProps = { api: (path?: string, init?: RequestInit) => Promise<Response> };

export type AppScreen = { title: string; page: ComponentType<AppPageProps> };

export type AppTab = { label: string; icon: Icon; page: ComponentType<AppPageProps> };

export type AppNotifications = {
  types: Record<string, string>;
  check: (props: AppPageProps) => Promise<AppNotification[]>;
};
export type AppNotification = { type: string; id: string; text: string; error?: boolean; to?: string; link?: string };

export type AppDefinition = {
  mcp?: { server: string; auth: 'oauth' | 'token' | 'none'; tools: string[] };
  label: string;
  publisher: string;
  license: string;
  thirdParty: ThirdParty[];
  icon: Icon;
  hint: string;
  description?: string;
  screenshots?: AppShot[];
  cookieList?: AppCookie[];
  settings?: AppSettings;
  version?: string;
  defaultLanguage?: string;
  releaseNotes?: Record<string, string>;
  category?: AppCategory | LegacyCategory;
  subcategory?: string;
  keywords?: string[];
  page?: ComponentType<AppPageProps>;
  screens?: Record<string, AppScreen>;
  tabs?: Record<string, AppTab>;
  widgets?: Record<string, WidgetDefinition>;
  slots?: { versionSwitch?: ComponentType<VersionSwitchProps> };
  mediaProviders?: { id: string; label: string; icon: Icon }[];
  notifications?: AppNotifications;
};
export const defineApp = (app: AppDefinition) => app;

export type AppDefinitionCode = Pick<AppDefinition, 'page' | 'screens' | 'tabs' | 'slots' | 'notifications'> & {
  settings?: Pick<AppSettings, 'changedTo'>;
};
export const defineEditor = (editor: Partial<AppDefinitionCode>) => editor;

const named = new Map<string, Icon>();
export function iconOf(name: string): Icon {
  const found = named.get(name);
  if (found) return found;
  const kebab = (typeof name === 'string' ? name : '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() || 'help';
  const mapped = materialNameOf(kebab);
  const file = mapped ? ('brand' in mapped ? `${mapped.brand}-logo` : mapped.name) : kebab;
  const icon = ((props: { size?: number | string }) =>
    createElement(AnyIcon, { name: file, size: typeof props.size === 'number' ? props.size : 24 })) as unknown as Icon;
  named.set(name, icon);
  return icon;
}

function fieldsFromTools(fields: unknown[], app: string | undefined): unknown[] {
  if (!app) return fields;
  return fields.map((f) => {
    const field = f as { options?: { from?: { tool: string; label: string; value: string } } };
    const from = field.options && !Array.isArray(field.options) ? field.options.from : undefined;
    if (!from) return f;
    const { options: _options, ...rest } = field;
    return { ...rest, options: [], optionsFrom: { app, ...from } };
  });
}

export function appFromManifest(
  manifest: AppManifest,
  editor?: Partial<AppDefinitionCode>,
  texts?: Record<string, unknown>,
  id?: string,
): AppDefinition {
  const { icon, settings, mediaProviders, texts: _texts, ...rest } = definitionOf(manifest, editor, texts) as AppDefinitionData;
  return {
    ...rest,
    ...(mediaProviders ? { mediaProviders: mediaProviders.map((p) => ({ ...p, icon: iconOf(p.icon) })) } : {}),
    ...(settings ? { settings: { ...settings, fields: fieldsFromTools(settings.fields, manifest.mcp && id) } } : {}),
    icon: iconOf(icon),
  } as unknown as AppDefinition;
}

export type SiteApp = AppDefinition & {
  id: string;
  identifier?: string;
  blocks: string[];
  needs: AppNeeds;
  role?: Role;
  images: { src: string; label: string }[];
  store?: StoreRecord;
};

export const versionSwitchOf = (apps: SiteApp[], installed: string[]) =>
  apps.find((app) => installed.includes(app.id) && app.slots?.versionSwitch)?.slots?.versionSwitch;

export const mediaProvidersOf = (apps: SiteApp[], installed: string[]) =>
  apps.flatMap((app) => (installed.includes(app.id) ? (app.mediaProviders ?? []).map((provider) => ({ app: app.id, ...provider })) : []));

export const tabsOf = (list: string, apps: SiteApp[], installed: string[]) =>
  apps.flatMap((app) => (installed.includes(app.id) && app.tabs?.[list] ? [{ app, tab: app.tabs[list] }] : []));

export { appIdOf } from '../lib/appId.mjs';

export const settingsFile = (identifier: string) => `${config.apps.settings}/${identifier}.json`;

export const savedSettings = <F extends { path: string }>(identifier: string | undefined, files: F[]) =>
  identifier ? files.find((f) => f.path === settingsFile(identifier)) : undefined;

export const appsState = (files: { path: string; text: string }[]) =>
  readAppsFile(files.find((f) => f.path === config.apps.installed)?.text);

export const installedApps = (files: { path: string; text: string }[]): string[] => appsState(files).installed;

export const activeApps = (files: { path: string; text: string }[]): string[] => activeOf(appsState(files));

export function appSettings(
  files: { path: string; text: string }[],
  apps: { id: string; identifier?: string; settings?: AppSettings }[],
): Record<string, Record<string, any>> {
  return Object.fromEntries(
    apps.map((a) => {
      let saved = {};
      try {
        saved = JSON.parse(savedSettings(a.identifier, files)?.text ?? '{}');
      } catch {}
      return [a.id, { ...a.settings?.values, ...saved }];
    }),
  );
}
