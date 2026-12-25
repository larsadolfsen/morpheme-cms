import { useEffect, useState, type MouseEvent } from 'react';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import { Menu, MenuItem } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import HeaderSettings from '../../../HeaderSettings';
import { ask, choose } from '../../../ask';
import { t } from '../../../i18n';
import { LoadingIndicator, ProblemNote } from '../../../ui';
import { CreateFab } from '../../components/CreateFab';
import { menuList, type MenuEntry } from '../../data/save/github';
import { backFrom } from '../../data/settings/site';
import type { Env } from '../../shell/App';
import Screen from '../../shell/Screen';

const back = backFrom('menu');
const partNames: Record<string, string> = {
  WPHeader: t.common.parts.header,
  WPFooter: t.common.parts.footer,
  WPSideBar: t.common.parts.sideColumn,
};

export default function Menus({ env }: { env: Env }) {
  const [menus, setMenus] = useState<MenuEntry[] | null>();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [actions, setActions] = useState<{ anchor: HTMLElement; menu: MenuEntry } | null>(null);
  const say = t.common.menus;

  async function run(action: string, input?: object) {
    setActions(null);
    setBusy(true);
    try {
      const answer = await menuList(action, input);
      if (!answer.id) setMenus(answer.menus ?? null);
      return answer.id;
    } catch (e) {
      setProblem((e as Error).message);
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => void run('list'), []);

  if (menus === null) return <HeaderSettings env={env} from={{ href: '#global', label: t.common.parts.menu }} />;

  const create = async () => {
    const id = await run('create', { name: say.name });
    if (id) location.hash = `global/menu/${id}`;
  };
  const rename = async ({ id, name }: MenuEntry) => {
    setActions(null);
    const answer = await choose({
      title: say.renameTitle,
      text: '',
      input: { label: say.nameLabel, value: name },
      choices: [{ value: 'save', label: t.common.save }],
    });
    if (answer?.text.trim()) await run('rename', { id, name: answer.text });
  };
  const remove = async ({ id, name }: MenuEntry) => {
    setActions(null);
    if (await ask(say.deleteAsk(name), t.common.delete, true)) await run('archive', { id });
  };

  const row = (menu: MenuEntry) => (
    <ListItem
      key={menu.id}
      headline={menu.name}
      supporting={[
        say.items(menu.items),
        menu.usedOn.length ? say.usedOn(menu.usedOn.map((owner) => owner.name ?? partNames[owner.type]).join(', ')) : say.unused,
      ].join(' · ')}
      href={menu.archived ? undefined : `#global/menu/${menu.id}`}
      actions={
        <Tooltip text={say.actions(menu.name)}>
          <IconButton
            icon="more_vert"
            label={say.actions(menu.name)}
            aria-haspopup="menu"
            onClick={(e: MouseEvent<HTMLButtonElement>) => setActions({ anchor: e.currentTarget, menu })}
          />
        </Tooltip>
      }
    />
  );

  const active = menus?.filter((menu) => !menu.archived) ?? [];
  const archived = menus?.filter((menu) => menu.archived) ?? [];
  const chosen = actions?.menu;
  return (
    <Screen title={t.common.parts.menu} back={back}>
      {menus === undefined ? (
        problem ? (
          <ProblemNote alert>{problem}</ProblemNote>
        ) : (
          <LoadingIndicator>{t.app.loading}</LoadingIndicator>
        )
      ) : (
        <>
          {active.length > 0 && (
            <List kind="segmented" expand>
              {active.map(row)}
            </List>
          )}
          {archived.length > 0 && (
            <section className="mo-editor-section">
              <h2 className="mo-typescale-label-large mo-editor-group-title">{say.deleted}</h2>
              <List kind="segmented" expand>
                {archived.map(row)}
              </List>
            </section>
          )}
          <CreateFab label={say.new} busy={busy} onClick={create} />
        </>
      )}
      <Menu anchor={actions?.anchor ?? null} label={chosen ? say.actions(chosen.name) : ''} onClose={() => setActions(null)}>
        {chosen?.archived ? (
          <MenuItem icon="unarchive" onClick={() => run('restore', { id: chosen.id })}>
            {say.restore}
          </MenuItem>
        ) : (
          chosen && (
            <>
              <MenuItem icon="edit" onClick={() => rename(chosen)}>
                {say.rename}
              </MenuItem>
              <MenuItem icon="delete" onClick={() => remove(chosen)}>
                {t.common.delete}
              </MenuItem>
            </>
          )
        )}
      </Menu>
    </Screen>
  );
}
