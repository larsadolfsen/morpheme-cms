# Long press

A long press is the behavior that lets a person hold a finger on a row, a card, or a tile to select it, and keep dragging to select more

A list row that selects on a long press, and on a tap once something is selected:

```tsx
import { useLongPress } from '@theme/behaviors/long-press/longPress';

function Row({ entry, selected, anySelected, onSelectedChange, onSelectDrag }) {
  const press = useLongPress(() => onSelectedChange(!selected), anySelected, onSelectDrag);
  return (
    <li {...press} aria-selected={selected}>
      {entry.name}
    </li>
  );
}
```

## Overview

- One behavior for every part that selects: a list row, a card, a media tile
- Touch and pen only: a mouse never long presses, and a person with a mouse selects with a checkbox or a key
- Holding for 500 ms runs the action, with a short vibration where the device has one
- Moving more than 10 px before that cancels the press, so a scroll never selects
- A component attaches it and a block switches it on, and it has no look of its own: the selected, pressed, and dragged states come from the component's [Material 3](https://m3.material.io/foundations/interaction/states/overview) tokens

## How it acts

| Step | What happens |
| :--- | :--- |
| Press | A touch or a pen goes down on the part. A mouse, and a second finger while no press is running, are ignored |
| Hold | After 500 ms the action runs once, and the device vibrates for 10 ms |
| Move | A move of more than 10 px, a release, a cancel, or leaving the part before 500 ms stops the press |
| Second finger | A second finger that goes down while the first is still pressing runs the action at once, so a person can select with two fingers without waiting |
| Drag | When the part has a drag handler, holding past 500 ms starts a drag. The handler gets the finger's position on every move and on every frame, so it can scroll near an edge. Releasing, or a cancel, ends the drag |
| Click | The click that follows a long press is swallowed, so the press doesn't also open the part. While something is selected, a tap runs the action instead of opening the part |

The context menu a long press opens on touch devices is cancelled for the part, so the press never shows both.

## Data

The behavior stores nothing. A part gives it three things:

| Argument | Type | Required | What it does |
| :--- | :--- | :--- | :--- |
| `action` | `() => void` | no | What a long press does, like toggling the part's selection. Without it the behavior does nothing and returns `undefined` |
| `tapToo` | `boolean` | no | When `true`, a tap runs the action as well. A part sets it while anything in its list is selected. Default `false` |
| `onDrag` | `(x: number, y: number) => void` | no | Turns on the drag after the hold. `x` and `y` are the finger's position in the window |

## Code

It is one hook, `useLongPress`, and a few pure rules it reads. A component spreads what the hook returns on the element it makes press-able. The rules sit in `longPressRules.mjs` so a test can check them without a browser.

1. Import the hook: `import { useLongPress } from '@theme/behaviors/long-press/longPress'`
2. Call it in the component with the action, and the other two arguments when the part selects or drags
3. Spread the result on the part's element: `<li {...press}>`. It adds the pointer, click, and context menu handlers, and sets `draggable` to `false`
4. Draw the selected state with the component's own tokens, never in the behavior

`edgeScroll(y, top, bottom)` in `longPressRules.mjs` gives how far to scroll a list while a drag is near its top or bottom edge. It starts 72 px from the edge and gives at most 16 px per frame.

## Accessibility

- Keep another way: a part that selects on a long press must offer a checkbox or a key for the same action, so a person without touch, or without a steady hand, can reach it
- The behavior takes no keyboard focus and sets no role. The part keeps its own role and its selected state, like `aria-selected` or a checked checkbox
- The hold is 500 ms and the cancel distance is 10 px, so a tremor doesn't select and a slow press still does

## Read more

- [Layers](../layers.md#behaviors), for how a behavior differs from a component and a block
- [List](../../components/list/overview.md), the component that attaches this behavior to its rows
- [Accessibility](../../foundations/accessibility.md), for what every part must keep
- [Gestures](https://m3.material.io/foundations/interaction/gestures) in Material 3, for the long press as a gesture

## What's missing

- The same page for the other behaviors: the ripple, the focus ring, selecting, and dragging to reorder
- Which other components attach it, like the card
- A setting that lets a block turn the long press on or off

## Open questions

None.
