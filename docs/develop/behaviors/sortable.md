# Sortable

Sortable is the behavior that lets a person pick up a part of a list and move it, by dragging it or from a menu

A list a person can reorder, with sub-items:

```tsx
import List, { ListItem } from '@theme/ui/List';
import IconButton from '@theme/ui/IconButton';
import { useSortable } from '@theme/behaviors/sortable/useSortable';

function Items({ items, onMove, announce }) {
  const sort = useSortable({
    levels: 2,
    onMove,
    say: ({ id, position, numberOfItems, level, cancelled }) =>
      announce(cancelled ? `${id} not moved` : `${id} moved to ${position} of ${numberOfItems}, level ${level}`),
  });
  const rows = (list, depth) =>
    list.map((item) => (
      <ListItem
        key={item.id}
        headline={item.name}
        dragged={sort.dragged === item.id}
        actions={<IconButton icon="drag_indicator" label={`Drag ${item.name} to move it`} {...sort.handle} />}
        {...(item.items.length
          ? { expand: true, expandOpen: true, expandToggle: { label: item.name, onToggle: () => {} } }
          : { onClick: () => {} })}
        {...sort.row(item.id, depth)}
      >
        {item.items.length > 0 && <List kind="segmented">{rows(item.items, depth + 1)}</List>}
      </ListItem>
    ));
  return (
    <List kind="segmented" expand ref={sort.list}>
      {rows(items, 0)}
    </List>
  );
}
```

## Overview

- One behavior for every list a person can reorder, like the links of a menu
- A finger or a pen picks up a row with a long press, and a mouse drags it by its handle
- The other rows make room, so the gap shows where the row will land
- Where a list has sub-items, a drag to the side changes the level
- Material 3 has no sortable component. The behavior uses its pick-up-and-move [gesture](https://m3.material.io/foundations/interaction/gestures) and its [dragged state](https://m3.material.io/foundations/interaction/states/applying-states), and has no look of its own
- Every drag has an alternative for one pointer, like menu items that move the row

## How it acts

| Step | What happens |
| :--- | :--- |
| Lift with a finger or a pen | Holding a row for 500 ms picks it up, with a short vibration where the device has one. Moving more than 10 px before that cancels, so a scroll never moves a row |
| Lift with a mouse | Dragging the row's handle picks it up. The handle shows only where the device's main pointer is a mouse |
| Drag | The row rises to the dragged state and follows the pointer up and down, with its sub-items. The other rows make room. Near the top or the bottom edge the list's scroll container scrolls |
| Level | Each 48 px dragged toward the end of the line moves the row one level in, under the row above, and toward the start moves it out. The row shows its new indent before you let go. In a right-to-left language, the directions are mirrored |
| Drop | Releasing moves the row to the gap. A tap or a click on a row that didn't move still opens it |
| Cancel | The Escape key, or a cancel from the device, puts the row back |

- **Parents and sub-items:** a row never lands between a parent and its sub-items at a level that would split them, never goes deeper than the list allows, and never drops into a closed row. A part that may not be passed, like a block a template locks, stops the dragged one before it
- **Lists that select:** a list that selects on a [long press](long-press.md) keeps the long press for selecting, and moves its rows with buttons or menu items
- **Levels:** the sideways drag is Morpheme's choice, on top of pick up and move

## Data

The behavior stores nothing. The list owns its order and its levels, and the behavior tells it where a row goes.

`useSortable` takes:

| Option | Type | Required | What it does |
| :--- | :--- | :--- | :--- |
| `levels` | `number` | no | The deepest level of sub-items. `0`, the default, turns the sideways drag off. `Infinity` sets no limit |
| `onMove` | `(move: { id, parent, before }) => void` | yes | Put the row `id`, with its sub-items, under `parent` (`null` is the top level), before the sibling `before` (`null` is last) |
| `say` | `(info: { id, position, numberOfItems, level, cancelled }) => void` | yes | Announce the new place after a move, or the old one after a cancel, to a screen reader, for example in a polite live region. `position` and `level` count from 1 |

It returns:

| Name | What it's for |
| :--- | :--- |
| `list` | The `ref` of the outer list. One call covers a list and every list nested in it |
| `row(id, depth, below)` | Spread on each row. `id` is unique and stays the same after a move. `depth` is the row's level, from 0. `below` is how many levels of sub-items a closed row hides |
| `handle` | Spread on the row's handle button |
| `dragged` | The `id` of the row in the air, or `null`. Give it to the row's dragged state |

The same moves work without a drag, as pure functions in `moveTree.mjs`. `rows` is the list as shown, top to bottom, each as `{ id, depth, below }`:

| Rule | Result |
| :--- | :--- |
| `stepMove(rows, id, how, levels)` | The move for `'up'`, `'down'`, `'in'`, or `'out'`, in the shape `onMove` takes, or `null` when the row can't go that way |
| `moveInfo(rows, move)` | The `position`, `numberOfItems`, and `level` to announce |

A list that only swaps neighbors uses `movedList(list, from, to)` from `moveItem.mjs`: a copy of the list with the two items swapped.

## Code

1. Call `useSortable` once, where the outer list is drawn
2. Give `sort.list` to the list, and spread `sort.row` on every row. A row is a list item, or nested in one
3. Set the row's `dragged` from `sort.dragged`
4. Put a button with `sort.handle` in the row's actions, with a label that names the row. A button can't sit inside a row that is a button itself
5. In `onMove`, move the item in your data. Use the same function for your menu items, with `stepMove`

The dragged look comes from the component's own tokens, never from the behavior. In Material 3 the dragged state is a 0.16 state layer under elevation level 4. Rows glide with the `--mo-sys-motion-spring-default-spatial` token, and jump where a person prefers reduced motion.

## Accessibility

- Keep another way: a part that drags must offer the same moves as buttons or menu items, including in and out where the list has levels. Material 3 asks for a single-pointer alternative for every drag
- A menu that moves a row must not cover the row
- Announce the new place in `say`: the behavior calls it after every drop that moved a row and after every cancel
- The handle is a button with a label that names the row, like "Drag Intro to move it"

## Read more

- [Long press](long-press.md), the behavior that selects a part on a touch or a pen
- [List](../../components/list/overview.md), the component whose items a person can reorder
- [Accessibility](../../foundations/accessibility.md), for what every part must keep
- [Gestures](https://m3.material.io/foundations/interaction/gestures) in Material 3, for pick up and move
- [Applying states](https://m3.material.io/foundations/interaction/states/applying-states) in Material 3, for the dragged state

## What's missing

- Which components besides the list attach it, like the card and the table row
- A setting that lets a block turn sorting on or off
- Moving several rows at once

## Open questions

None.
