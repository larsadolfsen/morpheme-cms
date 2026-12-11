# List guidelines

These guidelines say what to put in a list and how a list adapts to the screen, for writers and theme makers.

```block
"@type": ItemList
view: list
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
    url: /security/
```

## For writers

- Keep the `name` brief.
- Limit the `description` to one to three lines.
- Order items logically, for example alphabetically or numerically, and keep each item short and easy to scan.
- Give every item the same parts, and show icons, text and actions in a consistent format. Put the supporting visual and the label in the same position in each item, and don't vary the position of elements within a list. A list that mixes items with and without an `icon` or `image` is harder to scan, because the text no longer lines up.
- Put leading visuals at the leading edge. Use an `icon` or an `image`, not both: this is Morpheme's advice.
- Link an item with `url` when the whole item is one action, such as going to a page. In a single-action list, each item is a single tappable area.
- Pick `variant: standard` or `variant: segmented`. The variant is a visual choice and doesn't change how a list behaves.
- Limit how many rows show when the list is long. The rest sit behind a Show more button.
- Add one text button under the last row for the one action that belongs to the whole list.
- Switch the `view` to `cards` when items need a large image or several actions. The data stays. See [Collections](../../develop/collections.md).

## For theme makers

- Separate the items of a contained list with gaps, not dividers. Use dividers only for an uncontained or complex list. The segmented variant does this with `--mo-list-segmented-gap`.
- Let the tallest element within an item determine the item's height: 56dp, 72dp or 88dp.
- Keep a touch target of at least 48dp.

## Adapting to the screen

These rules adapt a list to the screen:

- Keep a line length of 40 to 60 characters, and up to 120 on large screens.
- On compact screens, a list runs edge to edge, and selecting an item opens its detail page.
- On medium and expanded screens, a list can sit beside its detail view.
- At larger breakpoints, a list can turn into a carousel or cards. In Morpheme the writer changes the `view`, and the data stays the same.

## What the list view doesn't draw

Material 3 also covers selection lists (single-select with radio buttons, multi-select with checkboxes or switches), multi-action lists, expand and collapse, and swipe. Swipe is only available on Android Views. The `list` view draws none of them.

## Read more

- [Collections](../../develop/collections.md): the views an `ItemList` can use.
- [Lists guidelines](https://m3.material.io/components/lists/guidelines) in Material Design 3: what to put in a list, dividers, selection and adaptive design.
- [Lists overview](https://m3.material.io/components/lists/overview) in Material Design 3: when to use a list and how to order its items.
- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: container heights, touch targets and the segmented style.
