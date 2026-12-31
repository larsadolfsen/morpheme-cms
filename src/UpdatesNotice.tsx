import { useEffect, useState } from 'react';
import { version } from '../package.json';
import { locale, t } from './i18n';
import { installedApps } from './apps';
import { apps } from './editor/data/settings/site';
import { changesSince, versioned, type Versions } from './editor/data/dashboard/startView.mjs';
import { keepStored, SEEN, storedSeen } from './editor/data/dashboard/startStorage';
import type { RepoFile } from './editor/data/save/github';
import { segmentedListClass } from './ui';
import Button from '@theme/ui/Button';
import Card, { CardMedia } from '@theme/ui/Card';
import { CMS_ROUTE } from './CmsPage';
import { LICENSES_ROUTE } from './Licenses';
import { appHref } from './AppList';
import { runningEdition, runningNotes } from './editor/data/save/bundledNotes';
import { markCounts, notesOfVersion } from '../lib/releaseNotes.mjs';
import { INFO_KEY } from '../lib/appRoute.mjs';
import { ListItem } from '@theme/ui/List';
import { ArrowLink } from './editor/components/ArrowLink';

function versionsNow(files: RepoFile[]): Versions {
  const installed = installedApps(files);
  return {
    cms: version,
    apps: Object.fromEntries(apps.filter((a) => a.store && installed.includes(a.id)).map((a) => [a.id, a.store!.version])),
  };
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
    <Card
      kind="filled"
      as="section"
      role="status"
      aria-labelledby="updates-title"
      media={
        edition && (
          <CardMedia kind="filled" ratio={16 / 9}>
            <img src={edition.image} alt="" />
          </CardMedia>
        )
      }
      mediaPlacement="Leading"
      headline={<span id="updates-title">{title}</span>}
      headingLevel={2}
      subhead={place}
      supporting={
        (news.length > 0 || edition) && (
          <>
            {news.length > 0 && <p>{t.library.noteCounts(features, improvements)}</p>}
            {edition && (
              <p>
                <ArrowLink href={`#${LICENSES_ROUTE}/${encodeURIComponent(`editions/${edition.line}`)}`}>
                  {edition.by ? t.library.photoBy(edition.by) : t.library.photoFromUnsplash}
                </ArrowLink>
              </p>
            )}
          </>
        )
      }
      actions={
        <>
          {cms && (
            <Button kind="filled" href={`#${CMS_ROUTE}`} aria-label={t.library.readMoreOn(title)}>
              {t.library.readMore}
            </Button>
          )}
          <Button kind="text" onClick={close}>
            {t.common.close}
          </Button>
        </>
      }
    >
      {updatedApps.length > 0 && (
        <ul className={segmentedListClass}>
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
      )}
    </Card>
  );
}
