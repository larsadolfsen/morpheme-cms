import type { RepoFile } from '../../data/save/github';
import type { Env } from '../../shell/App';
import { useState } from 'react';
import { useListDrafts } from '../../data/lists/listDraft';
import { ownListsOf } from '../../data/lists/ownLists';
import { PartsOf } from '../settings/parts';
import { t } from '../../../i18n';
import { listsShown } from '../../data/settings/site';
import { ListItem } from '@theme/ui/List';
import { CreateFab } from '../../components/CreateFab';
import NewListDialog from '../../../NewListDialog';

export function Lists({ files }: { files: RepoFile[]; env?: Env }) {
  const [making, setMaking] = useState(false);
  const waiting = useListDrafts().filter((d) => !ownListsOf(files).some((l) => l.id === d.id));
  return (
    <>
      <PartsOf
        title={t.common.parts.lists}
        ids={listsShown(files)}
        files={files}
        more={waiting.map((d) => (
          <ListItem
            key={d.id}
            href={`#list/${d.id}`}
            leadingIcon="checklist"
            headline={d.label}
            supporting={t.ownList.notSavedYet}
            trailingIcon="keyboard_arrow_right"
          />
        ))}
      />
      <CreateFab label={t.ownList.new} onClick={() => setMaking(true)} />
      <NewListDialog files={files} open={making} onClose={() => setMaking(false)} />
    </>
  );
}
