import { SupportingText } from './ui';
import Button from '@theme/ui/Button';
import AppAdds from './AppAdds';
import AppConnection from './AppConnection';
import AppKeys from './AppKeys';
import { secretFields } from '../lib/appDefinition.mjs';
import AppNotificationSwitches from './AppNotificationSwitches';
import type { RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import type { SiteApp } from './apps';
import { appType } from './editor/data/notifications/notificationData';
import { siteText, t } from './i18n';

export default function AppSettingsTab({
  app,
  env,
  files,
  busy,
  enabled,
  uninstalling,
  stuck,
  onUninstall,
}: {
  app: SiteApp;
  env: Env;
  files: RepoFile[];
  busy: boolean;
  enabled: boolean;
  uninstalling: boolean;
  stuck: boolean;
  onUninstall: () => void;
}) {
  const keys = secretFields(app.settings?.fields).filter((field) => !(field.name === 'token' && app.mcp?.auth === 'token'));
  const notifies = Object.entries(app.notifications?.types ?? {}).map(([id, label]) => ({
    label: siteText(label),
    type: appType(app.id, id),
  }));
  return (
    <>
      {app.page && enabled && (
        <div data-app-page={app.id}>
          <app.page api={(path, init) => env.appApi(app.id, path, init)} />
        </div>
      )}
      {app.mcp && enabled && <AppConnection app={app} />}
      {enabled && keys.length > 0 && <AppKeys app={app} fields={keys} />}
      <AppAdds app={app} env={env} files={files} on />
      {notifies.length > 0 && <AppNotificationSwitches notifies={notifies} />}
      <div>
        <Button kind="outlined" disabled={busy || stuck} busy={uninstalling} onClick={onUninstall}>
          {t.apps.uninstall}
        </Button>
        <SupportingText className="mo-editor-supporting">{stuck ? t.apps.stuck : t.apps.uninstallHint}</SupportingText>
      </div>
    </>
  );
}
