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

Every claim below names the Material 3 tab it comes from.

## For writers

- Keep the `name` brief (Material 3, Guidelines tab).
- Limit the `description` to one to three lines (Material 3, Guidelines tab).
- Order items logically, for example alphabetically or numerically, and keep each item short and easy to scan (Material 3, Overview tab).
- Give every item the same parts. A list that mixes items with and without an `icon` or `image` is harder to scan, because the text no longer lines up. This is Morpheme's advice, not Material 3's.
- Material 3 puts leading visuals at the leading edge (Material 3, Guidelines tab). Use an `icon` or an `image`, not both: this is Morpheme's advice.
- Link an item with `url` when the whole item is one action, such as going to a page (Material 3, Specs tab, Configurations: "In a single-action list, each item is a single tappable area").
- Switch the `view` to `cards` when items need a large image or several actions. The data stays. See [Collections](../../develop/collections.md).

## For theme makers

- Separate the items of a contained list with gaps, not dividers. Use dividers only for an uncontained or complex list (Material 3, Guidelines tab). The segmented style does this with `--mo-list-segmented-gap`.
- Choose the style, standard or segmented, as a visual choice. It doesn't change how a list behaves (Material 3, Specs tab).
- Make the container height follow the number of lines, 56dp, 72dp or 88dp (Material 3, Overview tab).
- Keep a touch target of at least 48dp (Material 3, Specs tab).

## Adapting to the screen

Material 3 sets these rules (Guidelines tab, Adaptive design):

- Keep a line length of 40 to 60 characters, and up to 120 on large screens.
- On compact screens, a list runs edge to edge, and selecting an item opens its detail page.
- On medium and expanded screens, a list can sit beside its detail view.
- At larger breakpoints, a list can turn into a carousel or cards. In Morpheme the writer changes the `view`, and the data stays the same.

## What the list view doesn't draw

Material 3's Guidelines tab also covers selection lists (single-select with radio buttons, multi-select with checkboxes or switches), and multi-action lists. The Specs tab covers expand and collapse and swipe, and prints that swipe is "only available on Android Views" (Material 3, Specs tab, Interactions). The `list` view stores no selection or secondary action, so it draws none of them.
