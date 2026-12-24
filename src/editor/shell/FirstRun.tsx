import { useId, useState } from 'react';
import { t } from '../../i18n';
import { START_FAB } from '../data/settings/fabScreens';
import { collections, icons } from '../data/settings/site';
import { entriesOf } from '../data/dashboard/entries.mjs';
import { keepStored, readStored } from '../data/dashboard/startStorage';
import type { RepoFile } from '../data/save/github';
import { SiteCard } from '../../themeUi';
import { CloseButton } from '../components/CloseButton';
import { segmentedListClass } from '../../ui';
import { ListItem } from '@theme/ui/List';

export const FIRST_RUN_CLOSED = 'editor-first-run-closed';

const lists = collections.flatMap((c) => (c.kind === 'markdown' && START_FAB.includes(c.id) ? [{ id: c.id, folder: c.folder }] : []));

export function FirstRunCard({ files }: { files: RepoFile[] }) {
  const titleId = useId();
  const [closed, setClosed] = useState(() => readStored<boolean>(FIRST_RUN_CLOSED) === true);
  if (closed || entriesOf(files, lists).length) return null;
  const rows = START_FAB.flatMap((id) => {
    const c = collections.find((x) => x.id === id);
    return c?.create
      ? [{ key: id, icon: icons[id], label: id === 'blog' ? t.library.firstRunPost : t.library.firstRunPage, href: `#new/${id}` }]
      : [];
  });
  return (
    <SiteCard kind="outlined" as="section" aria-labelledby={titleId} className="mo-editor-first-run">
      <h2 id={titleId} className="mo-typescale-title-medium mo-editor-first-run-title">
        {t.library.firstRunTitle}
      </h2>
      <CloseButton
        onClick={() => {
          keepStored(FIRST_RUN_CLOSED, true);
          setClosed(true);
        }}
      />
      <ul className={segmentedListClass}>
        {rows.map((r) => (
          <ListItem key={r.key} href={r.href} leadingIcon={<r.icon />} headline={r.label} trailingIcon="keyboard_arrow_right" />
        ))}
        <ListItem href="#files" leadingIcon="image" headline={t.library.firstRunImage} trailingIcon="keyboard_arrow_right" />
      </ul>
    </SiteCard>
  );
}
