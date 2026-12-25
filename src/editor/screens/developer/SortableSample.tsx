import { useState, type MouseEvent } from 'react';
import { sample } from './texts';
import { t } from '../../../i18n';
import { announce } from '../../../../lib/announce';
import List, { ListItem } from '@theme/ui/List';
import IconButton from '@theme/ui/IconButton';
import { Menu, MenuItem } from '@theme/ui/Menu';
import { useSortable, type SortInfo } from '@theme/behaviors/sortable/useSortable';
import { moveInfo, stepMove, type SortMove, type SortRow } from '@theme/behaviors/sortable/moveTree.mjs';

type Node = { name: string; children: Node[] };

const leaf = (name: string): Node => ({ name, children: [] });

function moved(tree: Node[], { id, parent, before }: SortMove) {
  let found: Node | undefined;
  const without = (list: Node[]): Node[] =>
    list.flatMap((n) => (n.name === id ? ((found = n), []) : [{ ...n, children: without(n.children) }]));
  const rest = without(tree);
  const put = (list: Node[]) => {
    const at = before === null ? list.length : list.findIndex((n) => n.name === before);
    return [...list.slice(0, at), found!, ...list.slice(at)];
  };
  const into = (list: Node[]): Node[] => list.map((n) => ({ ...n, children: n.name === parent ? put(n.children) : into(n.children) }));
  return parent === null ? put(rest) : into(rest);
}

const flat = (list: Node[], depth = 0): SortRow[] => list.flatMap((n) => [{ id: n.name, depth }, ...flat(n.children, depth + 1)]);

const say = ({ id, position, numberOfItems, level, cancelled }: SortInfo) =>
  announce(cancelled ? sample.notMoved(id) : sample.moved(id, position, numberOfItems, level));

export function SortableSample() {
  const [tree, setTree] = useState<Node[]>([
    { name: sample.pages, children: [leaf(sample.media)] },
    leaf(sample.versionNow),
    leaf(t.common.back),
  ]);
  const sort = useSortable({
    levels: Infinity,
    onMove: (move) => setTree((now) => moved(now, move)),
    say,
  });
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const shown = flat(tree);
  const item = (how: 'up' | 'down' | 'in' | 'out', icon: string, label: string) => {
    const move = menu && stepMove(shown, menu.id, how, Infinity);
    return (
      <MenuItem
        icon={icon}
        disabled={!move}
        onClick={() => {
          setTree((now) => moved(now, move!));
          say({ ...moveInfo(shown, move!), cancelled: false });
          setMenu(null);
        }}
      >
        {label}
      </MenuItem>
    );
  };
  const rows = (list: Node[], depth: number) =>
    list.map((node) => (
      <ListItem
        key={node.name}
        headline={node.name}
        onClick={() => {}}
        dragged={sort.dragged === node.name}
        actions={
          <>
            <IconButton icon="drag_indicator" label={t.text.dragBlock(node.name)} {...sort.handle} />
            <IconButton
              icon="more_vert"
              label={sample.moveMenu(node.name)}
              aria-haspopup="menu"
              aria-expanded={menu?.id === node.name}
              onClick={(e: MouseEvent<HTMLButtonElement>) => setMenu({ id: node.name, anchor: e.currentTarget })}
            />
          </>
        }
        {...(node.children.length ? { expand: true, expandOpen: true, expandToggle: { label: node.name, onToggle: () => {} } } : {})}
        {...sort.row(node.name, depth)}
      >
        {node.children.length > 0 && <List kind="segmented">{rows(node.children, depth + 1)}</List>}
      </ListItem>
    ));
  return (
    <>
      <List kind="segmented" expand ref={sort.list}>
        {rows(tree, 0)}
      </List>
      <Menu anchor={menu?.anchor ?? null} label={menu ? sample.moveMenu(menu.id) : ''} onClose={() => setMenu(null)}>
        {menu && (
          <>
            {item('up', 'arrow_upward', t.common.moveUp)}
            {item('down', 'arrow_downward', t.common.moveDown)}
            {item('in', 'arrow_forward', sample.moveIn)}
            {item('out', 'arrow_back', sample.moveOut)}
          </>
        )}
      </Menu>
    </>
  );
}
