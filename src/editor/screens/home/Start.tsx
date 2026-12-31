import type { RepoFile } from '../../data/save/github';
import type { Env } from '../../shell/App';
import { useDashboard, DashboardAction } from './DashboardEdit';
import Screen from '../../shell/Screen';
import { siteName } from '@site/editor';
import { FailingTasks } from './FailingTasks';
import { StartStatus } from './StartStatus';
import { BlockedUpdateNotice } from '../../../BlockedUpdateNotice';
import { UpdatesNotice } from '../../../UpdatesNotice';
import { FirstRunCard } from '../../shell/FirstRun';
import { StartDataContext } from '../../data/dashboard/startData';
import { Dashboard } from './DashboardGrid';
import { WidgetGrid } from '../../components/WidgetGrid';
import { StartFab } from '../../components/StartFab';

export function Start({ builtAt, files, env }: { builtAt: Date | null; files: RepoFile[]; env: Env }) {
  const dash = useDashboard(files);
  return (
    <Screen title={siteName} wide status={<StartStatus builtAt={builtAt} />} actions={<DashboardAction dash={dash} />} home>
      <WidgetGrid>
        <FailingTasks env={env} />
        <BlockedUpdateNotice />
        <UpdatesNotice files={files} />
        <FirstRunCard files={files} />
        <StartDataContext.Provider value={{ files, savedAt: env.savedAt, builtAt }}>
          <Dashboard dash={dash} env={env} files={files} />
        </StartDataContext.Provider>
      </WidgetGrid>
      {!dash.editing && <StartFab />}
    </Screen>
  );
}
