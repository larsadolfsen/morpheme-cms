import type { ReactNode } from 'react';
import FormFrame from './editor/shell/FormFrame';
import PartFields, { hasPreview } from './PartFields';
import PartFieldPage from './PartFieldPage';
import PartFormProviders from './PartFormProviders';
import { usePartForm } from './CompanyForm';
import { useFieldPages } from './useFieldPages';
import type { Part } from './schema';
import type { RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import type { SiteApp } from './apps';
import type { Back } from './editor/shell/Screen';
import type { TabChoice } from './editor/components/TabChoice';
import { appHref, settingsHome, settingsRoute } from './AppList';
import { SETTINGS_KEY } from '../lib/appRoute.mjs';

export default function AppFormPage<T extends string>({
  app,
  part,
  env,
  files,
  page,
  tabs,
  back,
  children,
}: {
  app: SiteApp;
  part: Part;
  env: Env;
  files: RepoFile[];
  page?: string;
  tabs: TabChoice<T>;
  back: Back;
  children: (fields: ReactNode) => ReactNode;
}) {
  const form = usePartForm({ part, env, files });
  const address = appHref(app).slice(1);
  const base = settingsHome(app) ? undefined : `${address}/${SETTINGS_KEY}`;
  const open = useFieldPages(part, address, base, page);
  const pageOf = (name: string) => `#${base ?? settingsRoute(app)}/${name}`;
  return (
    <PartFormProviders form={form} pageOf={pageOf}>
      {open ? (
        <PartFieldPage part={part} field={open} route={address} form={form} back={{ href: appHref(app), label: app.label }} />
      ) : (
        <FormFrame
          title={app.label}
          back={back}
          tabs={tabs}
          dirty={form.dirty}
          saving={form.saving}
          onSave={form.save}
          panel={hasPreview(part)}
        >
          {children(<PartFields part={part} files={files} env={env} form={form} />)}
        </FormFrame>
      )}
    </PartFormProviders>
  );
}
