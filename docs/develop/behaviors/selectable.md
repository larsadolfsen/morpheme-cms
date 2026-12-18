# Selectable

Selectable is the behavior that lets a person pick one or more parts of a list or a page, so that one action acts on all of them

A list whose rows select, and a bar that shows how many are selected:

```tsx
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { ListItem } from '@theme/ui/List';

function Entries({ entries, onRemove }) {
  const selection = useSelection({ order: entries.map((entry) => entry.id), spaceStarts: true });
  return (
    <>
      {selection.selecting && (
        <p>
          {selection.count} selected
          <button type="button" onClick={selection.clear}>Clear</button>
          <button type="button" onClick={() => onRemove(selection.keys)}>Remove</button>
        </p>
      )}
      <ul>
        {entries.map((entry) => (
          <ListItem key={entry.id} {...selection.row(entry.id)} headline={entry.name} />
        ))}
      </ul>
    </>
  );
}
```

## Overview

- One behavior for every part that selects: a list row, a card, a media tile, and a part of a page
- A selected part is in a state, not a component of its own: it takes its look from the component's [Material 3](https://m3.material.io/foundations/interaction/selection) tokens, and a checkbox shows which parts are selected
- Three ways to select: a checkbox, a key, and a long press on touch
- Ranges: Shift with a click or an arrow key selects every part in between, and a long press followed by a drag selects the parts the finger passes
- A selection never outlives its parts: a key that leaves the list leaves the selection
- A component attaches it and a block switches it on

## How it acts

| Step | What happens |
| :--- | :--- |
| Start | A person checks a part's checkbox, presses Space on a focused part, or long presses it on touch. The list is then selecting |
| Add | A click or a tap on a part toggles it. Shift with a click, or Shift with an arrow key, selects the parts between the last one picked and the one reached |
| Drag | After a long press, a drag over other parts selects them, or unselects them when the first part was selected. The list scrolls when the finger nears its top or bottom edge |
| Select all | Ctrl or Cmd with A, while selecting |
| Clear | Escape, the Back button of the browser or the device, or the code's `clear()`. Focus returns to the part picked last |
| Act | The code reads `keys` and does its action. After it removes the parts, `removed()` clears the selection and moves focus to the part now at the place of the first removed part |

- Space starts a selection only where the list sets `spaceStarts`, because a part may already use Space. Once something is selected, Space always toggles the focused part
- A list that is always selecting sets `primary`, so its parts show their checkboxes at once
- Typing in an input, a text area, a select, or editable text never selects, so Space and Ctrl+A keep their meaning there
- While a modal dialog is open, a list outside it doesn't react to keys. A list inside a dialog passes the dialog as `root`, and then only keys inside it count

On touch and with a mouse the checkbox appears differently. A mouse shows one on the part it points at or that has focus. Touch shows none until something is selected, and then every part shows one.

## Data

A list gives `useSelection` its parts in the order they appear, and it gets back what it needs to draw and read the selection:

| Argument | Type | Required | What it does |
| :--- | :--- | :--- | :--- |
| `order` | `string[]` | yes | The key of every part, in display order. A selected key that isn't in it any more is dropped |
| `enabled` | `boolean` | no | Turns the behavior off, for a list that selects only in one tab. Default `true` |
| `spaceStarts` | `boolean` | no | Lets Space start a selection. Default `false` |
| `primary` | `boolean` | no | The list is always in selection mode. Default `false` |
| `root` | `RefObject<Element>` | no | A dialog that holds the list. Keys count only inside it, and the browser's Back button isn't used to clear the selection |

| Returned | Type | What it holds |
| :--- | :--- | :--- |
| `keys` | `string[]` | The selected keys |
| `count`, `total` | `number` | How many are selected, and how many there are |
| `selecting` | `boolean` | Whether anything is selected, or `primary` is set |
| `row(key)` | `function` | The props for one part: `selectable`, `selecting`, `selected`, `onSelectedChange`, `onSelectDrag`, and the `data-selection` and `data-selection-key` attributes that tie the element to this list |
| `clear()`, `selectAll()`, `unselectAll()`, `removed()` | `function` | The actions in the table above |

