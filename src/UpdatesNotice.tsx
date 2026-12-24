import { useEffect, useRef, useState } from 'react';
import { version } from '../package.json';
import { locale, t } from './i18n';
import { installedApps } from './apps';
import { apps } from './editor/data/settings/site';
import { changesSince, versioned, type Versions } from './editor/data/dashboard/startView.mjs';
import { keepStored, SEEN, storedSeen } from './editor/data/dashboard/startStorage';
import type { RepoFile } from './editor/data/save/github';
import { SiteCard, SiteDivider, SiteIconButton, SiteTooltip } from './themeUi';
import { segmentedListClass } from './ui';
import Button from '@theme/ui/Button';
import { materialIcon } from './icon';
import { CMS_ROUTE } from './CmsPage';
import { LICENSES_ROUTE } from './Licenses';
import { appHref } from './AppList';
import { runningEdition, runningNotes } from './editor/data/save/bundledNotes';
import { markCounts, notesOfVersion } from '../lib/releaseNotes.mjs';
import { INFO_KEY } from '../lib/appRoute.mjs';
import { ListItem } from '@theme/ui/List';

function versionsNow(files: RepoFile[]): Versions {
  const installed = installedApps(files);
  return {
    cms: version,
    apps: Object.fromEntries(apps.filter((a) => a.store && installed.includes(a.id)).map((a) => [a.id, a.store!.version])),
  };
}

const InfoIcon = materialIcon('info');

function PhotoCredit({ by, line }: { by: string | null; line: string }) {
  const [open, setOpen] = useState(false);
  const leave = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = () => {
    clearTimeout(leave.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(leave.current);
    leave.current = setTimeout(() => setOpen(false), 1500);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => clearTimeout(leave.current), []);
  return (
    <div
      className="mo-editor-photo-credit"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide()}
    >
      <SiteTooltip
        open={open}
        className="mo-editor-photo-credit-tooltip"
        supportingText={by ? t.library.photoBy(by) : t.library.photoFromUnsplash}
        action={{ label: t.library.photoLicense, href: `#${LICENSES_ROUTE}/${encodeURIComponent(`editions/${line}`)}` }}
      >
        <SiteIconButton icon={<InfoIcon />} label={t.library.photoInfo} aria-expanded={open} />
      </SiteTooltip>
    </div>
  );
}

export function UpdatesNotice({ files }: { files: RepoFile[] }) {
  const now = versionsNow(files);
  const [changes, setChanges] = useState(() => changesSince(storedSeen(), now));
  useEffect(() => {
    if (!changes.length) keepStored(SEEN, versioned(now));
  }, [changes.length, JSON.stringify(now)]);
  if (!changes.length) return null;
  const close = () => {
    keepStored(SEEN, versioned(now));
    setChanges([]);
  };
  const cms = changes.find((c) => c.id === 'cms');
  const updatedApps = changes.flatMap((c) => {
    const app = c.id === 'cms' ? null : apps.find((a) => a.id === c.id);
    return app ? [{ app, version: c.version }] : [];
  });
  const news = cms ? notesOfVersion(runningNotes, cms.version, locale) : [];
  const { features, improvements } = markCounts(news);
  const edition = cms && runningEdition;
  const place = edition && (edition.place[locale] ?? edition.place['en-US']);
  const title = cms
    ? edition?.name
      ? t.library.cmsEdition(edition.name, cms.version)
      : t.library.cmsVersion(cms.version)
    : t.library.appsUpdated(updatedApps.length);
  return (
    <SiteCard
      kind="filled"
      as="section"
      role="status"
      aria-labelledby="updates-title"
      data-tone="primary"
      className="mo-editor-updates-notice"
    >
      <div className="mo-editor-updates-notice-body">
        {edition && (
          <div className="mo-editor-updates-notice-photo">
            <img src={edition.image} alt="" className="mo-editor-updates-notice-image" />
          </div>
        )}
        <div className="mo-editor-updates-notice-text">
          <h2 id="updates-title" className="mo-typescale-headline-small mo-editor-updates-notice-title">
            {title}
          </h2>
          {place && (
            <p className="mo-typescale-body-medium mo-editor-updates-notice-place">
              {place}
              <PhotoCredit by={edition.by} line={edition.line} />
            </p>
          )}
          {news.length > 0 && (
            <p className="mo-typescale-body-medium mo-editor-updates-notice-counts">{t.library.noteCounts(features, improvements)}</p>
          )}
          <div className="mo-editor-updates-notice-actions">
            {cms && (
              <Button kind="filled" href={`#${CMS_ROUTE}`} aria-label={t.library.readMoreOn(title)}>
                {t.library.readMore}
              </Button>
            )}
            <Button kind="text" onClick={close}>
              {t.common.close}
            </Button>
          </div>
        </div>
      </div>
      {updatedApps.length > 0 && (
        <>
          <SiteDivider />
          <ul className={`${segmentedListClass} mo-editor-updates-notice-apps`}>
            {updatedApps.map(({ app, version }) => (
              <ListItem
                key={app.id}
                href={`${appHref(app)}/${INFO_KEY}`}
                leadingIcon={<app.icon />}
                headline={app.label}
                supporting={t.library.appUpdatedTo(version)}
                trailingIcon="keyboard_arrow_right"
              />
            ))}
          </ul>
        </>
      )}
    </SiteCard>
  );
}
