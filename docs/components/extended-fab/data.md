# Extended FAB

What an extended FAB stores and reads: its names, values, and fields

## Global

The site's FAB is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WebPageElement`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | Always `fab`, because a site has one. It's also the `id` column |
| `componentType` | Text | Yes | With one action: `SmallExtendedFab`, `MediumExtendedFab`, or `LargeExtendedFab`. With 2 to 6: `FabMenu` |
| `potentialAction` | List of actions | Yes | The actions, in order |

## Action

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@id` | ID | Yes | A short ID, like `a9f3` |
| `name` | Text | Yes | The label |
| `target` | Path or URL | Yes | A path, like `/book/`, a full address, or a `tel:` or `mailto:` address |
| `icon` | Text | Yes | The name of a Material Symbols icon, like `calendar_today` |

See [potentialAction](https://schema.org/potentialAction) on schema.org and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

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
- **Back to top:** an action whose `target` is `#top` scrolls to the top of the page. When it is the only action, the button shows only after the visitor has scrolled down one window height, and it moves focus to the top of the page. With `prefers-reduced-motion`, the page jumps instead of scrolling

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
