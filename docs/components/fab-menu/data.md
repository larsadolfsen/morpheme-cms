# FAB menu

What a FAB menu stores and reads: its names, values, and fields

On the site, a FAB menu shows an [action button](../../data/globals.md#morphemes-promotions) when it has 2 to 6 actions, with `componentType: FabMenu`. The editor stores nothing for its own FAB menus.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `componentType` | Text | Yes | `FabMenu`, on the action button |
| `name` | Text | Yes | What the actions have in common, like `Contact us`. It's the name of the FAB and of the list |
| `icon` | Text | Yes | The name of a Material Symbols icon for the FAB, like `forum` |
| `potentialAction` | List of actions | Yes | Two to six actions, each with `@id`, `name`, `target`, and `icon` |

Each action is one item of the menu. See [Extended FAB data](../extended-fab/data.md#action) for the names an action has, and for the names an action button has with any number of actions.

## Example

An action button with three actions, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "m5t2",
  "componentType": "FabMenu",
  "isPartOf": { "@id": "site" },
  "name": "Contact us",
  "icon": "forum",
  "potentialAction": [
    { "@id": "c1k7", "name": "Call", "target": "tel:+4512345678", "icon": "call" },
    { "@id": "c2r4", "name": "Email", "target": "mailto:hello@example.com", "icon": "mail" },
    { "@id": "c3w9", "name": "Book an appointment", "target": "/book/", "icon": "calendar_today" }
  ]
}
```

## Fields

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `WebPageElement` | The FAB's accessible name, and the text of its tooltip |
| `icon` | `WebPageElement` | The FAB's icon while the menu is closed |
| `potentialAction` | `WebPageElement` | The menu's items, in order |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Extended FAB data](../extended-fab/data.md), for the action button

## What's missing

None.

## Open questions

None.
