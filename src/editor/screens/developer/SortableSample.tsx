import { useState } from 'react';
import { sample } from './texts';
import { t } from '../../../i18n';
import { announce } from '../../../../lib/announce';
import List, { ListItem } from '@theme/ui/List';
import IconButton from '@theme/ui/IconButton';
import { useSortable } from '@theme/behaviors/sortable/useSortable';
import type { SortMove } from '@theme/behaviors/sortable/moveTree.mjs';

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

export function SortableSample() {
  const [tree, setTree] = useState<Node[]>([
    { name: sample.pages, children: [leaf(sample.media)] },
    leaf(sample.versionNow),
    leaf(t.common.back),
  ]);
  const sort = useSortable({
    levels: Infinity,
    onMove: (move) => setTree((now) => moved(now, move)),
    say: ({ id, position, count, level, cancelled }) =>
      announce(cancelled ? sample.notMoved(id) : sample.moved(id, position, count, level)),
  });
  const rows = (list: Node[], depth: number) =>
    list.map((node) => (
      <ListItem
        key={node.name}
        headline={node.name}
        onClick={() => {}}
        dragged={sort.dragged === node.name}
        actions={<IconButton icon="drag_indicator" label={t.text.dragBlock(node.name)} {...sort.handle} />}
        {...(node.children.length ? { expand: true, expandOpen: true, expandToggle: { label: node.name, onToggle: () => {} } } : {})}
        {...sort.row(node.name, depth)}
      >
        {node.children.length > 0 && <List kind="segmented">{rows(node.children, depth + 1)}</List>}
      </ListItem>
    ));
  return (
    <List kind="segmented" expand ref={sort.list}>
      {rows(tree, 0)}
    </List>
  );
}
