import { useEffect, useState } from 'react';
import { t } from '../../i18n';
import { SiteIconButton, SiteToolbar } from '../../themeUi';
import { EmptyNote } from '../../ui';
import { openPage, type OpenedPage, type RepoFile } from '../data/save/github';
import { collectionsFor } from '../data/settings/site';
import { useFocusWhile } from '../hooks/focus';
import Screen from '../shell/Screen';

const STATUS = {
  published: t.forms.versions.live,
  changed: t.forms.versions.waitingLine,
  scheduled: t.forms.versions.scheduled,
  draft: t.forms.versions.draft,
};

export default function PageEditor({ url, files }: { url: string; files: RepoFile[] }) {
  useFocusWhile(true);
  const [opened, setOpened] = useState<OpenedPage | null>(null);
  const [problem, setProblem] = useState('');
  useEffect(() => {
    openPage(url).then(setOpened, (e: Error) => setProblem(e.message));
  }, [url]);
  const page = opened?.page;
  const list = page?.['@type'] === 'BlogPosting' ? 'blog' : 'pages';
  return (
    <Screen
      full
      appBar="Static"
      title={page?.name ?? url}
      status={opened?.status && STATUS[opened.status]}
      back={{ href: `#list/${list}`, label: collectionsFor(files).find((c) => c.id === list)!.label }}
    >
      {!page && <EmptyNote busy={!opened && !problem}>{problem || (opened ? t.preview.notHere : t.app.loading)}</EmptyNote>}
      <SiteToolbar
        label={t.common.pageTools}
        kind="docked"
        primary={<SiteIconButton icon="add" label={t.blocks.insert} kind="filled" shape="square" disabled />}
      >
        <SiteIconButton icon="format_list_bulleted" label={t.apps.blocks} disabled />
        <SiteIconButton icon="undo" label={t.text.undo} disabled />
        <SiteIconButton icon="redo" label={t.text.redo} disabled />
        <SiteIconButton icon="tune" label={t.common.parts.settings} disabled />
      </SiteToolbar>
    </Screen>
  );
}
