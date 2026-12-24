# Menu block

What the Menu block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `m6c2`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `MenuTabs` |
| `entryMode` | Text | Yes | `dynamic` |
| `source` | Reference | Yes | One menu, like `{ "@id": "k7d2" }` |
| `dropDowns` | Boolean | No | `true` gives items with sub-pages a drop-down. Without it, `false`. An item with no link has one either way |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `dropDowns` |

`MenuTabs` and `dropDowns` are Morpheme's choice. See [Deviations from schema.org](../../data-model.md#deviations-from-schemaorg).

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Breakpoints

A menu is navigation, so this block's breakpoints are the window's five widths, not the columns it covers. Compact is the base, and `breakpoints` holds only the changes, under `medium`, `expanded`, `large`, or `extraLarge`. See [Window and columns](../../../foundations/layout/breakpoints/overview.md#window-and-columns).

## Entries

The block stores no entries. It reads one for each item of its menu, with the item's label, its address when it has one, and whether it opens in a new tab. See the [menu's data](../../../components/navigation-rail/data.md).

## Example

```json
{
  "@type": "ItemList",
  "@id": "m6c2",
  "componentType": "MenuTabs",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" },
  "dropDowns": false,
  "breakpoints": {
    "expanded": {
      "dropDowns": true
    }
  }
}
```

## What it reads

- The menu its `source` names: each item's `name` or page name, its `about` or `url`, its `opensInNewTab`, and, for drop-downs, its `hasPart`

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one

## What's missing

None.

## Open questions

None.
