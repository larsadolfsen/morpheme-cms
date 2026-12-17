import type { ComponentType } from 'react';
import type { AppPageProps, AppSettings, SiteApp } from './apps';
import type { IconComponent as Icon } from './icon';

export type WidgetProps = {
  api: AppPageProps['api'];
  settings: Record<string, unknown>;
  editing: boolean;
};

export type WidgetDefinition = {
  label: string;
  hint: string;
  icon: Icon;
  settings?: AppSettings;
  size?: WidgetSize;
  tone?: WidgetTone;
  component: ComponentType<WidgetProps>;
};

export type WidgetSize = 'small' | 'full';

export type WidgetTone = 'primary' | 'secondary' | 'tertiary';

export const sizeClass = (size?: WidgetSize) => (size === 'small' ? 'mo-is-small' : 'mo-is-full');

export function allWidgets(
  apps: Pick<SiteApp, 'id' | 'widgets'>[],
  installed: string[],
  cms: Record<string, WidgetDefinition> = {},
): Map<string, WidgetDefinition> {
  return new Map([
    ...Object.entries(cms).map(([key, widget]) => [`cms:${key}`, widget] as const),
    ...apps.flatMap((app) =>
      installed.includes(app.id) ? Object.entries(app.widgets ?? {}).map(([key, widget]) => [`${app.id}:${key}`, widget] as const) : [],
    ),
  ]);
}

export const widgetsWithoutComponent = (apps: Pick<SiteApp, 'id' | 'widgets'>[]): { app: string; key: string }[] =>
  apps.flatMap((app) => Object.entries(app.widgets ?? {}).flatMap(([key, widget]) => (widget.component ? [] : [{ app: app.id, key }])));

export type WidgetGroup = { source: string; label: string; items: { id: string; definition: WidgetDefinition }[] };

export function widgetGroups(widgets: Map<string, WidgetDefinition>, labelOf: (source: string) => string): WidgetGroup[] {
  const bySource = new Map<string, WidgetGroup['items']>();
  for (const [id, definition] of widgets) {
    const source = id.slice(0, id.indexOf(':'));
    bySource.set(source, [...(bySource.get(source) ?? []), { id, definition }]);
  }
  const sources = [...bySource.keys()];
  return [...sources.filter((s) => s === 'cms'), ...sources.filter((s) => s !== 'cms')].map((source) => ({
    source,
    label: labelOf(source),
    items: bySource.get(source)!,
  }));
}
