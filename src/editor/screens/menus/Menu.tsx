import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Button from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import { Menu as ActionMenu, MenuGroup, MenuItem as Action } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import { ask } from '../../../ask';
import FormFrame from '../../../FormFrame';
import { t } from '../../../i18n';
import { LoadingIndicator, ProblemNote } from '../../../ui';
import { menuList } from '../../data/save/github';
import type { Env } from '../../shell/App';
import Screen from '../../shell/Screen';
import ItemEditor, { type MenuPage } from './ItemEditor';
import { addedAfter, addedUnder, moved, movedIn, movedOut, placeOf, removed, replaced, type MenuItem } from './menuItems.mjs';

type Opened = { menu?: { '@id': string; name: string; hasPart?: MenuItem[] }; openedAt?: string; pages?: MenuPage[] };

type Editing = { item: MenuItem; place: (items: MenuItem[], item: MenuItem) => MenuItem[]; opener: HTMLElement | null };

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

  const dirty = !!opened && JSON.stringify(items) !== JSON.stringify(opened.menu.hasPart ?? []);
  const save = async () => {
    setSaving(true);
    try {
      show(await menuList<Opened>('save', { menu: { ...opened!.menu, hasPart: items }, openedAt: opened!.openedAt }));
      return true;
    } catch (e) {
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  if (!opened)
    return (
      <Screen title={t.common.parts.menu} back={back}>
        {problem ? <ProblemNote alert>{problem}</ProblemNote> : <LoadingIndicator>{t.app.loading}</LoadingIndicator>}
      </Screen>
    );

  const pageOf = (item: MenuItem) => opened.pages.find((page) => page.id === item.about?.['@id']);
  const nameOf = (item: MenuItem) => item.name ?? pageOf(item)?.name ?? say.newItem;

  const create = (place: (items: MenuItem[], item: MenuItem) => MenuItem[], opener: HTMLElement | null) => {
    made.current += 1;
    setEditing({ item: { '@type': 'SiteNavigationElement', '@id': `new-${made.current}` }, place, opener });
  };
  const change = (next: MenuItem[]) => {
    setActions(null);
    setItems(next);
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

  const row = (item: MenuItem) => {
    const name = nameOf(item);
    const props = {
      leadingIcon: item.icon,
      headline: name,
      supporting: pageOf(item)?.url ?? item.url ?? say.noLink,
      truncate: true,
      trailingIcon: item.opensInNewTab ? 'open_in_new' : undefined,
      onClick: (e: MouseEvent<HTMLElement>) => edit(item, e.currentTarget),
      actions: (
        <Tooltip text={say.actions(name)}>
          <IconButton
            icon="more_vert"
            label={say.actions(name)}
            aria-haspopup="menu"
            onClick={(e: MouseEvent<HTMLButtonElement>) => setActions({ anchor: e.currentTarget, item })}
          />
        </Tooltip>
      ),
    };
    if (!item.hasPart?.length) return <ListItem key={item['@id']} {...props} />;
    return (
      <ListItem
        key={item['@id']}
        {...props}
        expand
        expandProps={{ onClick: editFromHead(item) }}
        expandOpen={!folded.has(item['@id'])}
        expandToggle={{ label: say.subItemsOf(name), onToggle: () => fold(item['@id']) }}
      >
        <List kind="segmented">{item.hasPart.map(row)}</List>
      </ListItem>
    );
  };

  const chosen = actions?.item;
  const place = chosen && placeOf(items, chosen['@id']);
  return (
    <FormFrame title={opened.menu.name} back={back} dirty={dirty} saving={saving} onSave={save}>
      {items.length ? (
        <List kind="segmented" expand>
          {items.map(row)}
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
        {chosen && place && (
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
              <Action icon="arrow_upward" disabled={place.index === 0} onClick={() => change(moved(items, chosen['@id'], -1))}>
                {t.common.moveUp}
              </Action>
              <Action
                icon="arrow_downward"
                disabled={place.index === place.list.length - 1}
                onClick={() => change(moved(items, chosen['@id'], 1))}
              >
                {t.common.moveDown}
              </Action>
              <Action icon="format_indent_increase" disabled={place.index === 0} onClick={() => change(movedIn(items, chosen['@id']))}>
                {say.moveIn}
              </Action>
              <Action icon="format_indent_decrease" disabled={!place.parent} onClick={() => change(movedOut(items, chosen['@id']))}>
                {say.moveOut}
              </Action>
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
          onApply={(item) => setItems((now) => editing.place(now, item))}
          onClose={() => setEditing(null)}
        />
      )}
    </FormFrame>
  );
}
