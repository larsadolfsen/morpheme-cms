import Screen from './editor/shell/Screen';
import { CMS_ROUTE } from './CmsPage';
import { ReleaseNotes } from './editor/components/ReleaseNotes';
import { ArrowLink } from './editor/components/ArrowLink';
import { EmptyNote, Group } from './ui';
import { runningLine, runningNotes } from './editor/data/save/bundledNotes';
import { versionLines } from '../lib/releaseNotes.mjs';
import { t } from './i18n';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

const ArrowBack = materialIcon('arrow_back');
const ArrowForward = materialIcon('arrow_forward');

const lines = () => versionLines(runningNotes);
const earlier = () => lines().filter(({ line }) => line !== runningLine);
const lineHref = (line: string) => (line === runningLine ? `#${CMS_ROUTE}` : `#${CMS_ROUTE}/${line}`);

export function LineNav({ line }: { line: string }) {
  const all = lines();
  const at = all.findIndex((x) => x.line === line);
  if (at < 0) return null;
  const newer = all[at - 1];
  const older = all[at + 1];
  if (!newer && !older) return null;
  return (
    <nav aria-label={t.cms.otherVersions} className="mo-editor-version-nav">
      {newer ? (
        <ArrowLink href={lineHref(newer.line)} aria-label={t.library.cmsVersion(newer.line)} className="mo-editor-arrow-link">
          <ArrowBack aria-hidden="true" />
          {newer.line}
        </ArrowLink>
      ) : (
        <span />
      )}
      {older && (
        <ArrowLink href={lineHref(older.line)} aria-label={t.library.cmsVersion(older.line)} className="mo-editor-arrow-link">
          {older.line}
          <ArrowForward aria-hidden="true" />
        </ArrowLink>
      )}
    </nav>
  );
}

export function EarlierVersions() {
  const lines = earlier();
  if (!lines.length) return null;
  return (
    <Group title={t.cms.earlierVersions}>
      {lines.map(({ line, entries }) => (
        <ListItem
          key={line}
          href={`#${CMS_ROUTE}/${line}`}
          headline={t.library.cmsVersion(line)}
          supporting={t.cms.versionCount(entries.length)}
          trailingIcon="keyboard_arrow_right"
        />
      ))}
    </Group>
  );
}

export function VersionLinePage({ line }: { line: string }) {
  const found = earlier().find((x) => x.line === line);
  return (
    <Screen title={t.library.cmsVersion(line)} back={{ href: `#${CMS_ROUTE}`, label: t.common.parts.morpheme }}>
      {found ? (
        <>
          <ReleaseNotes entries={found.entries} />
          <LineNav line={line} />
        </>
      ) : (
        <EmptyNote>{t.cms.lineNotFound}</EmptyNote>
      )}
    </Screen>
  );
}
