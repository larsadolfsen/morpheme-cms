import AppAdds from './AppAdds';
import AppConnection from './AppConnection';
import AppKeys from './AppKeys';
import { isMcpToken, secretFields } from '../lib/appDefinition.mjs';
import AppNotificationSwitches from './AppNotificationSwitches';
import type { useBlockUses } from './blockUses';
import type { RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import type { SiteApp } from './apps';
import { appType } from './editor/data/notifications/notificationData';
import { siteText } from './i18n';

export default function AppSettingsTab({
  app,
  uses,
  env,
  files,
  enabled,
}: {
  app: SiteApp;
  uses: ReturnType<typeof useBlockUses>;
  env: Env;
  files: RepoFile[];
  enabled: boolean;
}) {
  const keys = secretFields(app.settings?.fields).filter((field) => !isMcpToken(field.name, app.mcp));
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
      <AppAdds app={app} uses={uses} env={env} files={files} on />
      {notifies.length > 0 && <AppNotificationSwitches notifies={notifies} />}
    </>
  );
}