### Selecting parts of a page

A page's `text` is a list of parts in order, and a part's place is its index in it. `blockSelection` holds the places a person selected, so any part of the screen can read and change them without a parent that owns the state:

| Member | What it does |
| :--- | :--- |
| `get()`, `places()`, `subscribe(listener)` | Read the selection, as `{ places, version }` or as the list of places, and listen for a change. They fit React's `useSyncExternalStore` |
| `set(places)`, `toggle(place)`, `clear()` | Change the selection. Setting the places it already holds does nothing |
| `own(change)`, `owned()` | Run a change that the code makes to the text itself. A text change made outside `own` clears the selection, and one made inside it keeps it |
| `refresh()` | Tell the listeners that the places stay but their parts changed |

The rules sit in `blockSelectionRules.mjs`, and they are pure functions so a test can check them without a browser:

| Rule | What it gives |
| :--- | :--- |
| `toggle(places, place)`, `range(places, parts, from, to)`, `allOf(parts)` | The places after a toggle, after a Shift range, and for Select all |
| `hideChoice(parts)` | Whether the action is Hide or Show for the selected parts, which parts it changes, and which stay shown |
| `removeChoice(parts)` | The parts that may go, and the parts that stay and remain selected |
| `groupMove(parts, places, by)` | Whether the selected parts can move up or down together, and where they are afterwards. They must be next to each other, and the part they move past must exist and not be locked |

## Code

The behavior is a hook, a store, and the pure rules they read. A component never writes `data-selection`: it spreads what `row(key)` returns.

1. Import the hook: `import { useSelection } from '@theme/behaviors/selectable/useSelection'`
2. Call it once per list, with the keys in display order
3. Spread `selection.row(key)` on the list item. The [list](../../components/list/overview.md) draws the checkbox, the selected state, and the long press from it
4. Show how many parts are selected while `selection.selecting` is `true`, with a way to clear them
5. Read `selection.keys` in the action. Call `selection.removed()` after the action removes the parts
6. Draw the selected state with the component's tokens, never in the behavior

A list item takes these tokens for a selected part:

| Token | What it sets |
| :--- | :--- |
| `--mo-comp-list-list-item-selected-container-color` | The container of a selected part |
| `--mo-comp-list-list-item-selected-label-text-color` | Its text |
| `--mo-comp-list-item-leading-icon-selected-color` | Its leading icon |

A block sets them on its own class, like any other token.

```css
.mo-block-files {
  --mo-comp-list-list-item-selected-container-color: var(--mo-sys-color-tertiary-container);
}
```

## Accessibility

- Keep another way: a part that selects on a long press must offer a checkbox or a key for the same action, so selecting never depends on touch. Every part that selects does
- A selecting list item is a checkbox for a screen reader: it gets `role="checkbox"` and `aria-checked`, and its own role comes back when nothing is selected
- Announce the count: show how many parts are selected in text, not in color alone, so a screen reader reads it when it changes
- Focus stays where it is while a person selects, and moves only when the selection is cleared or the selected parts are removed, so a keyboard user never loses their place

## Read more

- [Long press](long-press.md), the gesture that starts a selection on touch
- [List](../../components/list/overview.md), the component that attaches this behavior to its rows
- [Checkbox](../../components/checkbox/overview.md), the control that shows a part's state
- [Layers](../layers.md#behaviors): how a behavior differs from a component and a block
- [Accessibility](../../foundations/accessibility.md), for what every part must keep
- [Material 3: Selection](https://m3.material.io/foundations/interaction/selection), for what a selection is and which components take one

## What's missing

- Which components besides the list attach it, like the card and the media tile
- A setting that lets a block turn selecting on or off
- One name for a part's key: the list uses a string, and a page uses a place

## Open questions

None.
