import { useEffect, useState, type MouseEvent } from 'react';
import IconButton from '@theme/ui/IconButton';
import { ListItem } from '@theme/ui/List';
import { Menu, MenuItem } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import { config } from '@site/config';
import HeaderSettings from './HeaderSettings';
import { ask } from './ask';
import { CreateFab } from './editor/components/CreateFab';
import { headerList, type HeaderEntry, type RepoFile } from './editor/data/save/github';
import { backFrom } from './editor/data/settings/site';
import type { Env } from './editor/shell/App';
import Screen from './editor/shell/Screen';
import { t } from './i18n';
import { Group, LoadingIndicator, ProblemNote } from './ui';

const back = backFrom('header');
const fileForm = 'global/header/file';

type Row = Omit<HeaderEntry, 'id'> & { id: string | null };

const readyMade = [
  ['small', 'web_asset'],
  ['mediumFlexible', 'title'],
  ['largeFlexible', 'format_size'],
  ['search', 'search'],
] as const;

export default function HeaderList({ env, files }: { env: Env; files: RepoFile[] }) {
  const [headers, setHeaders] = useState<HeaderEntry[] | null>();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState<{ anchor: HTMLElement; header?: Row } | null>(null);

  async function run(action: string, input?: object) {
    setMenu(null);
    setBusy(true);
    try {
      setHeaders((await headerList(action, input)).headers ?? null);
    } catch (e) {
      setProblem((e as Error).message);
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => void run('list'), []);

  if (headers === null) return <HeaderSettings env={env} />;

  const json = (path: string) => JSON.parse(files.find((f) => f.path === path)?.text ?? '{}');
  const fromFiles = (name: string) => ({ name, header: json(`${config.folders.data}/header.json`), menu: json(config.menu) });
  const copy = ({ id, name }: Row) => {
    const copied = t.common.headers.copyOf(name);
    return id ? run('copy', { id, name: copied }) : run('create', fromFiles(copied));
  };
  const archive = async ({ id, name, usedOn }: Row) => {
    setMenu(null);
    if (usedOn.length && !(await ask(t.common.headers.archiveAsk(name, usedOn.length), t.common.headers.archive))) return;
    await run('archive', { id });
  };

  const row = (header: Row) => (
    <ListItem
      key={header.id ?? fileForm}
      headline={header.name}
      supporting={[
        header.default && t.common.headers.default,
        header.usedOn.length ? t.common.headers.usedOn(header.usedOn.join(', ')) : !header.default && t.common.headers.unused,
        header.id === null && t.common.headers.files,
      ]
        .filter(Boolean)
        .join(' · ')}
      href={header.id ? undefined : `#${fileForm}`}
      actions={
        <Tooltip text={t.common.headers.actions(header.name)}>
          <IconButton
            icon="more_vert"
            label={t.common.headers.actions(header.name)}
            aria-haspopup="menu"
            onClick={(e: MouseEvent<HTMLButtonElement>) => setMenu({ anchor: e.currentTarget, header })}
          />
        </Tooltip>
      }
    />
  );

  const active = headers?.filter((header) => !header.archived) ?? [];
  const archived = headers?.filter((header) => header.archived) ?? [];
  const chosen = menu?.header;
  const create = (key: (typeof readyMade)[number][0]) =>
    run('create', { name: t.common.headers.name, readyMade: key, searchName: t.common.headers.searchName });
  return (
    <Screen title={t.common.parts.header} back={back}>
      {headers === undefined ? (
        problem ? (
          <ProblemNote alert>{problem}</ProblemNote>
        ) : (
          <LoadingIndicator>{t.app.loading}</LoadingIndicator>
        )
      ) : (
        <>
          <Group>
            {row({
              id: null,
              name: t.common.headers.main,
              default: !headers.some((header) => header.default),
              archived: false,
              usedOn: [],
            })}
            {active.map(row)}
          </Group>
          {archived.length > 0 && <Group title={t.common.headers.archived}>{archived.map(row)}</Group>}
          <CreateFab label={t.common.headers.new} busy={busy} onClick={(e) => setMenu({ anchor: e.currentTarget })} />
        </>
      )}
      <Menu
        anchor={menu?.anchor ?? null}
        label={chosen ? t.common.headers.actions(chosen.name) : t.common.headers.new}
        onClose={() => setMenu(null)}
      >
        {menu && !chosen ? (
          readyMade.map(([key, icon]) => (
            <MenuItem key={key} icon={icon} onClick={() => create(key)}>
              {t.common.headers.readyMade[key]}
            </MenuItem>
          ))
        ) : chosen?.archived ? (
          <MenuItem icon="unarchive" onClick={() => run('restore', { id: chosen.id })}>
            {t.common.headers.restore}
          </MenuItem>
        ) : (
          chosen && (
            <>
              {!chosen.default && (
                <MenuItem icon="check" onClick={() => run('makeDefault', { id: chosen.id })}>
                  {t.common.headers.makeDefault}
                </MenuItem>
              )}
              <MenuItem icon="content_copy" onClick={() => copy(chosen)}>
                {t.common.headers.copy}
              </MenuItem>
              {chosen.id !== null && !chosen.default && (
                <MenuItem icon="archive" onClick={() => archive(chosen)}>
                  {t.common.headers.archive}
                </MenuItem>
              )}
            </>
          )
        )}
      </Menu>
    </Screen>
  );
}
