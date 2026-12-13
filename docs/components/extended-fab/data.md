# Extended FAB

What an extended FAB stores and reads: its names, values, and fields

## Names and values

The site's FAB is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | Always `fab`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | With one action: `SmallExtendedFab`, `MediumExtendedFab`, or `LargeExtendedFab`. With 2 to 6: `FabMenu` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `potentialAction` | The actions, in order, each with its own `@id`, `name`, `target`, and `icon`, the name of a Material Symbols icon | schema.org, [potentialAction](https://schema.org/potentialAction) |

## Example

A booking app's FAB, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "fab",
  "componentType": "SmallExtendedFab",
  "potentialAction": [
    {
      "@id": "a9f3",
      "name": "Book an appointment",
      "target": "/book/",
      "icon": "calendar_today"
    }
  ]
}
```

## Fields

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | The extended FAB's size, or the FAB menu |
| `potentialAction` | `WebPageElement` | One action: the extended FAB's icon and label. 2 to 6: the FAB menu's items |

- **One action or a menu:** with one action, it's an extended FAB. Adding a second makes it a FAB that opens a [FAB menu](../fab-menu/overview.md), because Material 3 opens a FAB menu only from a FAB, never from an extended FAB. Its actions should be closely related, as Material 3 asks
- **From an app:** an app, like a booking app, fills it in when it's installed. A writer changes it or turns it off under **Globals › FAB**
- **Its own page:** it doesn't show on the page its `target` opens

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
