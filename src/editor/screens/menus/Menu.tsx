import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Button from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import { Menu as ActionMenu, MenuGroup, MenuItem as Action } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import { moveInfo, stepMove, type SortMove } from '@theme/behaviors/sortable/moveTree.mjs';
import { useSortable, type SortInfo } from '@theme/behaviors/sortable/useSortable';
import { announce } from '../../../../lib/announce';
import { navItems } from '../../../../site/header.mjs';
import { accepted, ask } from '../../../ask';
import type { BlockProps } from '../../../blocks';
import FormFrame, { savedStatus } from '../../shell/FormFrame';
import { locale, t } from '../../../i18n';
import { shownIn, warningsOf } from '../../../standard/tabs/logic.mjs';
import { menuTabsOf } from '../../../standard/tabs/view';
import { LoadingIndicator, ProblemNote } from '../../../ui';
import { menuList, type MenuState } from '../../data/save/github';
import type { Env } from '../../shell/App';
import Screen from '../../shell/Screen';
import ItemEditor, { type MenuPage } from './ItemEditor';
import { addedAfter, addedUnder, movedTo, placeOf, removed, replaced, rowsOf, withoutLink, type MenuItem } from './menuItems.mjs';

type Opened = {
  menu?: { '@id': string; name: string; hasPart?: MenuItem[] };
  openedAt?: string;
  state?: MenuState;
  pages?: MenuPage[];
  tabs?: BlockProps[];
};

type Editing = { item: MenuItem; place: (items: MenuItem[], item: MenuItem) => MenuItem[]; opener: HTMLElement | null };

export const stateLine: Record<MenuState, string> = {
  draft: t.forms.versions.draftLine,
  waiting: t.forms.versions.waitingLine,
  published: t.forms.versions.live,
};

