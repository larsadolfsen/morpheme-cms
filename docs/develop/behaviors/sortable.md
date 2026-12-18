# Sortable

Sortable is the behavior that lets a person change the order of the parts in a list by dragging one, or by moving it up or down with a button

A list that moves an item one place up or down with buttons, which is the way that needs no pointer drag:

```tsx
import { movedList } from '@theme/behaviors/sortable/moveItem.mjs';

function Items({ items, onChange }) {
  const move = (from, to) => onChange(movedList(items, from, to));
  return items.map((item, i) => (
    <li key={item.id}>
      {item.name}
      <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} />
      <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} />
    </li>
  ));
}
```

## Overview

- One behavior for every list a person can reorder: the blocks of a page, the items of a list field, the links of a menu
- Material 3 has no sortable component. It treats the order as the [dragged state](https://m3.material.io/foundations/interaction/states/overview) and the pick-up-and-move [gesture](https://m3.material.io/foundations/interaction/gestures) of a component that exists, so the behavior has no look of its own
- A person lifts a part by its handle, with a mouse, a touch, or a pen. A component that selects on a [long press](long-press.md) keeps the long press for selecting
- Every drag has an alternative for one pointer: a move up and a move down button or menu item, so a person who can't drag still reorders
- A component attaches it, and a block switches it on

## How it acts

| Step | What happens |
| :--- | :--- |
| Lift | A pointer that goes down on the part's handle and moves lifts the part. The part rises to the dragged state and follows the pointer |
| Drag | The part follows the pointer up and down. Near the top or the bottom edge of the list the list scrolls, with the same edge rule as the long press |
| Target | A line shows the part the dragged one will go next to, above it or below it. Parts the dragged one may not pass, like a block a template locks, stop it before them |
| Drop | Releasing moves the part to the place it was over. A cancel, or the Escape key, puts it back |
| Move one place | The move up and move down buttons swap the part with its neighbour. The first part has no move up and the last has no move down |

The other parts don't move out of the way while a part is dragged. Only the line shows where it will land.

## Data

The behavior stores nothing. The list owns its order, and the behavior gives it the new place. It is three rules, all pure functions:

| Rule | Arguments | Result |
| :--- | :--- | :--- |
| `dragSteps(centres, self, y)` | The vertical centre of each part from top to bottom (the dragged part's too), the dragged part's index, and the pointer's vertical place | How many places the part moves: positive down, negative up. The parts whose centre is above the pointer are before it |
| `limitSteps(locked, self, steps)` | For each part whether it is locked, the dragged part's index, and the places wanted | The places the part may move. It stops before the first locked part it would pass |
| `movedList(list, from, to)` | A list and two places in it, next to each other for a move of one place | A copy of the list with the two items swapped, so a move of more places is repeated one place at a time. The list itself when either place isn't in it, and the list given is never changed |

## Code

The rules sit in `theme/behaviors/sortable/` as `.mjs` files so a test checks them without a browser: `blockDrag.mjs` holds `dragSteps` and `limitSteps`, and `moveItem.mjs` holds `movedList`.

1. Import the rules the part needs: `import { dragSteps, limitSteps } from '@theme/behaviors/sortable/blockDrag.mjs'`
2. On every pointer move, find the places with `dragSteps`, then cut them with `limitSteps` when some parts are locked
3. Draw the lifted part with the component's dragged state and show the line at the target part. Never draw it in the behavior
4. On drop, move the part one place at a time, as many times as `limitSteps` gave, each with `movedList` on neighbours
5. Offer the same move on move up and move down, with `movedList(list, i, i - 1)` and `movedList(list, i, i + 1)`

The dragged look comes from the component's own tokens, never from the behavior. In Material 3 the dragged state is a 0.16 state layer under elevation level 4.

## Accessibility

- Keep another way: a part that drags must offer move up and move down, as buttons or as menu items, for the same action. Material 3 asks for a single-pointer alternative for every drag
- A menu that moves a part must not cover the part
- The behavior takes no keyboard focus and sets no role. The handle is a button with a label that names the part, like "Drag Intro to move it"
- The Escape key cancels a drag, so a person who started one by mistake loses nothing

## Read more

- [Long press](long-press.md), the behavior that selects a part on a touch or a pen
- [List](../../components/list/overview.md), the component whose items a person can reorder
- [Accessibility](../../foundations/accessibility.md), for what every part must keep
- [Gestures](https://m3.material.io/foundations/interaction/gestures) in Material 3, for pick up and move
- [Cards](https://m3.material.io/components/cards/guidelines) in Material 3, for raising a part that moves

## What's missing

- Which other components attach it, like the card and the table row
- A setting that lets a block turn sorting on or off
- The same page for the other behaviors: selecting and editing in place

## Open questions

None.
