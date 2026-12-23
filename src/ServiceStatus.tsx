import { useEffect, useState } from 'react';
import Screen from './editor/shell/Screen';
import { EmptyNote, Group } from './ui';
import { SiteBadge } from './themeUi';
import { backFrom } from './editor/data/settings/site';
import { t } from './i18n';
import { serviceStatus } from './editor/data/save/statusReport';
import type { StatusReport } from '../lib/serviceStatus.mjs';
import { ListItem } from '@theme/ui/List';

export const STATUS_ROUTE = 'status';

export default function ServiceStatus() {
  const [report, setReport] = useState<StatusReport | null>();
  useEffect(() => {
    let on = true;
    serviceStatus({ fresh: true }).then((x) => on && setReport(x));
    return () => {
      on = false;
    };
  }, []);

  return (
    <Screen title={t.footer.status} wide back={backFrom(STATUS_ROUTE)}>
      {report === undefined ? (
        <EmptyNote busy>{t.footer.loading}</EmptyNote>
      ) : report === null ? (
        <EmptyNote>{t.footer.state.unknown}</EmptyNote>
      ) : (
        report.providers.map((provider) => (
          <Group key={provider.id} title={provider.name}>
            {provider.components.map((component) => {
              const status = t.footer.component[component.status];
              return (
                <ListItem
                  key={component.id}
                  headline={component.name}
                  supporting={status}
                  trailing={<SiteBadge tone={component.state} label={status} />}
                />
              );
            })}
            <ListItem
              headline={t.footer.openStatusPage}
              href={provider.page}
              target="_blank"
              rel="noopener noreferrer"
              trailingIcon="open_in_new"
            />
          </Group>
        ))
      )}
    </Screen>
  );
}