export default function Menu({ id, env }: { id: string; env: Env }) {
  const say = t.common.menus;
  const back = { href: '#global/menu', label: t.common.parts.menu };
  const [opened, setOpened] = useState<Required<Opened>>();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const [actions, setActions] = useState<{ anchor: HTMLElement; item: MenuItem } | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const made = useRef(0);

  const show = (answer: Opened) => {
    if (!answer.menu) return;
    setOpened((now) => ({ ...now, ...answer }) as Required<Opened>);
    setItems(answer.menu.hasPart ?? []);
  };
  useEffect(() => {
    menuList<Opened>('open', { id }).then(show, (e: Error) => setProblem(e.message));
  }, [id]);

  const pageOf = (item: MenuItem) => opened?.pages.find((page) => page.id === item.about?.['@id']);
  const nameOf = (item: MenuItem) => item.name ?? pageOf(item)?.name ?? say.newItem;
  const announceMove = ({ id: itemId, position, numberOfItems, level, cancelled }: SortInfo) => {
    const place = placeOf(items, itemId)!;
    const name = nameOf(place.list[place.index]);
    announce(cancelled ? say.notMoved(name) : say.moved(name, position, numberOfItems, level));
  };
  const allowed = (next: MenuItem[]) => {
    const pages = new Map(opened?.pages.map((page) => [page.id, page]));
    const shown = (props: BlockProps, list: MenuItem[]) => {
      const drawnItems = navItems(list, pages);
      return {
        ...shownIn(props, (drawn) => menuTabsOf(drawn, { items: drawnItems }, undefined)),
        unlinked: withoutLink(list, pages),
      };
    };
    const warnings = (opened?.tabs ?? []).flatMap((props) =>
      warningsOf(shown(props, items), shown(props, next), { say: t.blocks.tabs, locale, place: t.blocks.tabs.inMenuBlock }),
    );
    return accepted([...new Map(warnings.map((warning) => [warning.title + warning.text, warning])).values()]);
  };
  const move = (to: SortMove) => {
    const open = new Set(folded);
    if (to.parent) open.delete(to.parent);
    const next = movedTo(items, to);
    setFolded(open);
    setItems(next);
    void allowed(next).then((ok) => {
      if (ok) return;
      setItems(items);
      setFolded(folded);
      const place = placeOf(items, to.id)!;
      announce(say.notMoved(nameOf(place.list[place.index])));
    });
    return rowsOf(next, open);
  };
  const sort = useSortable({ levels: Infinity, onMove: move, say: announceMove });

  const dirty = !!opened && JSON.stringify(items) !== JSON.stringify(opened.menu.hasPart ?? []);
  const send = async (action: 'save' | 'publish') => {
    setSaving(true);
    try {
      show(await menuList<Opened>(action, { menu: { ...opened!.menu, hasPart: items }, openedAt: opened!.openedAt }));
      return true;
    } catch (e) {
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const save = () => send('save');

  if (!opened)
    return (
      <Screen title={t.common.parts.menu} back={back}>
        {problem ? <ProblemNote alert>{problem}</ProblemNote> : <LoadingIndicator>{t.app.loading}</LoadingIndicator>}
      </Screen>
    );

  const create = (place: (items: MenuItem[], item: MenuItem) => MenuItem[], opener: HTMLElement | null) => {
    made.current += 1;
    setEditing({ item: { '@type': 'SiteNavigationElement', '@id': `new-${made.current}` }, place, opener });
  };
  const remove = async (item: MenuItem) => {
    setActions(null);
    const children = item.hasPart?.length;
    const question = children ? t.forms.removeWithChildren(nameOf(item), children) : t.forms.removeQuestion(nameOf(item));
    if (await ask(question, t.common.remove)) setItems((now) => removed(now, item['@id']));
  };
  const fold = (itemId: string) => {
    const next = new Set(folded);
    if (!next.delete(itemId)) next.add(itemId);
    setFolded(next);
  };

  const edit = (item: MenuItem, opener: HTMLElement) => setEditing({ item, place: replaced, opener });
  const editFromHead = (item: MenuItem) => (e: MouseEvent<HTMLElement>) => {
    const target = e.target as Element;
    const head = target.closest<HTMLElement>('.mo-list__item-expand-summary');
    if (head?.parentElement === e.currentTarget && !target.closest('button')) edit(item, head);
  };

  const rows = rowsOf(items, folded);
  const row = (item: MenuItem, depth: number) => {
    const itemId = item['@id'];
    const name = nameOf(item);
    const props = {
      leadingIcon: item.icon,
      headline: name,
      supporting: pageOf(item)?.url ?? item.url ?? say.noLink,
      truncate: true,
      trailingIcon: item.opensInNewTab ? 'open_in_new' : undefined,
      onClick: (e: MouseEvent<HTMLElement>) => edit(item, e.currentTarget),
      dragged: sort.dragged === itemId,
      actions: (
        <>
          <IconButton icon="drag_indicator" label={t.text.dragBlock(name)} {...sort.handle} />
          <Tooltip text={say.actions(name)}>
            <IconButton
              icon="more_vert"
              label={say.actions(name)}
              aria-haspopup="menu"
              onClick={(e: MouseEvent<HTMLButtonElement>) => setActions({ anchor: e.currentTarget, item })}
            />
          </Tooltip>
        </>
      ),
      ...sort.row(itemId, depth, rows.find((shown) => shown.id === itemId)?.below),
    };
    if (!item.hasPart?.length) return <ListItem key={itemId} {...props} />;
    return (
      <ListItem
        key={itemId}
        {...props}
        expand
        expandProps={{ onClick: editFromHead(item) }}
        expandOpen={!folded.has(itemId)}
        expandToggle={{ label: say.subItemsOf(name), onToggle: () => fold(itemId) }}
      >
        <List kind="segmented">{item.hasPart.map((child) => row(child, depth + 1))}</List>
      </ListItem>
    );
  };

  const chosen = actions?.item;
  const moveAction = (how: 'up' | 'down' | 'in' | 'out', icon: string, label: string) => {
    const to = chosen && stepMove(rows, chosen['@id'], how, Infinity);
    const run = () => {
      setActions(null);
      announceMove({ ...moveInfo(move(to!), to!), cancelled: false });
    };
    return (
      <Action icon={icon} disabled={!to} onClick={run}>
        {label}
      </Action>
    );
  };
  return (
    <FormFrame
      title={opened.menu.name}
      back={back}
      status={saving ? savedStatus({ saving }) : stateLine[opened.state]}
      dirty={dirty}
      saving={saving}
      onSave={save}
      publish={{
        label: dirty || opened.state !== 'published' ? t.forms.versions.publish : undefined,
        onPublish: () => send('publish'),
      }}
    >
      {items.length ? (
        <List kind="segmented" expand ref={sort.list}>
          {items.map((item) => row(item, 0))}
        </List>
      ) : (
        <p className="mo-typescale-body-medium">{say.empty}</p>
      )}
      <div>
        <Button
          kind="text"
          icon="add"
          onClick={(e: MouseEvent<HTMLButtonElement>) => create((now, item) => [...now, item], e.currentTarget)}
        >
          {say.addItem}
        </Button>
      </div>
      <ActionMenu anchor={actions?.anchor ?? null} label={chosen ? say.actions(nameOf(chosen)) : ''} onClose={() => setActions(null)}>
        {chosen && (
          <>
            <MenuGroup>
              <Action
                icon="add"
                onClick={() => {
                  setActions(null);
                  create((now, item) => addedAfter(now, chosen['@id'], item), actions!.anchor);
                }}
              >
                {say.addItem}
              </Action>
              <Action
                icon="subdirectory_arrow_right"
                onClick={() => {
                  setActions(null);
                  create((now, item) => addedUnder(now, chosen['@id'], item), actions!.anchor);
                }}
              >
                {say.addSubItem}
              </Action>
            </MenuGroup>
            <MenuGroup>
              {moveAction('up', 'arrow_upward', t.common.moveUp)}
              {moveAction('down', 'arrow_downward', t.common.moveDown)}
              {moveAction('in', 'format_indent_increase', say.moveIn)}
              {moveAction('out', 'format_indent_decrease', say.moveOut)}
            </MenuGroup>
            <MenuGroup>
              <Action icon="delete" onClick={() => remove(chosen)}>
                {t.common.remove}
              </Action>
            </MenuGroup>
          </>
        )}
      </ActionMenu>
      {editing && (
        <ItemEditor
          key={editing.item['@id']}
          item={editing.item}
          pages={opened.pages}
          env={env}
          opener={editing.opener}
          onApply={async (item) => {
            const next = editing.place(items, item);
            const ok = await allowed(next);
            if (ok) setItems(next);
            return ok;
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </FormFrame>
  );
}
