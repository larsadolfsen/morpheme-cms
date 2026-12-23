import type { PartScreen } from '../../../schema';
import type { RepoFile } from '../../data/save/github';
import { appPartsIn } from '../../../AppList';
import { Parts } from './parts';
import { backFrom } from '../../data/settings/site';
import { EmptyNote } from '../../../ui';
import { t } from '../../../i18n';

export function PartsScreen({ screen, files }: { screen: PartScreen; files: RepoFile[] }) {
  const parts = [...screen.parts, ...appPartsIn(screen, files)];
  return (
    <Parts title={screen.label} route={screen.id} parts={parts} back={backFrom(screen.id)}>
      {!parts.length && <EmptyNote>{t.apps.noneHere}</EmptyNote>}
    </Parts>
  );
}
