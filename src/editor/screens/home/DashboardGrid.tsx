import { useState } from 'react';
import { siteText, t } from '../../../i18n';
import { LoadAnnounce } from '../../hooks/useAnnounce';
import { apps } from '../../data/settings/site';
import { MAX_WIDGETS } from '../../data/dashboard/dashboard.mjs';
import { valuesOf } from '../../data/dashboard/widgetValues.mjs';
import type { Placement } from '../../data/dashboard/dashboard.mjs';
import type { Env } from '../../shell/App';
import type { RepoFile } from '../../data/save/github';
import { EditableCards, saveErrorText, type DashboardEditing } from './DashboardEdit';
import { WidgetGrid, WidgetTile } from '../../components/WidgetGrid';
import { AddWidget } from './AddWidget';
import { WidgetSettings } from './WidgetSettings';
import { widgetGroups, type WidgetDefinition } from '../../data/dashboard/widgets';
import { Icon, type IconComponent as PhosphorIcon } from '../../../icon';
import { Notice } from '../../../ui';
import Button from '@theme/ui/Button';
import StartLoading from '../../../StartLoading';

const groupLabel = (source: string) =>
  source === 'cms' ? t.dashboard.cmsWidgets : siteText(apps.find((app) => app.id === source)?.label ?? source);

const CustomizeIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => (
  <Icon name="dashboard_customize" size={Number(size)} className={className} />
)) as unknown as PhosphorIcon;

const noApi = () => Promise.reject(new Error('The CMS widgets have no app API'));

export function Dashboard({ dash, env, files }: { dash: DashboardEditing; env: Env; files: RepoFile[] }) {
  const [adding, setAdding] = useState(false);
  const [settingsFor, setSettingsFor] = useState<Placement | null>(null);
  const draw = ({ id, widget, settings }: Placement, definition: WidgetDefinition) => {
    const source = widget.slice(0, widget.indexOf(':'));
    const Widget = definition.component;
    return (
      <Widget
        key={id}
        api={source === 'cms' ? noApi : (path, init) => env.appApi(source, path, init)}
        settings={valuesOf(definition.settings?.values, settings)}
        editing={dash.editing}
      />
    );
  };

  const settingsDefinition = settingsFor ? dash.widgets.get(settingsFor.widget) : undefined;

  if (dash.load.status === 'loading') {
    return (
      <>
        <LoadAnnounce text={t.dashboard.loading} />
        <StartLoading />
      </>
    );
  }
  if (dash.load.status === 'error') {
    return (
      <Notice
        role="alert"
        title={t.dashboard.notLoaded}
        action={
          <Button kind="text" onClick={dash.reload}>
            {t.dashboard.tryAgain}
          </Button>
        }
      >
        {null}
      </Notice>
    );
  }
  return (
    <div className="mo-editor-start-cards">
      {dash.error && (
        <Notice role="alert" title={t.dashboard.notSaved}>
          {saveErrorText[dash.error]}
        </Notice>
      )}
      {dash.editing ? (
        <>
          <div>
            <Button kind="text" icon="add" disabled={(dash.draft?.widgets.length ?? 0) >= MAX_WIDGETS} onClick={() => setAdding(true)}>
              {t.dashboard.addWidget}
            </Button>
          </div>
          <AddWidget open={adding} groups={widgetGroups(dash.widgets, groupLabel)} onPick={dash.add} onClose={() => setAdding(false)} />
          <EditableCards dash={dash} draw={draw} onSettings={setSettingsFor} />
          {settingsFor && settingsDefinition && (
            <WidgetSettings
              placement={settingsFor}
              definition={settingsDefinition}
              env={env}
              files={files}
              onSave={(settings) => dash.setSettings(settingsFor.id, settings)}
              onClose={() => setSettingsFor(null)}
            />
          )}
        </>
      ) : (
        <WidgetGrid>
          {dash.shown.map(({ placement, definition }) => (
            <WidgetTile key={placement.id} size={definition.size} label={definition.label}>
              {draw(placement, definition)}
            </WidgetTile>
          ))}
        </WidgetGrid>
      )}
      {!dash.editing && (
        <div>
          <Button kind="text" icon={<CustomizeIcon />} data-dashboard-handoff="edit" onClick={dash.startEdit}>
            {t.dashboard.edit}
          </Button>
        </div>
      )}
    </div>
  );
}
