# FAB menu

What a FAB menu stores and reads: its names, values, and fields

On the site, a FAB menu shows an [action button](../../data/globals.md#morphemes-promotions) when it has 2 to 6 actions, with `componentType: FabMenu`. The editor stores nothing for its own FAB menus.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `componentType` | Text | Yes | `FabMenu`, on the action button |
| `potentialAction` | List of actions | Yes | Two to six actions, each with `@id`, `name`, `target`, and `icon` |

Each action is one item of the menu. See [Extended FAB data](../extended-fab/data.md) for every name and an example.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Extended FAB data](../extended-fab/data.md), for the action button

## What's missing

- Where the label and the icon of the FAB itself come from, when it opens a menu

## Open questions

None.
